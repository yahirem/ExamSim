// Esperar a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', function() {
    
    // Elementos del DOM
    const tiempoPregunta = document.getElementById('tiempoPregunta');
    const mezclarPreguntas = document.getElementById('mezclarPreguntas');
    const mezclarOpciones = document.getElementById('mezclarOpciones');
    const metodoPromedio = document.getElementById('metodoPromedio');
    const metodoErrores = document.getElementById('metodoErrores');
    const porcentajeAprobacion = document.getElementById('porcentajeAprobacion');
    const maximoErrores = document.getElementById('maximoErrores');
    const fileSelectBtn = document.getElementById('fileSelectBtn');
    const fileInput = document.getElementById('preguntasPersonalizadas');
    const fileName = document.getElementById('fileName');
    const btnCancelar = document.getElementById('btnCancelar');
    const btnGuardarComenzar = document.getElementById('btnGuardarComenzar');
    
    // Elementos para mostrar valores
    const limiteMemoriaValue = document.getElementById('limiteMemoriaValue');
    
    // Cargar configuración guardada
    cargarConfiguracion();
    
    // Manejar cambio de método de evaluación
    metodoPromedio.addEventListener('change', function() {
        if (this.checked) {
            porcentajeAprobacion.disabled = false;
            maximoErrores.disabled = true;
        }
    });
    
    metodoErrores.addEventListener('change', function() {
        if (this.checked) {
            porcentajeAprobacion.disabled = true;
            maximoErrores.disabled = false;
        }
    });
    
    // Manejar selección de archivo
    fileSelectBtn.addEventListener('click', function() {
        fileInput.click();
    });
    
    fileInput.addEventListener('change', function() {
        if (this.files.length > 0) {
            const file = this.files[0];
            if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
                fileName.textContent = file.name;
                
                // Leer y validar el contenido del archivo
                const reader = new FileReader();
                reader.onload = function(e) {
                    const contenido = e.target.result;
                    console.log('Archivo seleccionado:', file.name);
                    console.log('Primeras 200 caracteres:', contenido.substring(0, 200));
                    
                    // Validar que el archivo tenga el formato correcto
                    if (validarFormatoPreguntas(contenido)) {
                        mostrarMensaje('✓ Archivo cargado correctamente', 'success');
                        
                        // Guardar el contenido del archivo en localStorage temporalmente
                        localStorage.setItem('examSimArchivoPersonalizado', contenido);
                        localStorage.setItem('examSimNombreArchivo', file.name);
                        
                    } else {
                        mostrarMensaje('❌ Formato de archivo incorrecto', 'error');
                        this.value = '';
                        fileName.textContent = 'Ningún archivo seleccionado';
                        localStorage.removeItem('examSimArchivoPersonalizado');
                        localStorage.removeItem('examSimNombreArchivo');
                    }
                }.bind(this);
                
                reader.onerror = function() {
                    mostrarMensaje('❌ Error al leer el archivo', 'error');
                    this.value = '';
                    fileName.textContent = 'Ningún archivo seleccionado';
                }.bind(this);
                
                reader.readAsText(file);
            } else {
                mostrarMensaje('❌ Solo se permiten archivos .txt', 'error');
                this.value = '';
                fileName.textContent = 'Ningún archivo seleccionado';
            }
        }
    });
    
    // Cancelar y volver al inicio
    btnCancelar.addEventListener('click', function() {
        if (confirm('¿Estás seguro de que quieres cancelar? Los cambios no guardados se perderán.')) {
            window.location.href = '../index.html';
        }
    });
    
    // Guardar configuración y comenzar examen
    btnGuardarComenzar.addEventListener('click', function() {
        guardarConfiguracion();
        window.location.href = 'examen.html';
    });
    
    // Función para validar el formato del archivo de preguntas
    function validarFormatoPreguntas(contenido) {
        const lineas = contenido.split('\n').filter(linea => linea.trim() !== '');
        let tienePreguntasValidas = false;
        
        for (let linea of lineas) {
            if (linea.startsWith('Q') && linea.includes('/')) {
                // Verificar que tenga opciones y una respuesta correcta
                const partes = linea.split('/');
                if (partes.length >= 4) { // Q1/pregunta/opcion1/opcion2=true/etc
                    tienePreguntasValidas = true;
                    break;
                }
            }
        }
        
        return tienePreguntasValidas;
    }
    
    // Función para cargar la configuración guardada
    function cargarConfiguracion() {
        const config = obtenerConfiguracion();
        
        tiempoPregunta.value = config.tiempoPregunta;
        mezclarPreguntas.checked = config.mezclarPreguntas;
        mezclarOpciones.checked = config.mezclarOpciones;
        
        // Configurar método de evaluación
        if (config.metodoEvaluacion === 'errores') {
            metodoErrores.checked = true;
            porcentajeAprobacion.disabled = true;
            maximoErrores.disabled = false;
        } else {
            metodoPromedio.checked = true;
            porcentajeAprobacion.disabled = false;
            maximoErrores.disabled = true;
        }
        
        porcentajeAprobacion.value = config.porcentajeAprobacion || 90;
        maximoErrores.value = config.maximoErrores || 5;
        
        // Para el límite de memoria, mostramos el valor pero no tenemos control deslizante
        limiteMemoriaValue.textContent = config.limiteMemoria + ' MB';
        
        // Si había un archivo cargado previamente
        if (config.archivoPersonalizado) {
            fileName.textContent = config.archivoPersonalizado;
        }
    }
    
    // Función para guardar la configuración
    function guardarConfiguracion() {
        const nombreArchivo = localStorage.getItem('examSimNombreArchivo') || 
                             (fileInput.files.length > 0 ? fileInput.files[0].name : null);
        
        const config = {
            tiempoPregunta: tiempoPregunta.value,
            mezclarPreguntas: mezclarPreguntas.checked,
            mezclarOpciones: mezclarOpciones.checked,
            metodoEvaluacion: metodoPromedio.checked ? 'promedio' : 'errores',
            porcentajeAprobacion: parseInt(porcentajeAprobacion.value),
            maximoErrores: parseInt(maximoErrores.value),
            limiteMemoria: 3, // Valor fijo por ahora
            archivoPersonalizado: nombreArchivo,
            usaArchivoPersonalizado: !!localStorage.getItem('examSimArchivoPersonalizado')
        };
        
        localStorage.setItem('examSimConfig', JSON.stringify(config));
        console.log('Configuración guardada:', config);
        
        // Mostrar mensaje de confirmación
        mostrarMensaje('✓ Configuración guardada correctamente', 'success');
    }
    
    // Función para obtener la configuración (valores por defecto si no existe)
    function obtenerConfiguracion() {
        const configGuardada = localStorage.getItem('examSimConfig');
        
        if (configGuardada) {
            return JSON.parse(configGuardada);
        } else {
            // Valores por defecto
            return {
                tiempoPregunta: 15,
                mezclarPreguntas: false,
                mezclarOpciones: true,
                metodoEvaluacion: 'promedio',
                porcentajeAprobacion: 90,
                maximoErrores: 5,
                limiteMemoria: 3,
                archivoPersonalizado: null,
                usaArchivoPersonalizado: false
            };
        }
    }
    
    // Función para mostrar mensajes (MEJORADA con colores)
    function mostrarMensaje(mensaje, tipo = 'info') {
        const mensajeDiv = document.createElement('div');
        
        // Colores según el tipo
        const colores = {
            'success': { bg: '#34C759', color: '#fff' },
            'error': { bg: '#FF3B30', color: '#fff' },
            'warning': { bg: '#FFCC00', color: '#000' }
        };
        
        const color = colores[tipo] || { bg: '#000', color: '#fff' };
        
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
    
    // Agregar estilos para la animación de mensajes si no existen
    if (!document.getElementById('configMessageStyles')) {
        const style = document.createElement('style');
        style.id = 'configMessageStyles';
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
    
    // Agregar clase de carga completada para animaciones
    setTimeout(() => {
        document.body.classList.add('loaded');
    }, 100);
    
    console.log('Página de configuración cargada correctamente');
});