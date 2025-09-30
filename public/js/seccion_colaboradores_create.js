// Función para toggle del panel de colaboradores con persistencia localStorage
function toggleColaboradores() {
    const list = document.getElementById('colaboradores-list');
    const icon = document.getElementById('colaboradores-toggle-icon');

    if (list && icon) {
        const isExpanded = list.style.display !== 'none';

        if (isExpanded) {
            // Contraer panel
            list.style.display = 'none';
            icon.innerHTML =
                '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>';
            localStorage.setItem('colaboradores-panel-expanded', 'false');
            // console.log('Panel colaboradores contraído y guardado en localStorage');
        } else {
            // Expandir panel
            list.style.display = 'block';
            icon.innerHTML =
                '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>';
            localStorage.setItem('colaboradores-panel-expanded', 'true');
            // console.log('Panel colaboradores expandido y guardado en localStorage');
        }
    }
}

// Restaurar estado del panel de colaboradores al cargar la página
function restaurarEstadoColaboradores() {
    const list = document.getElementById('colaboradores-list');
    const icon = document.getElementById('colaboradores-toggle-icon');

    if (list && icon) {
        const isExpanded = localStorage.getItem('colaboradores-panel-expanded');

        // Si no hay valor guardado, mantener expandido por defecto
        if (isExpanded === null || isExpanded === 'true') {
            // Panel expandido
            list.style.display = 'block';
            icon.innerHTML =
                '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>';
            // console.log('Panel colaboradores restaurado: expandido');
        } else {
            // Panel contraído
            list.style.display = 'none';
            icon.innerHTML =
                '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>';
            // console.log('Panel colaboradores restaurado: contraído');
        }
    }
}

// Ejecutar al cargar el DOM
document.addEventListener('DOMContentLoaded', () => {
    // Pequeña espera para asegurar que los elementos estén disponibles
    setTimeout(restaurarEstadoColaboradores, 100);
});
