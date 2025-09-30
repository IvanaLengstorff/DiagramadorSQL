document.addEventListener('DOMContentLoaded', () => {
    const btnInvitar = document.getElementById('btn-invitar');

    if (btnInvitar) {
        btnInvitar.addEventListener('click', () => {
            mostrarModalInvitar();
        });
    }

    function mostrarModalInvitar() {
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50';
        modal.innerHTML = `
                    <div class="w-full max-w-md p-6 mx-4 rounded-lg bg-zinc-800" onclick="event.stopPropagation()">
                        <div class="flex items-center justify-between mb-4">
                            <h3 class="text-lg font-semibold text-white">Invitar Colaborador</h3>
                            <button id="cerrar-modal-invitar" class="text-gray-400 hover:text-white">
                                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                                </svg>
                            </button>
                        </div>

                        <form id="form-invitar">
                            <div class="mb-4">
                                <label class="block mb-2 text-sm font-medium text-white" for="email-invitado">
                                    Correo Electrónico del Usuario
                                </label>
                                <input
                                    type="email"
                                    id="email-invitado"
                                    name="email"
                                    required
                                    placeholder="usuario@ejemplo.com"
                                    class="w-full p-3 text-white border rounded-lg bg-zinc-700 border-zinc-600 focus:border-blue-500 focus:outline-none"
                                >
                            </div>

                            <div class="mb-4">
                                <label class="block mb-2 text-sm font-medium text-white">
                                    Proyecto: <span class="text-blue-400" id="nombre-proyecto-modal"></span>
                                </label>
                                <p class="text-sm text-gray-400">
                                    El usuario invitado podrá ver y editar este proyecto.
                                </p>
                            </div>

                            <!-- Indicador de estado -->
                            <div id="estado-invitacion" class="hidden p-3 mb-4 rounded-lg">
                                <div class="flex items-center gap-2">
                                    <div id="spinner-invitacion" class="hidden w-4 h-4 border-2 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
                                    <span id="mensaje-invitacion"></span>
                                </div>
                            </div>

                            <div class="flex justify-end gap-3">
                                <button
                                    type="button"
                                    id="cancelar-invitar"
                                    class="px-4 py-2 text-gray-400 transition-colors border border-gray-600 rounded-lg hover:bg-gray-700"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    id="enviar-invitacion"
                                    class="px-4 py-2 text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed"
                                >
                                    Enviar Invitación
                                </button>
                            </div>
                        </form>
                    </div>
                `;

        document.body.appendChild(modal);

        // Establecer nombre del proyecto
        const nombreProyectoElement = modal.querySelector('#nombre-proyecto-modal');
        nombreProyectoElement.textContent = window.proyectoData.nombre || 'Nuevo Proyecto';

        // Event listeners del modal
        setupModalInvitarEventListeners(modal);

        // Focus en el input de email
        modal.querySelector('#email-invitado').focus();
    }

    function setupModalInvitarEventListeners(modal) {
        const form = modal.querySelector('#form-invitar');
        const emailInput = modal.querySelector('#email-invitado');
        const btnCancelar = modal.querySelector('#cancelar-invitar');
        const btnCerrar = modal.querySelector('#cerrar-modal-invitar');
        const btnEnviar = modal.querySelector('#enviar-invitacion');
        const estadoDiv = modal.querySelector('#estado-invitacion');
        const spinner = modal.querySelector('#spinner-invitacion');
        const mensaje = modal.querySelector('#mensaje-invitacion');

        // Cerrar modal
        const cerrarModal = () => modal.remove();
        btnCerrar.addEventListener('click', cerrarModal);
        btnCancelar.addEventListener('click', cerrarModal);

        // Cerrar con ESC
        document.addEventListener('keydown', function escHandler(e) {
            if (e.key === 'Escape') {
                cerrarModal();
                document.removeEventListener('keydown', escHandler);
            }
        });

        // Cerrar modal al hacer clic fuera del contenido
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                cerrarModal();
            }
        });

        // Enviar invitación
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            await enviarInvitacion(emailInput.value, estadoDiv, spinner, mensaje, btnEnviar,
                cerrarModal);
        });
    }

    async function enviarInvitacion(email, estadoDiv, spinner, mensaje, btnEnviar, cerrarModal) {
        // Validar que hay proyecto
        if (!window.proyectoData.id) {
            mostrarMensaje(estadoDiv, mensaje,
                'Debes guardar el proyecto antes de enviar invitaciones.', 'error');
            return;
        }

        // Validar email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            mostrarMensaje(estadoDiv, mensaje, 'Por favor ingresa un correo electrónico válido.',
                'error');
            return;
        }

        // Mostrar estado de carga
        btnEnviar.disabled = true;
        spinner.classList.remove('hidden');
        mostrarMensaje(estadoDiv, mensaje, 'Enviando invitación...', 'loading');

        try {
            const response = await fetch('/diagramador/invitaciones', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')
                        .getAttribute('content')
                },
                body: JSON.stringify({
                    email: email,
                    proyecto_id: window.proyectoData.id,
                    proyecto_nombre: window.proyectoData.nombre
                })
            });

            const resultado = await response.json();

            if (resultado.success) {
                mostrarMensaje(estadoDiv, mensaje, resultado.message ||
                    'Invitación enviada exitosamente.', 'success');

                // Cerrar modal después de 2 segundos
                setTimeout(() => {
                    cerrarModal();
                }, 2000);
            } else {
                mostrarMensaje(estadoDiv, mensaje, resultado.message ||
                    'Error al enviar la invitación.', 'error');
                btnEnviar.disabled = false;
            }
        } catch (error) {
            console.error('Error al enviar invitación:', error);
            mostrarMensaje(estadoDiv, mensaje, 'Error de conexión. Intenta nuevamente.', 'error');
            btnEnviar.disabled = false;
        } finally {
            spinner.classList.add('hidden');
        }
    }

    function mostrarMensaje(estadoDiv, mensaje, texto, tipo) {
        estadoDiv.classList.remove('hidden');
        mensaje.textContent = texto;

        // Remover clases anteriores
        estadoDiv.classList.remove('bg-green-900', 'bg-red-900', 'bg-blue-900', 'text-green-400',
            'text-red-400', 'text-blue-400');

        // Agregar clases según el tipo
        switch (tipo) {
            case 'success':
                estadoDiv.classList.add('bg-green-900', 'text-green-400');
                break;
            case 'error':
                estadoDiv.classList.add('bg-red-900', 'text-red-400');
                break;
            case 'loading':
            default:
                estadoDiv.classList.add('bg-blue-900', 'text-blue-400');
                break;
        }
    }
});
