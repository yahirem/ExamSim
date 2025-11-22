// Esperar a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', function() {
    
    // Elementos del DOM
    const btnConfig = document.getElementById('btnConfig');
    const btnHistorial = document.getElementById('btnHistorial');
    const btnAcerca = document.getElementById('btnAcerca');
    const btnComenzar = document.getElementById('btnComenzar');

    // Función para navegar a otra página
    function navegarAPagina(pagina) {
        // Agregar animación de salida
        const panel = document.querySelector('.panel-blanco');
        panel.style.animation = 'slideUpFade 0.5s ease-in reverse both';
        
        setTimeout(() => {
            console.log(`Navegando a: ${pagina}`);
            
            // Redirección a las páginas correspondientes
            if (pagina === 'examen') {
                window.location.href = 'pages/examen.html';
            } else if (pagina === 'configuracion') {
                window.location.href = 'pages/configuracion.html';
            } else if (pagina === 'historial') {
                window.location.href = 'pages/historial.html';
            } else if (pagina === 'acerca-de') {
                window.location.href = 'pages/acerca-de.html';
            } else {
                mostrarMensaje(`Navegando a: ${pagina}`);
            }
        }, 300);
    }

    // Función para mostrar mensajes (en lugar de alert)
    function mostrarMensaje(mensaje) {
        // Crear elemento de mensaje
        const mensajeDiv = document.createElement('div');
        mensajeDiv.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: #000;
            color: #fff;
            padding: 12px 24px;
            border-radius: 25px;
            font-weight: 500;
            z-index: 1000;
            animation: fadeInOut 3s ease-in-out;
        `;
        
        mensajeDiv.textContent = mensaje;
        document.body.appendChild(mensajeDiv);
        
        // Remover después de 3 segundos
        setTimeout(() => {
            if (mensajeDiv.parentNode) {
                mensajeDiv.parentNode.removeChild(mensajeDiv);
            }
        }, 3000);
    }

    // Event Listeners
    btnComenzar.addEventListener('click', function() {
        navegarAPagina('examen');
    });

    btnConfig.addEventListener('click', function() {
        navegarAPagina('configuracion');
    });

    btnHistorial.addEventListener('click', function() {
        navegarAPagina('historial');
    });

    btnAcerca.addEventListener('click', function() {
        navegarAPagina('acerca-de');
    });

    // Efectos de hover mejorados para todos los botones
    const botones = document.querySelectorAll('button');
    botones.forEach(boton => {
        boton.addEventListener('mouseenter', function() {
            this.style.transition = 'all 0.3s ease';
        });
        
        boton.addEventListener('mouseleave', function() {
            this.style.transition = 'all 0.3s ease';
        });
    });

    // Agregar clase de carga completada para animaciones
    setTimeout(() => {
        document.body.classList.add('loaded');
    }, 100);

    console.log('ExamSim - Simulador de Exámenes cargado correctamente');
    console.log('Modo offline activado - Todos los recursos locales');
});

// Añadir estilos para la animación de mensajes
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeInOut {
        0% { opacity: 0; transform: translateX(-50%) translateY(-20px); }
        20% { opacity: 1; transform: translateX(-50%) translateY(0); }
        80% { opacity: 1; transform: translateX(-50%) translateY(0); }
        100% { opacity: 0; transform: translateX(-50%) translateY(-20px); }
    }
`;
document.head.appendChild(style);