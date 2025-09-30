
if (typeof window.proyectoData !== 'undefined' && window.proyectoData.id) {
    let heartbeatInterval;
    let colaboradoresUpdateInterval;
    let inactivityTimer;
    let lastActivityTime = Date.now();
    const INACTIVITY_LIMIT = 60000; // 1 minuto en milisegundos

    function startHeartbeat() {
        heartbeatInterval = setInterval(() => {
            registrarActividad('heartbeat');
        }, 5000);
    }

    function updateColaboradoresStatus() {
        // Actualizar estado de colaboradores cada 5 segundos usando AJAX
        colaboradoresUpdateInterval = setInterval(() => {
            if (window.proyectoData && window.proyectoData.id && document.getElementById('colaboradores-list')) {
                fetch(`/diagramador/${window.proyectoData.id}/colaboradores-estado`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content')
                    }
                })
                    .then(response => response.json())
                    .then(data => {
                        if (data.success) {
                            actualizarEstadoColaboradoresEnVivo(data.colaboradores);
                        }
                    })
                    .catch(error => {
                        console.warn('Error al actualizar estado colaboradores:', error);
                    });
            }
        }, 5000); // 5 segundos
    }

    // Función unificada para registrar actividad
    function registrarActividad(tipo = 'activity') {
        if (window.proyectoData && window.proyectoData.id) {
            lastActivityTime = Date.now();
            resetInactivityTimer();

            fetch(`/diagramador/${window.proyectoData.id}/actividad`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content')
                },
                body: JSON.stringify({
                    activity_type: tipo
                })
            })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                if (!data.success) {
                    console.warn(`Error del servidor al registrar actividad (${tipo}):`, data.message);
                }
            })
            .catch(error => {
                // Solo mostrar warnings para ciertos tipos de error, no para todos
                if (tipo === 'exit' || tipo === 'navigate') {
                    console.warn(`Error al registrar actividad (${tipo}):`, error.message);
                }
            });
        }
    }

    // Función para marcar al usuario como inactivo
    function marcarComoInactivo() {
        if (window.proyectoData && window.proyectoData.id) {
            // console.log('Marcando usuario como inactivo...');
            fetch(`/diagramador/${window.proyectoData.id}/actividad`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content')
                },
                body: JSON.stringify({
                    activity_type: 'inactive'
                })
            }).catch(error => {
                console.warn('Error al marcar como inactivo:', error);
            });
        }
    }

    // Resetear timer de inactividad
    function resetInactivityTimer() {
        clearTimeout(inactivityTimer);
        inactivityTimer = setTimeout(() => {
            // console.log('Usuario inactivo por más de 1 minuto');
            marcarComoInactivo();
        }, INACTIVITY_LIMIT);
    }

    // Detectar cuando el usuario sale de la página o cambia de pestaña
    function detectarSalidaPagina() {
        // Detectar cambio de visibilidad de la página
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                // console.log('Usuario cambió de pestaña o minimizó');
                registrarActividad('leave');
            } else {
                // console.log('Usuario regresó a la pestaña');
                registrarActividad('return');
            }
        });

        // Detectar antes de salir de la página (navegación, cierre, etc.)
        window.addEventListener('beforeunload', (e) => {
            // console.log('Usuario saliendo de la página');
            // Usar sendBeacon para envío confiable al salir
            if (window.proyectoData && window.proyectoData.id && navigator.sendBeacon) {
                const formData = new FormData();
                formData.append('activity_type', 'exit');
                formData.append('_token', document.querySelector('meta[name="csrf-token"]').getAttribute('content'));

                navigator.sendBeacon(`/diagramador/${window.proyectoData.id}/actividad`, formData);
            }
        });

        // Detectar navegación dentro del sitio (clicks en enlaces del sidebar)
        document.addEventListener('click', (e) => {
            const link = e.target.closest('a[href]');
            if (link && !link.href.includes('#') && link.href !== window.location.href) {
                // console.log('Usuario navegando a:', link.href);
                registrarActividad('navigate');
            }
        });
    }

    // Limpiar intervalos al salir
    function limpiarIntervalos() {
        if (heartbeatInterval) clearInterval(heartbeatInterval);
        if (colaboradoresUpdateInterval) clearInterval(colaboradoresUpdateInterval);
        if (inactivityTimer) clearTimeout(inactivityTimer);
    }

    // Registrar actividad de edición cuando el usuario modifica el diagrama
    function registrarActividadEdicion() {
        registrarActividad('edit');
    }

    // Función para actualizar estado de colaboradores en tiempo real sin recargar
    function actualizarEstadoColaboradoresEnVivo(colaboradores) {
        colaboradores.forEach(colaborador => {
            // Buscar el colaborador específico por su nombre
            const colaboradorElements = document.querySelectorAll('#colaboradores-list > div');
            colaboradorElements.forEach(element => {
                const nombreElement = element.querySelector('.font-medium');
                if (nombreElement && nombreElement.textContent.trim() === colaborador.name.trim()) {
                    // console.log(`Actualizando colaborador: ${colaborador.name}, activo: ${colaborador.is_active}`);

                    // Solo actualizar si NO es el usuario actual
                    if (colaborador.id !== window.proyectoData.userId) {
                        // Actualizar el punto de estado dentro del avatar (primer indicador)
                        const avatarStatusIndicator = element.querySelector('.relative .absolute div');
                        if (avatarStatusIndicator) {
                            if (colaborador.is_active) {
                                avatarStatusIndicator.className = 'w-3 h-3 bg-green-400 rounded-full animate-pulse';
                                avatarStatusIndicator.setAttribute('title', 'Conectado');
                            } else {
                                avatarStatusIndicator.className = 'w-3 h-3 bg-red-400 rounded-full';
                                avatarStatusIndicator.setAttribute('title', 'Desconectado');
                            }
                        }

                        // Actualizar el punto de estado al final del elemento (segundo indicador)
                        // Buscar el último div que contiene un div con clases w-3 h-3
                        const endStatusIndicators = element.querySelectorAll('div.w-3.h-3.rounded-full');
                        const endStatusIndicator = endStatusIndicators[endStatusIndicators.length - 1];
                        if (endStatusIndicator) {
                            if (colaborador.is_active) {
                                endStatusIndicator.className = 'w-3 h-3 bg-green-400 rounded-full animate-pulse';
                                endStatusIndicator.setAttribute('title', 'Conectado');
                            } else {
                                endStatusIndicator.className = 'w-3 h-3 bg-red-400 rounded-full';
                                endStatusIndicator.setAttribute('title', 'Desconectado');
                            }
                        }

                        // Actualizar texto de actividad - buscar el div con texto "En línea" o tiempo
                        const textDivs = element.querySelectorAll('div');
                        textDivs.forEach(div => {
                            const textContent = div.textContent.trim();
                            if (textContent === 'En línea' || textContent.includes('hace ') || textContent === 'Sin actividad registrada') {
                                if (colaborador.is_active) {
                                    div.textContent = 'En línea';
                                    div.className = 'text-xs text-green-400';
                                } else {
                                    div.textContent = colaborador.last_activity || 'Sin actividad registrada';
                                    div.className = 'text-xs text-red-400';
                                }
                            }
                        });
                    }
                }
            });
        });
    }

    // Inicializar sistema completo de colaboración
    document.addEventListener('DOMContentLoaded', () => {
        // console.log('🚀 Inicializando sistema de colaboración en tiempo real...');

        // Inicializar sistemas básicos
        startHeartbeat();
        updateColaboradoresStatus();

        // Inicializar detección de salida/navegación
        detectarSalidaPagina();

        // Inicializar timer de inactividad
        resetInactivityTimer();

        // console.log('✅ Sistema de colaboración inicializado');
    });

    // Limpiar todo al salir
    window.addEventListener('beforeunload', () => {
        limpiarIntervalos();
    });

    // Registrar actividad cuando el usuario realiza cambios en el diagrama
    // Esto se puede conectar con los eventos del editor GoJS
    if (typeof myDiagram !== 'undefined') {
        myDiagram.addDiagramListener('Modified', registrarActividadEdicion);
    }
}
