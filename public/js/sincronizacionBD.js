let ultimaVersionSQL = '';
let sincronizacionActiva = false;
let intervaloDeSincronizacion = null;

// Inicializar sincronización automática
document.addEventListener('DOMContentLoaded', () => {
    // Solo activar si estamos editando un proyecto existente
    if (window.proyectoData.isEditing) {
        // console.log('🔄 Activando sincronización automática para proyecto ID:', window.proyectoData.id);

        // Cargar SQL inicial
        cargarSQLDesdeBaseDatos();

        // Iniciar sincronización cada 5 segundos
        iniciarSincronizacionAutomatica();
    }
});

async function cargarSQLDesdeBaseDatos() {
    try {
        const response = await fetch(`/diagramador/proyecto/${window.proyectoData.id}/sql`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute(
                    'content') || '{{ csrf_token() }}'
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const resultado = await response.json();

        if (resultado.success && resultado.sql) {
            const editor = document.getElementById('sql-editor');
            const sqlActual = resultado.sql.trim();

            // Solo actualizar si el SQL cambió
            if (sqlActual !== ultimaVersionSQL) {
                // console.log('📄 SQL actualizado desde base de datos');

                // Preservar posición del cursor
                const cursorPos = editor.selectionStart;
                const scrollPos = editor.scrollTop;

                // Actualizar editor
                editor.value = sqlActual;
                ultimaVersionSQL = sqlActual;

                // Restaurar posición del cursor y scroll
                editor.setSelectionRange(cursorPos, cursorPos);
                editor.scrollTop = scrollPos;

                // Actualizar diagrama
                if (typeof parseSQLtoDiagram === 'function') {
                    parseSQLtoDiagram(sqlActual);
                }

                // Actualizar líneas del editor (si existe la función)
                if (typeof updateLines === 'function') {
                    updateLines();
                }

                // console.log('✅ Editor y diagrama sincronizados con BD');
            }
        } else {
            console.warn('⚠️ No se pudo cargar SQL:', resultado.message);
        }

    } catch (error) {
        console.error('❌ Error al cargar SQL desde BD:', error);
    }
}

function iniciarSincronizacionAutomatica() {
    // Evitar múltiples intervalos
    if (intervaloDeSincronizacion) {
        clearInterval(intervaloDeSincronizacion);
    }

    sincronizacionActiva = true;
    // console.log('🔄 Sincronización automática iniciada (cada 1 segundo)');

    // Sincronizar cada 1 segundo para tiempo real inmediato
    intervaloDeSincronizacion = setInterval(() => {
        if (sincronizacionActiva && window.proyectoData.isEditing) {
            // console.log('🔄 Verificando cambios en BD...');
            cargarSQLDesdeBaseDatos();
        }
    }, 2000); // 1 segundo para tiempo real inmediato
}

function detenerSincronizacionAutomatica() {
    sincronizacionActiva = false;
    if (intervaloDeSincronizacion) {
        clearInterval(intervaloDeSincronizacion);
        intervaloDeSincronizacion = null;
        // console.log('🛑 Sincronización automática detenida');
    }
}

// Detener sincronización cuando se sale de la página
window.addEventListener('beforeunload', () => {
    detenerSincronizacionAutomatica();
});

// Función para sincronizar manualmente (opcional)
function sincronizarManualmente() {
    // console.log('🔄 Sincronización manual solicitada');
    cargarSQLDesdeBaseDatos();
}

// Exponer funciones globalmente para debugging
window.sincronizacionDB = {
    iniciar: iniciarSincronizacionAutomatica,
    detener: detenerSincronizacionAutomatica,
    sincronizar: sincronizarManualmente,
    estado: () => ({
        activa: sincronizacionActiva,
        ultimaVersion: ultimaVersionSQL.substring(0, 50) + '...'
    })
};
