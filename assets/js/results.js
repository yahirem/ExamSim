// Esperar a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', function() {
    
    // Elementos del DOM
    const scorePercent = document.getElementById('scorePercent');
    const totalPreguntas = document.getElementById('totalPreguntas');
    const correctas = document.getElementById('correctas');
    const incorrectas = document.getElementById('incorrectas');
    const tiempoPromedio = document.getElementById('tiempoPromedio');
    const resultStatus = document.getElementById('resultStatus');
    const questionsContainer = document.getElementById('questionsContainer');
    const btnVolverInicio = document.getElementById('btnVolverInicio');
    const btnVerHistorial = document.getElementById('btnVerHistorial');
    
    // Elementos de paginación
    const prevPage = document.getElementById('prevPage');
    const nextPage = document.getElementById('nextPage');
    const currentPage = document.getElementById('currentPage');
    const totalPages = document.getElementById('totalPages');
    const prevPageBottom = document.getElementById('prevPageBottom');
    const nextPageBottom = document.getElementById('nextPageBottom');
    const currentPageBottom = document.getElementById('currentPageBottom');
    const totalPagesBottom = document.getElementById('totalPagesBottom');
    
    // Variables de paginación
    const QUESTIONS_PER_PAGE = 20;
    let currentPageIndex = 0;
    let totalPagesCount = 1;
    let paginatedQuestions = [];
    
    // Variables
    let resultadoActual = null;
    
    // Inicializar página de resultados
    inicializarResultados();
    
    // Función para inicializar resultados
    function inicializarResultados() {
        // Obtener el último resultado
        resultadoActual = obtenerUltimoResultado();
        
        if (!resultadoActual) {
            mostrarMensaje('No se encontraron resultados', 'error');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
            return;
        }
        
        // Preparar paginación
        prepararPaginacion();
        
        // Mostrar estadísticas
        mostrarEstadisticas();
        
        // Mostrar revisión de preguntas (primera página)
        mostrarRevisionPreguntas();
        
        // Actualizar controles de paginación
        actualizarControlesPaginacion();
        
        // Guardar log simplificado
        guardarLogSimplificado();
        
        console.log('Resultados cargados correctamente con paginación');
    }
    
    // Función para preparar la paginación
    function prepararPaginacion() {
        if (!resultadoActual.preguntasUsadas || resultadoActual.preguntasUsadas.length === 0) {
            paginatedQuestions = [];
            totalPagesCount = 1;
            return;
        }
        
        // Dividir preguntas en páginas
        const allQuestions = resultadoActual.preguntasUsadas;
        paginatedQuestions = [];
        
        for (let i = 0; i < allQuestions.length; i += QUESTIONS_PER_PAGE) {
            paginatedQuestions.push(allQuestions.slice(i, i + QUESTIONS_PER_PAGE));
        }
        
        totalPagesCount = paginatedQuestions.length;
    }
    
    // Función para mostrar estadísticas
    function mostrarEstadisticas() {
        const porcentaje = resultadoActual.porcentaje;
        const total = resultadoActual.totalPreguntas;
        const correctasCount = resultadoActual.correctas;
        const incorrectasCount = resultadoActual.incorrectas || (total - correctasCount);
        const tiempoTotal = resultadoActual.tiempoTotal || 0;
        const tiempoPromedioCalculado = resultadoActual.tiempoPromedio || Math.round(tiempoTotal / total);
        const aprobado = resultadoActual.aprobado !== undefined ? resultadoActual.aprobado : true;
        
        // Actualizar elementos
        scorePercent.textContent = `${porcentaje}%`;
        totalPreguntas.textContent = total;
        correctas.textContent = correctasCount;
        incorrectas.textContent = incorrectasCount;
        
        // Mostrar tiempo promedio
        tiempoPromedio.textContent = `${tiempoPromedioCalculado}s`;
        
        // Actualizar estado (aprobado/reprobado según cálculo real)
        const statusBadge = resultStatus.querySelector('.status-badge');
        if (aprobado) {
            statusBadge.textContent = 'Aprobado';
            statusBadge.className = 'status-badge aprobado';
        } else {
            statusBadge.textContent = 'Reprobado';
            statusBadge.className = 'status-badge reprobado';
        }
        
        // Cambiar color del círculo de puntuación según el porcentaje
        if (porcentaje >= 80) {
            scorePercent.style.background = '#34C759';
        } else if (porcentaje >= 60) {
            scorePercent.style.background = '#FFCC00';
            scorePercent.style.color = '#000';
        } else {
            scorePercent.style.background = '#FF3B30';
        }
    }
    
    // Función para mostrar revisión de preguntas (PAGINADA)
    function mostrarRevisionPreguntas() {
        questionsContainer.innerHTML = '';
        
        if (paginatedQuestions.length === 0) {
            questionsContainer.innerHTML = '<p class="no-data">No hay datos de preguntas disponibles</p>';
            return;
        }
        
        const currentQuestions = paginatedQuestions[currentPageIndex];
        const globalIndexOffset = currentPageIndex * QUESTIONS_PER_PAGE;
        
        // Para cada pregunta en la página actual
        currentQuestions.forEach((pregunta, localIndex) => {
            const globalIndex = globalIndexOffset + localIndex;
            const respuestaUsuario = resultadoActual.respuestas[globalIndex];
            
            const esCorrecta = respuestaUsuario === pregunta.correcta;
            const preguntaElement = crearElementoPregunta(pregunta, respuestaUsuario, esCorrecta, globalIndex + 1);
            questionsContainer.appendChild(preguntaElement);
        });
    }
    
    // Función para crear elemento de pregunta
    function crearElementoPregunta(pregunta, respuestaUsuario, esCorrecta, numeroPregunta) {
        const questionItem = document.createElement('div');
        questionItem.className = `question-item ${esCorrecta ? 'correcta' : 'incorrecta'}`;
        
        const statusText = esCorrecta ? 'Correcta' : 'Incorrecta';
        const usuarioRespondio = respuestaUsuario !== null && respuestaUsuario !== undefined;
        
        questionItem.innerHTML = `
            <div class="question-header">
                <div class="question-text">
                    <strong>Pregunta ${numeroPregunta}:</strong> ${pregunta.texto}
                </div>
                <div class="question-status ${esCorrecta ? 'correcta' : 'incorrecta'}">
                    ${statusText}
                </div>
            </div>
            
            <div class="answers-container">
                ${usuarioRespondio ? `
                    <div class="answer-item ${esCorrecta ? 'respuesta-correcta' : 'respuesta-incorrecta'}">
                        <span class="answer-label">Tu respuesta:</span>
                        <span class="answer-text">${pregunta.opciones[respuestaUsuario]}</span>
                    </div>
                ` : `
                    <div class="answer-item respuesta-incorrecta">
                        <span class="answer-label">Tu respuesta:</span>
                        <span class="answer-text">No respondida</span>
                    </div>
                `}
                
                <div class="answer-item respuesta-correcta">
                    <span class="answer-label">Respuesta correcta:</span>
                    <span class="answer-text">${pregunta.opciones[pregunta.correcta]}</span>
                </div>
            </div>
            
            ${pregunta.notas ? `
                <div class="notes-container">
                    <div class="notes-title">Retroalimentación</div>
                    <div class="notes-text">${pregunta.notas}</div>
                </div>
            ` : ''}
        `;
        
        return questionItem;
    }
    
    // Función para actualizar controles de paginación
    function actualizarControlesPaginacion() {
        // Actualizar números de página
        currentPage.textContent = currentPageIndex + 1;
        totalPages.textContent = totalPagesCount;
        currentPageBottom.textContent = currentPageIndex + 1;
        totalPagesBottom.textContent = totalPagesCount;
        
        // Actualizar estado de botones
        const canGoPrev = currentPageIndex > 0;
        const canGoNext = currentPageIndex < totalPagesCount - 1;
        
        prevPage.disabled = !canGoPrev;
        nextPage.disabled = !canGoNext;
        prevPageBottom.disabled = !canGoPrev;
        nextPageBottom.disabled = !canGoNext;
        
        // Scroll suave al principio de las preguntas
        questionsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    
    // Función para cambiar de página
    function cambiarPagina(direccion) {
        const nuevaPagina = currentPageIndex + direccion;
        
        if (nuevaPagina >= 0 && nuevaPagina < totalPagesCount) {
            currentPageIndex = nuevaPagina;
            mostrarRevisionPreguntas();
            actualizarControlesPaginacion();
        }
    }
    
    // Event listeners para paginación
    prevPage.addEventListener('click', () => cambiarPagina(-1));
    nextPage.addEventListener('click', () => cambiarPagina(1));
    prevPageBottom.addEventListener('click', () => cambiarPagina(-1));
    nextPageBottom.addEventListener('click', () => cambiarPagina(1));
    
    // Función para guardar log simplificado
    function guardarLogSimplificado() {
        const log = {
            fecha: resultadoActual.fecha,
            totalPreguntas: resultadoActual.totalPreguntas,
            score: resultadoActual.porcentaje,
            tiempoPromedio: tiempoPromedio.textContent,
            aprobado: true
        };
        
        guardarEnHistorialSimplificado(log);
    }
    
    // Función para guardar en historial simplificado
    function guardarEnHistorialSimplificado(log) {
        let historialSimplificado = JSON.parse(localStorage.getItem('examSimHistorialSimplificado')) || [];
        
        // Agregar nuevo log
        historialSimplificado.unshift(log);
        
        // Mantener solo los últimos 5 logs
        if (historialSimplificado.length > 5) {
            historialSimplificado = historialSimplificado.slice(0, 5);
        }
        
        localStorage.setItem('examSimHistorialSimplificado', JSON.stringify(historialSimplificado));
        console.log('Log guardado en historial simplificado:', log);
    }
    
    // Función para obtener el último resultado
    function obtenerUltimoResultado() {
        const historial = JSON.parse(localStorage.getItem('examSimHistorial')) || [];
        return historial.length > 0 ? historial[0] : null;
    }
    
    // Event listeners principales
    btnVolverInicio.addEventListener('click', function() {
        // LIMPIAR COMPLETAMENTE LA MEMORIA
        localStorage.removeItem('examSimArchivoPersonalizado');
        localStorage.removeItem('examSimNombreArchivo');
        
        // Restablecer configuración a valores por defecto
        const configPorDefecto = {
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
        localStorage.setItem('examSimConfig', JSON.stringify(configPorDefecto));
        
        window.location.href = '../index.html';
    });
    
    btnVerHistorial.addEventListener('click', function() {
        window.location.href = 'historial.html';
    });
    
    // Función para mostrar mensajes
    function mostrarMensaje(mensaje, tipo = 'info') {
        const mensajeDiv = document.createElement('div');
        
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
        
        setTimeout(() => {
            if (mensajeDiv.parentNode) {
                mensajeDiv.parentNode.removeChild(mensajeDiv);
            }
        }, 2000);
    }
    
    // Agregar estilos para la animación de mensajes si no existen
    if (!document.getElementById('resultsMessageStyles')) {
        const style = document.createElement('style');
        style.id = 'resultsMessageStyles';
        style.textContent = `
            @keyframes fadeInOut {
                0% { opacity: 0; transform: translateX(-50%) translateY(-20px); }
                20% { opacity: 1; transform: translateX(-50%) translateY(0); }
                70% { opacity: 1; transform: translateX(-50%) translateY(0); }
                100% { opacity: 0; transform: translateX(-50%) translateY(-20px); }
            }
            
            .no-data {
                text-align: center;
                color: #666;
                font-style: italic;
                padding: 40px;
            }
        `;
        document.head.appendChild(style);
    }
    
    console.log('Página de resultados con paginación cargada correctamente');
});