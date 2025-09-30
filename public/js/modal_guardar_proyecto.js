     document.addEventListener('DOMContentLoaded', () => {
            // Encontrar el botón de Guardar por el texto del botón
            const btnGuardar = Array.from(document.querySelectorAll('button')).find(btn =>
                btn.id === 'btn-guardar'
            );

            if (btnGuardar) {
                btnGuardar.addEventListener('click', () => {
                    // Si ya es un proyecto existente, solo guardar manualmente
                    if (window.proyectoData.isEditing) {
                        guardarManualmente();
                    } else {
                        mostrarModalGuardarProyecto();
                    }
                });
            } else {
                console.error('No se encontró el botón Guardar');
            }

            async function guardarManualmente() {
                const editor = document.getElementById('sql-editor');
                const sqlContent = editor.value.trim();

                if (!sqlContent) {
                    alert('No hay contenido SQL para guardar');
                    return;
                }

                actualizarEstadoVisual('guardando');

                try {
                    const datosProyecto = parsearSQLParaGuardar(sqlContent);
                    datosProyecto.nombre = nombreProyecto;

                    const response = await fetch(`/diagramador/${proyectoId}`, {
                        method: 'PUT',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')
                                ?.getAttribute('content') || '{{ csrf_token() }}'
                        },
                        body: JSON.stringify(datosProyecto)
                    });

                    const resultado = await response.json();

                    if (resultado.success) {
                        actualizarUltimoEstado();
                        actualizarEstadoVisual('guardado');
                        // console.log('Guardado manual exitoso');
                    } else {
                        actualizarEstadoVisual('error');
                        console.error('Error en guardado manual:', resultado.message);
                    }
                } catch (error) {
                    actualizarEstadoVisual('error');
                    console.error('Error en guardado manual:', error);
                }
            }

            function mostrarModalGuardarProyecto() {
                const modal = document.createElement('div');
                modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50';
                modal.innerHTML = `
                <div class="w-full max-w-md p-6 mx-4 rounded-lg bg-zinc-800" onclick="event.stopPropagation()">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-xl font-semibold text-white">Guardar Proyecto</h3>
                        <button id="cerrar-modal-guardar" class="p-2 text-gray-400 transition-colors rounded-lg hover:text-white hover:bg-zinc-700">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                            </svg>
                        </button>
                    </div>

                    <form id="form-guardar-proyecto">
                        <div class="mb-4">
                            <label for="nombre-proyecto" class="block mb-2 text-sm font-medium text-white">
                                Nombre del Proyecto
                            </label>
                            <input
                                type="text"
                                id="nombre-proyecto"
                                name="nombre"
                                required
                                placeholder="Ingresa el nombre del proyecto"
                                value="${window.proyectoData.isEditing ? window.proyectoData.nombre : ''}"
                                class="w-full p-3 text-white border rounded bg-zinc-700 border-zinc-600 focus:border-amber-500 focus:outline-none"
                            >
                        </div>

                        <div id="loading-guardar" class="hidden mb-4">
                            <div class="flex items-center gap-3 p-3 rounded bg-zinc-700">
                                <div class="w-5 h-5 border-2 rounded-full animate-spin border-amber-500 border-t-transparent"></div>
                                <span class="text-white">Guardando proyecto...</span>
                            </div>
                        </div>

                        <div id="error-guardar" class="hidden mb-4">
                            <div class="p-3 bg-red-600 border border-red-500 rounded bg-opacity-20">
                                <p class="text-sm text-red-400" id="mensaje-error"></p>
                            </div>
                        </div>

                        <div class="flex justify-end gap-3">
                            <button
                                type="button"
                                id="cancelar-guardar"
                                class="px-4 py-2 text-gray-300 transition-colors hover:text-white"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                class="flex items-center gap-2 px-6 py-2 text-white transition-colors rounded bg-amber-600 hover:bg-amber-700"
                            >
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                                </svg>
                                Guardar Proyecto
                            </button>
                        </div>
                    </form>
                </div>
            `;

                document.body.appendChild(modal);
                setupModalGuardarEventListeners(modal);
                document.getElementById('nombre-proyecto').focus();
            }

            function setupModalGuardarEventListeners(modal) {
                // Cerrar modal
                modal.querySelector('#cerrar-modal-guardar').addEventListener('click', () => {
                    modal.remove();
                });

                modal.querySelector('#cancelar-guardar').addEventListener('click', () => {
                    modal.remove();
                });

                // Cerrar modal al hacer clic fuera del contenido
                modal.addEventListener('click', (e) => {
                    if (e.target === modal) {
                        modal.remove();
                    }
                }); // Enviar formulario
                modal.querySelector('#form-guardar-proyecto').addEventListener('submit', async (e) => {
                    e.preventDefault();
                    await guardarProyecto(modal);
                });
            }

            async function guardarProyecto(modal) {
                const nombreInput = modal.querySelector('#nombre-proyecto');
                const loadingDiv = modal.querySelector('#loading-guardar');
                const errorDiv = modal.querySelector('#error-guardar');
                const mensajeError = modal.querySelector('#mensaje-error');

                const nombreProyecto = nombreInput.value.trim();

                if (!nombreProyecto) {
                    mostrarError(errorDiv, mensajeError, 'Por favor ingresa un nombre para el proyecto');
                    return;
                }

                // Mostrar loading
                loadingDiv.classList.remove('hidden');
                errorDiv.classList.add('hidden');

                try {
                    // Obtener el SQL del editor
                    const editor = document.getElementById('sql-editor');
                    const sqlContent = editor.value.trim();

                    if (!sqlContent) {
                        throw new Error('No hay contenido SQL para guardar');
                    }

                    // Parsear el SQL para extraer las tablas y relaciones
                    const datosProyecto = parsearSQLParaGuardar(sqlContent);
                    datosProyecto.nombre = nombreProyecto;

                    // Actualizar nombre global si cambió
                    window.proyectoData.nombre = nombreProyecto;

                    // Determinar si es crear o actualizar
                    const esNuevoProyecto = !proyectoId;
                    const url = esNuevoProyecto ? '/diagramador' : `/diagramador/${proyectoId}`;
                    const method = esNuevoProyecto ? 'POST' : 'PUT';

                    // Enviar al backend
                    const response = await fetch(url, {
                        method: method,
                        headers: {
                            'Content-Type': 'application/json',
                            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')
                                ?.getAttribute('content') || '{{ csrf_token() }}'
                        },
                        body: JSON.stringify(datosProyecto)
                    });

                    const resultado = await response.json();

                    if (resultado.success) {
                        // Si era un nuevo proyecto, actualizar referencias globales
                        if (esNuevoProyecto && resultado.proyecto_id) {
                            proyectoId = resultado.proyecto_id;
                            window.proyectoData.id = proyectoId;
                            window.proyectoData.isEditing = true;

                            // Actualizar URL sin recargar página
                            window.history.replaceState({}, '', `/diagramador/create/${proyectoId}`);

                            // Ocultar botón de guardar y activar edición inline después del primer guardado
                            const botonGuardar = document.querySelector('.btn-outline-success');
                            if (botonGuardar && botonGuardar.textContent.includes('Guardar')) {
                                botonGuardar.style.display = 'none';
                            }

                            // Activar edición inline del nombre
                            const nombreElement = document.getElementById('proyecto-nombre');
                            if (nombreElement) {
                                nombreElement.style.cursor = 'pointer';
                                nombreElement.title = 'Haz clic para editar el nombre del proyecto';
                            }
                        }

                        // Actualizar estado de autoguardado
                        actualizarUltimoEstado();

                        // Actualizar display del nombre del proyecto
                        const displayElement = document.getElementById('nombre-proyecto-display');
                        const textoElement = document.getElementById('nombre-proyecto-texto');
                        if (displayElement && textoElement) {
                            displayElement.style.display = 'flex';
                            textoElement.textContent = nombreProyecto;
                        }

                        // Éxito
                        loadingDiv.classList.add('hidden');
                        modal.innerHTML = `
                            <div class="w-full max-w-md p-6 mx-4 rounded-lg bg-zinc-800">
                                <div class="text-center">
                                    <div class="flex items-center justify-center w-16 h-16 mx-auto mb-4 bg-green-500 rounded-full bg-opacity-20">
                                        <svg class="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                                        </svg>
                                    </div>
                                    <h3 class="mb-2 text-xl font-semibold text-white">¡Proyecto Guardado!</h3>
                                    <p class="mb-6 text-gray-300">${resultado.message}</p>
                                    <button onclick="this.closest('.fixed').remove()" class="px-6 py-2 text-white transition-colors rounded bg-amber-600 hover:bg-amber-700">
                                        Continuar
                                    </button>
                                </div>
                            </div>
                        `;
                    } else {
                        throw new Error(resultado.message || 'Error desconocido al guardar');
                    }

                } catch (error) {
                    loadingDiv.classList.add('hidden');
                    mostrarError(errorDiv, mensajeError, error.message);
                }
            }

            function mostrarError(errorDiv, mensajeError, mensaje) {
                mensajeError.textContent = mensaje;
                errorDiv.classList.remove('hidden');
            }
        });
