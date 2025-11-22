// Esperar a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', function() {
    
    // Elementos del DOM
    const historialContainer = document.getElementById('historialContainer');
    const emptyState = document.getElementById('emptyState');
    const btnVolverInicio = document.getElementById('btnVolverInicio');
    const btnComenzarExamen = document.getElementById('btnComenzarExamen');
    const btnLimpiarHistorial = document.getElementById('btnLimpiarHistorial');
    
    // Inicializar página de historial
    inicializarHistorial();
    
    // Función para inicializar el historial
    function inicializarHistorial() {
        // Cargar logs de exámenes
        const logs = obtenerLogsExamen();
        
        if (logs && logs.length > 0) {
            // Mostrar historial
            mostrarHistorial(logs);
            historialContainer.style.display = 'block';
            emptyState.style.display = 'none';
        } else {
            // Mostrar estado vacío
            historialContainer.style.display = 'none';
            emptyState.style.display = 'flex';
        }
        
        console.log('Historial cargado:', logs);
    }
    
    // Función para obtener los logs de exámenes
    function obtenerLogsExamen() {
        try {
            const logs = localStorage.getItem('examSimLogs');
            return logs ? JSON.parse(logs) : [];
        } catch (error) {
            console.error('Error al obtener logs:', error);
            return [];
        }
    }
    
    // Función para mostrar el historial
    function mostrarHistorial(logs) {
        historialContainer.innerHTML = '';
        
        logs.forEach((log, index) => {
            const historialItem = crearElementoHistorial(log, index);
            historialContainer.appendChild(historialItem);
        });
    }
    
    // Función para crear elemento de historial
    function crearElementoHistorial(log, index) {
        const item = document.createElement('div');
        item.className = 'historial-item';
        
        // Formatear fecha
        const fecha = new Date(log.timestamp);
        const fechaFormateada = log.fechaLegible || 
            fecha.toLocaleDateString('es-ES', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        
        // Calcular estadísticas adicionales
        const tiempoPorPregunta = log.examen.tiempoPromedio || 
            Math.round(log.examen.tiempoTotal / log.examen.totalPreguntas);
        
        const errores = log.examen.incorrectas || 
            (log.examen.totalPreguntas - log.examen.correctas);
        
        item.innerHTML = `
            <div class="historial-header">
                <div class="historial-date">Examen ${index + 1} - ${fechaFormateada}</div>
                <div class="historial-status ${log.examen.aprobado ? 'status-aprobado' : 'status-reprobado'}">
                    ${log.examen.aprobado ? 'Aprobado' : 'Reprobado'}
                </div>
            </div>
            
            <div class="historial-stats">
                <div class="stat-item">
                    <span class="stat-label">Preguntas</span>
                    <span class="stat-value">${log.examen.totalPreguntas}</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">Aciertos</span>
                    <span class="stat-value">${log.examen.correctas}</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">Errores</span>
                    <span class="stat-value">${errores}</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">Porcentaje</span>
                    <span class="stat-value">${log.examen.porcentaje}%</span>
                </div>
            </div>
            
            <div class="historial-details">
                <div class="detail-item">
                    <span class="detail-label">Método de evaluación</span>
                    <span class="detail-value">${log.examen.metodoEvaluacion === 'promedio' ? 'Por porcentaje' : 'Por errores máx.'}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Criterio aprobación</span>
                    <span class="detail-value">${log.examen.criterioAprobacion}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Tiempo promedio</span>
                    <span class="detail-value">${log.examen.tiempoPromedio || tiempoPorPregunta}s</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Tiempo total</span>
                    <span class="detail-value">${formatearTiempo(log.examen.tiempoTotal)}</span>
                </div>
            </div>
        `;
        
        // Agregar evento de clic para ver detalles
        item.addEventListener('click', function() {
            mostrarDetallesExamen(log, index);
        });
        
        return item;
    }
    
    // Función para formatear tiempo en formato mm:ss
    function formatearTiempo(segundos) {
        if (!segundos) return '0s';
        
        const minutos = Math.floor(segundos / 60);
        const segundosRestantes = segundos % 60;
        
        if (minutos > 0) {
            return `${minutos}m ${segundosRestantes}s`;
        } else {
            return `${segundos}s`;
        }
    }
    
    // Función para mostrar detalles del examen (modal)
    function mostrarDetallesExamen(log, index) {
        // Crear modal de detalles
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1000;
            padding: 20px;
        `;
        
        const fecha = new Date(log.timestamp);
        const fechaFormateada = log.fechaLegible || 
            fecha.toLocaleDateString('es-ES', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        
        modal.innerHTML = `
            <div class="modal-content" style="
                background: white;
                border-radius: 12px;
                padding: 24px;
                max-width: 500px;
                width: 100%;
                max-height: 80vh;
                overflow-y: auto;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
            ">
                <div class="modal-header" style="
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 20px;
                    padding-bottom: 16px;
                    border-bottom: 1px solid #e5e5e7;
                ">
                    <h2 style="font-size: 22px; font-weight: 600;">Detalles del Examen</h2>
                    <button class="close-modal" style="
                        background: none;
                        border: none;
                        font-size: 24px;
                        cursor: pointer;
                        color: #86868b;
                    ">×</button>
                </div>
                
                <div class="modal-body">
                    <div style="margin-bottom: 20px;">
                        <h3 style="font-size: 17px; font-weight: 600; margin-bottom: 12px;">Información General</h3>
                        <div style="display: grid; gap: 12px;">
                            <div style="display: flex; justify-content: space-between;">
                                <span style="color: #86868b;">Fecha:</span>
                                <span style="font-weight: 500;">${fechaFormateada}</span>
                            </div>
                            <div style="display: flex; justify-content: space-between;">
                                <span style="color: #86868b;">Estado:</span>
                                <span style="font-weight: 500; color: ${log.examen.aprobado ? '#34C759' : '#FF3B30'}">
                                    ${log.examen.aprobado ? 'Aprobado' : 'Reprobado'}
                                </span>
                            </div>
                        </div>
                    </div>
                    
                    <div style="margin-bottom: 20px;">
                        <h3 style="font-size: 17px; font-weight: 600; margin-bottom: 12px;">Estadísticas</h3>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
                            <div>
                                <div style="font-size: 13px; color: #86868b;">Total preguntas</div>
                                <div style="font-size: 17px; font-weight: 600;">${log.examen.totalPreguntas}</div>
                            </div>
                            <div>
                                <div style="font-size: 13px; color: #86868b;">Aciertos</div>
                                <div style="font-size: 17px; font-weight: 600; color: #34C759;">${log.examen.correctas}</div>
                            </div>
                            <div>
                                <div style="font-size: 13px; color: #86868b;">Errores</div>
                                <div style="font-size: 17px; font-weight: 600; color: #FF3B30;">${log.examen.incorrectas || (log.examen.totalPreguntas - log.examen.correctas)}</div>
                            </div>
                            <div>
                                <div style="font-size: 13px; color: #86868b;">Porcentaje</div>
                                <div style="font-size: 17px; font-weight: 600;">${log.examen.porcentaje}%</div>
                            </div>
                        </div>
                    </div>
                    
                    <div style="margin-bottom: 20px;">
                        <h3 style="font-size: 17px; font-weight: 600; margin-bottom: 12px;">Configuración</h3>
                        <div style="display: grid; gap: 12px;">
                            <div style="display: flex; justify-content: space-between;">
                                <span style="color: #86868b;">Método evaluación:</span>
                                <span style="font-weight: 500;">${log.examen.metodoEvaluacion === 'promedio' ? 'Por porcentaje' : 'Por errores máx.'}</span>
                            </div>
                            <div style="display: flex; justify-content: space-between;">
                                <span style="color: #86868b;">Criterio aprobación:</span>
                                <span style="font-weight: 500;">${log.examen.criterioAprobacion}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div>
                        <h3 style="font-size: 17px; font-weight: 600; margin-bottom: 12px;">Tiempos</h3>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
                            <div>
                                <div style="font-size: 13px; color: #86868b;">Tiempo total</div>
                                <div style="font-size: 17px; font-weight: 600;">${formatearTiempo(log.examen.tiempoTotal)}</div>
                            </div>
                            <div>
                                <div style="font-size: 13px; color: #86868b;">Tiempo promedio</div>
                                <div style="font-size: 17px; font-weight: 600;">${log.examen.tiempoPromedio || Math.round(log.examen.tiempoTotal / log.examen.totalPreguntas)}s</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Evento para cerrar modal
        const closeBtn = modal.querySelector('.close-modal');
        closeBtn.addEventListener('click', function() {
            document.body.removeChild(modal);
        });
        
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
    }
    
    // Event listeners
    btnVolverInicio.addEventListener('click', function() {
        window.location.href = '../index.html';
    });
    
    btnComenzarExamen.addEventListener('click', function() {
        window.location.href = 'examen.html';
    });
    
    btnLimpiarHistorial.addEventListener('click', function() {
        if (confirm('¿Estás seguro de que quieres limpiar todo el historial? Esta acción no se puede deshacer.')) {
            localStorage.removeItem('examSimLogs');
            inicializarHistorial();
            mostrarMensaje('Historial limpiado correctamente', 'success');
        }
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
    if (!document.getElementById('historialMessageStyles')) {
        const style = document.createElement('style');
        style.id = 'historialMessageStyles';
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
    
    console.log('Página de historial cargada correctamente');
});