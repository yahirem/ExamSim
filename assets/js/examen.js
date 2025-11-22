// Esperar a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', function () {

    // Elementos del DOM
    const preguntaActual = document.getElementById('preguntaActual');
    const tiempoRestante = document.getElementById('tiempoRestante');
    const progressFill = document.getElementById('progressFill');
    const preguntaTexto = document.getElementById('preguntaTexto');
    const opcionesContainer = document.getElementById('opcionesContainer');
    const btnSiguiente = document.getElementById('btnSiguiente');
    const btnFinalizarAhora = document.getElementById('btnFinalizarAhora');

    // Variables del examen
    let preguntas = [];
    let preguntaIndex = 0;
    let respuestas = [];
    let tiempoPorPregunta = 60;
    let timer;
    let tiempoActual = 0;
    let configuracion = {};
    let examenActivo = true;
    let respuestaSeleccionada = false;
    let preguntasUsadas = []; // Para guardar las preguntas realmente usadas

    // Variables para el cronómetro global
    let tiempoInicioExamen = null;
    let tiempoTotalExamen = 0;

    // Inicializar examen
    inicializarExamen();

    // Función para inicializar el examen
    async function inicializarExamen() {
        // Iniciar cronómetro global
        tiempoInicioExamen = Date.now();

        // Cargar configuración
        configuracion = obtenerConfiguracion();
        tiempoPorPregunta = parseInt(configuracion.tiempoPregunta) || 60;

        // Cargar preguntas
        await cargarPreguntas();

        // Guardar copia original antes de mezclar
        const preguntasOriginales = [...preguntas];

        // Mezclar preguntas si está activado
        if (configuracion.mezclarPreguntas) {
            mezclarPreguntas();
        }

        // Guardar las preguntas realmente usadas (en el orden que se muestran)
        preguntasUsadas = [...preguntas];

        // Inicializar array de respuestas
        respuestas = new Array(preguntas.length).fill(null);

        // Configurar evento de teclado
        document.addEventListener('keydown', manejarTeclado);

        // Mostrar primera pregunta
        mostrarPregunta(0);

        console.log('Examen inicializado con', preguntas.length, 'preguntas');
        console.log('Configuración:', configuracion);
    }

    // Función para manejar teclado
    function manejarTeclado(event) {
        if (!examenActivo) return;

        // Flecha derecha o espacio para siguiente
        if (event.key === 'ArrowRight' || event.key === ' ') {
            event.preventDefault();
            avanzarConTeclado();
        }
    }

    // Nueva función para avanzar con teclado
    function avanzarConTeclado() {
        // Si no hay respuesta seleccionada, mostrar notificación amarilla
        if (!respuestaSeleccionada && respuestas[preguntaIndex] === null) {
            mostrarMensaje('⚠️ Saltando respuesta... Pasando a la siguiente pregunta...', 'warning');

            // Desactivar opciones visualmente
            desactivarOpciones();

            // Pasar después de 0.8 segundos
            setTimeout(() => {
                pasarASiguientePregunta();
            }, 800);
        } else {
            pasarASiguientePregunta();
        }
    }

    // Función para cargar preguntas desde el archivo
    async function cargarPreguntas() {
        try {
            let contenido;

            // Verificar si hay un archivo personalizado cargado
            if (configuracion.usaArchivoPersonalizado) {
                contenido = localStorage.getItem('examSimArchivoPersonalizado');
                console.log('Usando archivo personalizado desde localStorage');
            } else {
                // Cargar archivo por defecto
                const response = await fetch('../assets/data/preguntas.txt');
                contenido = await response.text();
                console.log('Usando archivo por defecto');
            }

            if (contenido) {
                preguntas = parsearPreguntas(contenido);

                if (preguntas.length === 0) {
                    throw new Error('No se pudieron cargar las preguntas del archivo');
                }
            } else {
                throw new Error('No hay contenido de preguntas disponible');
            }

        } catch (error) {
            console.error('Error cargando preguntas:', error);
            // Usar preguntas de ejemplo si falla la carga
            preguntas = obtenerPreguntasEjemplo();
            console.log('Usando preguntas de ejemplo como fallback');
        }
    }

    // Función para parsear el formato de preguntas
    function parsearPreguntas(texto) {
        const preguntas = [];
        const bloques = texto.split('Q').filter(bloque => bloque.trim() !== '');

        for (let bloque of bloques) {
            try {
                const pregunta = {
                    numero: '',
                    texto: '',
                    opciones: [],
                    correcta: -1,
                    notas: ''
                };

                // Extraer número de pregunta (primera parte antes de /)
                const partes = bloque.split('/');
                pregunta.numero = partes[0].trim();

                // El texto de la pregunta está en la segunda parte
                if (partes.length > 1) {
                    pregunta.texto = partes[1].replace(/"/g, '').trim();
                }

                // Procesar opciones (partes 2 en adelante)
                for (let i = 2; i < partes.length; i++) {
                    const parte = partes[i].trim();

                    if (parte.includes('=true')) {
                        // Opción correcta
                        const opcionTexto = parte.replace(/=true$/, '').replace(/"/g, '').trim();
                        if (opcionTexto) {
                            pregunta.opciones.push(opcionTexto);
                            pregunta.correcta = pregunta.opciones.length - 1;
                        }
                    } else if (parte.startsWith('Notes = ')) {
                        // Notas/retroalimentación
                        pregunta.notas = parte.replace('Notes = ', '').replace(/"/g, '').trim();
                    } else if (parte.startsWith('"') && parte.endsWith('"')) {
                        // Opción normal
                        const opcionTexto = parte.replace(/"/g, '').trim();
                        if (opcionTexto && !opcionTexto.includes('=true')) {
                            pregunta.opciones.push(opcionTexto);
                        }
                    }
                }

                // Solo agregar si tiene al menos 2 opciones
                if (pregunta.opciones.length >= 2 && pregunta.correcta !== -1) {
                    preguntas.push(pregunta);
                }

            } catch (error) {
                console.error('Error parseando pregunta:', error);
                continue;
            }
        }

        console.log(`Parseadas ${preguntas.length} preguntas`);
        return preguntas;
    }

    // Función para mezclar preguntas
    function mezclarPreguntas() {
        for (let i = preguntas.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [preguntas[i], preguntas[j]] = [preguntas[j], preguntas[i]];
        }
    }

    // Función para mostrar una pregunta
    function mostrarPregunta(index) {
        if (!examenActivo) return;

        preguntaIndex = index;
        const pregunta = preguntas[index];

        // Resetear estado de selección
        respuestaSeleccionada = false;

        // Actualizar UI
        preguntaActual.textContent = `${index + 1}/${preguntas.length}`;
        preguntaTexto.textContent = pregunta.texto;

        // Actualizar barra de progreso
        const progreso = ((index) / preguntas.length) * 100;
        progressFill.style.width = `${progreso}%`;

        // Limpiar opciones anteriores
        opcionesContainer.innerHTML = '';

        // Mezclar opciones si está activado
        let opciones = [...pregunta.opciones];
        let indiceCorrecta = pregunta.correcta;

        if (configuracion.mezclarOpciones && pregunta.opciones.length > 1) {
            const opcionesMezcladas = mezclarOpciones([...pregunta.opciones], pregunta.correcta);
            opciones = opcionesMezcladas.opciones;
            indiceCorrecta = opcionesMezcladas.indiceCorrecta;

            // Actualizar el índice correcto en las preguntas usadas
            preguntasUsadas[index].opciones = opciones;
            preguntasUsadas[index].correcta = indiceCorrecta;
        }

        // Crear opciones
        opciones.forEach((opcion, i) => {
            const opcionElement = document.createElement('div');
            opcionElement.className = 'opcion-item';
            opcionElement.innerHTML = `
                <div class="opcion-radio"></div>
                <div class="opcion-texto">${opcion}</div>
            `;

            opcionElement.addEventListener('click', () => {
                if (!respuestaSeleccionada) {
                    seleccionarOpcion(i, opcionElement);
                }
            });

            opcionesContainer.appendChild(opcionElement);
        });

        // Configurar botón siguiente (siempre activo)
        btnSiguiente.disabled = false;
        btnSiguiente.innerHTML = '<img src="../assets/img/comenzar.png" alt="Siguiente" class="btn-siguiente-icon">';

        // Iniciar temporizador
        iniciarTemporizador();

        // Restaurar respuesta previa si existe (pero no permitir cambios)
        if (respuestas[index] !== null) {
            respuestaSeleccionada = true;
            const opciones = document.querySelectorAll('.opcion-item');
            if (opciones[respuestas[index]]) {
                opciones[respuestas[index]].classList.add('seleccionada');
                desactivarOpciones();
            }
        } else {
            // Habilitar todas las opciones
            reactivarOpciones();
        }
    }

    // Función para desactivar opciones visualmente
    function desactivarOpciones() {
        document.querySelectorAll('.opcion-item').forEach(op => {
            op.style.pointerEvents = 'none';
            if (!op.classList.contains('seleccionada')) {
                op.style.opacity = '0.5';
                op.style.background = '#f8f9fa';
            }
        });
    }

    // Función para reactivar opciones
    function reactivarOpciones() {
        document.querySelectorAll('.opcion-item').forEach(op => {
            op.style.pointerEvents = 'auto';
            op.style.opacity = '1';
            op.style.background = '#fff';
        });
    }

    // Función para mezclar opciones manteniendo referencia a la correcta
    function mezclarOpciones(opciones, indiceCorrecta) {
        const opcionCorrecta = opciones[indiceCorrecta];

        // Mezclar array
        for (let i = opciones.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [opciones[i], opciones[j]] = [opciones[j], opciones[i]];
        }

        // Encontrar nuevo índice de la respuesta correcta
        const nuevoIndice = opciones.indexOf(opcionCorrecta);

        return {
            opciones: opciones,
            indiceCorrecta: nuevoIndice
        };
    }

    // Función para seleccionar una opción
    function seleccionarOpcion(indice, elemento) {
        // Deseleccionar todas las opciones
        document.querySelectorAll('.opcion-item').forEach(op => {
            op.classList.remove('seleccionada');
        });

        // Seleccionar opción clickeada
        elemento.classList.add('seleccionada');

        // Guardar respuesta
        respuestas[preguntaIndex] = indice;
        respuestaSeleccionada = true;

        // Desactivar opciones visualmente
        desactivarOpciones();

        // Mostrar notificación de respuesta guardada (VERDE)
        mostrarMensaje('✓ Respuesta registrada correctamente. Pasando a la siguiente pregunta...', 'success');

        // Detener temporizador
        clearInterval(timer);

        // Pasar automáticamente a la siguiente pregunta después de 0.8 segundos (más rápido)
        setTimeout(() => {
            if (examenActivo) {
                pasarASiguientePregunta();
            }
        }, 800);
    }

    // Función para iniciar temporizador
    function iniciarTemporizador() {
        // Limpiar timer anterior
        clearInterval(timer);

        tiempoActual = tiempoPorPregunta;
        tiempoRestante.textContent = `${tiempoActual}s`;
        tiempoRestante.classList.remove('urgente');

        timer = setInterval(() => {
            if (!examenActivo) {
                clearInterval(timer);
                return;
            }

            tiempoActual--;

            // Evitar segundos negativos
            if (tiempoActual < 0) {
                tiempoActual = 0;
            }

            tiempoRestante.textContent = `${tiempoActual}s`;

            // Cambiar color cuando queden 10 segundos
            if (tiempoActual <= 10) {
                tiempoRestante.classList.add('urgente');
            }

            if (tiempoActual <= 0) {
                clearInterval(timer);
                tiempoAgotado();
            }
        }, 1000);
    }

    // Función cuando se agota el tiempo
    function tiempoAgotado() {
        if (!examenActivo) return;

        // Marcar como no respondida
        respuestas[preguntaIndex] = null;

        // Desactivar opciones visualmente
        desactivarOpciones();

        // Mostrar notificación de tiempo agotado (ROJO)
        mostrarMensaje('⏰ Tiempo agotado. Pasando a la siguiente pregunta...', 'error');

        // Pasar automáticamente a la siguiente pregunta después de 0.8 segundos
        setTimeout(() => {
            if (examenActivo) {
                pasarASiguientePregunta();
            }
        }, 800);
    }

    // Event listener para botón siguiente
    btnSiguiente.addEventListener('click', function () {
        if (!examenActivo) return;

        // Si no hay respuesta seleccionada, mostrar notificación amarilla
        if (!respuestaSeleccionada && respuestas[preguntaIndex] === null) {
            mostrarMensaje('⚠️ Saltando respuesta... Pasando a la siguiente pregunta...', 'warning');

            // Desactivar opciones visualmente
            desactivarOpciones();

            // Pasar después de 0.8 segundos
            setTimeout(() => {
                pasarASiguientePregunta();
            }, 800);
        } else {
            pasarASiguientePregunta();
        }
    });

    // Event listener para botón Finalizar Ahora
    btnFinalizarAhora.addEventListener('click', function () {
        if (!examenActivo) return;

        if (confirm('¿Estás seguro de que quieres finalizar el examen ahora? Las preguntas sin responder se marcarán como "No respondida".')) {
            finalizarExamenForzado();
        }
    });

    // Función para pasar a la siguiente pregunta
    function pasarASiguientePregunta() {
        if (!examenActivo) return;

        if (preguntaIndex < preguntas.length - 1) {
            mostrarPregunta(preguntaIndex + 1);
        } else {
            // Examen completado
            finalizarExamen();
        }
    }

    // Función para finalizar examen forzado (cuando se presiona Finalizar Ahora)
    function finalizarExamenForzado() {
        examenActivo = false;
        clearInterval(timer);

        // Asegurar que todas las preguntas tengan una respuesta (null para no respondidas)
        for (let i = 0; i < preguntasUsadas.length; i++) {
            if (respuestas[i] === undefined || respuestas[i] === null) {
                respuestas[i] = null; // Marcar como no respondida
            }
        }

        // Calcular tiempo total del examen
        tiempoTotalExamen = Math.round((Date.now() - tiempoInicioExamen) / 1000);

        // Remover evento de teclado
        document.removeEventListener('keydown', manejarTeclado);

        // Calcular resultados
        const correctas = preguntasUsadas.reduce((count, pregunta, index) => {
            return count + (respuestas[index] === pregunta.correcta ? 1 : 0);
        }, 0);

        const incorrectas = preguntasUsadas.length - correctas;
        const porcentaje = Math.round((correctas / preguntasUsadas.length) * 100);

        // Determinar si está aprobado según el método seleccionado
        let aprobado = false;
        if (configuracion.metodoEvaluacion === 'errores') {
            aprobado = incorrectas <= configuracion.maximoErrores;
        } else {
            aprobado = porcentaje >= configuracion.porcentajeAprobacion;
        }

        console.log('Resultados del examen (Finalizado Ahora):');
        console.log('- Total preguntas:', preguntasUsadas.length);
        console.log('- Correctas:', correctas);
        console.log('- Incorrectas:', incorrectas);
        console.log('- Porcentaje:', porcentaje);
        console.log('- Aprobado:', aprobado);
        console.log('- Tiempo total:', tiempoTotalExamen);

        // Guardar resultados en localStorage
        const resultado = {
            fecha: new Date().toISOString(),
            totalPreguntas: preguntasUsadas.length,
            correctas: correctas,
            incorrectas: incorrectas,
            porcentaje: porcentaje,
            tiempoTotal: tiempoTotalExamen,
            tiempoPromedio: Math.round(tiempoTotalExamen / preguntasUsadas.length),
            aprobado: aprobado,
            respuestas: respuestas,
            configuracion: configuracion,
            preguntasUsadas: preguntasUsadas,
            finalizadoAntes: true // Indicar que se finalizó antes de tiempo
        };

        // Guardar en el historial principal
        guardarResultado(resultado);

        // Guardar log detallado
        guardarLogExamen(resultado);

        // Limpiar archivo personalizado temporal
        localStorage.removeItem('examSimArchivoPersonalizado');
        localStorage.removeItem('examSimNombreArchivo');

        console.log('Redirigiendo a results.html...');

        // Redirigir a página de resultados
        window.location.href = 'results.html';
    }

    // Función para finalizar examen (MODIFICADA para guardar preguntas usadas)
    function finalizarExamen() {
        examenActivo = false;
        clearInterval(timer);

        // Calcular tiempo total del examen
        tiempoTotalExamen = Math.round((Date.now() - tiempoInicioExamen) / 1000); // en segundos

        // Remover evento de teclado
        document.removeEventListener('keydown', manejarTeclado);

        // Calcular resultados
        const correctas = preguntasUsadas.reduce((count, pregunta, index) => {
            return count + (respuestas[index] === pregunta.correcta ? 1 : 0);
        }, 0);

        const incorrectas = preguntasUsadas.length - correctas;
        const porcentaje = Math.round((correctas / preguntasUsadas.length) * 100);

        // Determinar si está aprobado según el método seleccionado
        let aprobado = false;
        if (configuracion.metodoEvaluacion === 'errores') {
            aprobado = incorrectas <= configuracion.maximoErrores;
        } else {
            aprobado = porcentaje >= configuracion.porcentajeAprobacion;
        }

        console.log('Resultados del examen:');
        console.log('- Total preguntas:', preguntasUsadas.length);
        console.log('- Correctas:', correctas);
        console.log('- Incorrectas:', incorrectas);
        console.log('- Porcentaje:', porcentaje);
        console.log('- Aprobado:', aprobado);
        console.log('- Tiempo total:', tiempoTotalExamen);

        // Guardar resultados en localStorage
        const resultado = {
            fecha: new Date().toISOString(),
            totalPreguntas: preguntasUsadas.length,
            correctas: correctas,
            incorrectas: incorrectas,
            porcentaje: porcentaje,
            tiempoTotal: tiempoTotalExamen,
            tiempoPromedio: Math.round(tiempoTotalExamen / preguntasUsadas.length),
            aprobado: aprobado,
            respuestas: respuestas,
            configuracion: configuracion,
            preguntasUsadas: preguntasUsadas
        };

        // Guardar en el historial principal
        guardarResultado(resultado);

        // Guardar log detallado - ¡IMPORTANTE!
        guardarLogExamen(resultado);

        // Limpiar archivo personalizado temporal
        localStorage.removeItem('examSimArchivoPersonalizado');
        localStorage.removeItem('examSimNombreArchivo');

        console.log('Redirigiendo a results.html...');

        // Redirigir a página de resultados
        window.location.href = 'results.html';
    }

    // Función para guardar log detallado en localStorage (máximo 5)
    function guardarLogExamen(resultado) {
        console.log('Guardando log del examen...', resultado);

        const log = {
            timestamp: new Date().toISOString(),
            fechaLegible: new Date().toLocaleDateString('es-ES', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            }),
            examen: {
                totalPreguntas: resultado.totalPreguntas,
                correctas: resultado.correctas,
                incorrectas: resultado.incorrectas,
                porcentaje: resultado.porcentaje,
                tiempoTotal: resultado.tiempoTotal,
                tiempoPromedio: resultado.tiempoPromedio,
                aprobado: resultado.aprobado,
                metodoEvaluacion: resultado.configuracion.metodoEvaluacion,
                criterioAprobacion: resultado.configuracion.metodoEvaluacion === 'promedio'
                    ? `${resultado.configuracion.porcentajeAprobacion}% mínimo`
                    : `${resultado.configuracion.maximoErrores} errores máximo`
            },
            configuracion: resultado.configuracion
        };

        console.log('Log creado:', log);

        // Obtener logs existentes
        let logsExamen = JSON.parse(localStorage.getItem('examSimLogs')) || [];
        console.log('Logs existentes antes:', logsExamen.length);

        // Agregar nuevo log al principio
        logsExamen.unshift(log);

        // Mantener solo los últimos 5 logs
        if (logsExamen.length > 5) {
            logsExamen = logsExamen.slice(0, 5);
        }

        // Guardar en localStorage
        try {
            localStorage.setItem('examSimLogs', JSON.stringify(logsExamen));
            console.log('Log guardado exitosamente en localStorage. Total de logs:', logsExamen.length);
            console.log('Contenido actual de logs:', logsExamen);
        } catch (error) {
            console.error('Error al guardar en localStorage:', error);
        }
    }

    // Función para obtener configuración
    function obtenerConfiguracion() {
        const configGuardada = localStorage.getItem('examSimConfig');
        const config = configGuardada ? JSON.parse(configGuardada) : {
            tiempoPregunta: 60,
            mezclarPreguntas: true,
            mezclarOpciones: true,
            metodoEvaluacion: 'promedio',
            porcentajeAprobacion: 80,
            maximoErrores: 5,
            limiteMemoria: 3,
            archivoPersonalizado: null,
            usaArchivoPersonalizado: false
        };

        // Asegurarse de que existe la propiedad usaArchivoPersonalizado
        if (config.usaArchivoPersonalizado === undefined) {
            config.usaArchivoPersonalizado = false;
        }

        return config;
    }

    // Función para guardar resultado
    function guardarResultado(resultado) {
        let historial = JSON.parse(localStorage.getItem('examSimHistorial')) || [];
        historial.unshift(resultado);

        // Mantener solo los últimos 50 exámenes
        if (historial.length > 50) {
            historial = historial.slice(0, 50);
        }

        localStorage.setItem('examSimHistorial', JSON.stringify(historial));
    }

    // Función para mostrar mensajes
    function mostrarMensaje(mensaje, tipo = 'info') {
        const mensajeDiv = document.createElement('div');

        // Colores según el tipo
        const colores = {
            'success': { bg: '#34C759', color: '#fff' },
            'error': { bg: '#FF3B30', color: '#fff' },
            'warning': { bg: '#FFCC00', color: '#000' }
        };

        const color = colores[tipo] || colores.info;

        mensajeDiv.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: ${color.bg};
            color: ${color.color};
            padding: 12px 24px;
            border-radius: 25px;
            font-weight: 500;
            z-index: 1000;
            animation: fadeInOut 2s ease-in-out;
            font-size: 0.95rem;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        `;

        mensajeDiv.textContent = mensaje;
        document.body.appendChild(mensajeDiv);

        // Remover después de 2 segundos
        setTimeout(() => {
            if (mensajeDiv.parentNode) {
                mensajeDiv.parentNode.removeChild(mensajeDiv);
            }
        }, 2000);
    }

    // Preguntas de ejemplo (fallback)
    function obtenerPreguntasEjemplo() {
        return [
            {
                numero: "1",
                texto: "Who is _____?",
                opciones: ["the teacher", "pencil", "eraser", "the plane"],
                correcta: 0,
                notas: "Teacher es la respuesta correcta porque se habla de Who es decir, un sujeto"
            },
            {
                numero: "2",
                texto: "What is the capital of France?",
                opciones: ["London", "Berlin", "Paris", "Madrid"],
                correcta: 2,
                notas: "Paris es la capital de Francia"
            },
            {
                numero: "3",
                texto: "2 + 2 = ?",
                opciones: ["3", "4", "5", "6"],
                correcta: 1,
                notas: "2 + 2 = 4"
            }
        ];
    }

    // Agregar estilos para la animación de mensajes si no existen
    if (!document.getElementById('examenMessageStyles')) {
        const style = document.createElement('style');
        style.id = 'examenMessageStyles';
        style.textContent = `
            @keyframes fadeInOut {
                0% { opacity: 0; transform: translateX(-50%) translateY(-20px); }
                20% { opacity: 1; transform: translateX(-50%) translateY(0); }
                70% { opacity: 1; transform: translateX(-50%) translateY(0); }
                100% { opacity: 0; transform: translateX(-50%) translateY(-20px); }
            }
        `;
        document.head.appendChild(style);
    }

    console.log('Sistema de examen cargado correctamente');
});