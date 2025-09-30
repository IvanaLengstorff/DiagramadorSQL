document.addEventListener('DOMContentLoaded', () => {
    // Encontrar el botón de IA Consultorio
    const btnIAConsultorio = document.getElementById('btn-ia-consultorio');

    if (btnIAConsultorio) {
        btnIAConsultorio.addEventListener('click', () => {
            mostrarModalIAConsultorio();
        });
    } else {
        console.error('No se encontró el botón IA Consultorio');
    }

    function mostrarModalIAConsultorio() {
        // Agregar CSS personalizado para el modal de IA
        if (!document.getElementById('modal-ia-styles')) {
            const modalStyles = document.createElement('style');
            modalStyles.id = 'modal-ia-styles';
            modalStyles.textContent = `
                /* Modal IA Container */
                .modal-ia-container {
                    background: rgba(0, 0, 0, 0.75);
                    backdrop-filter: blur(4px);
                }

                /* Modal Content */
                .modal-ia-content {
                    background-color: #27272a;
                    border: 1px solid #3f3f46;
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
                }

                body.light .modal-ia-content {
                    background-color: #ffffff;
                    border: 1px solid #e2e8f0;
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.15);
                }

                /* Tabs */
                .modal-ia-tab {
                    transition: all 0.2s ease;
                    cursor: pointer;
                    border-bottom: 2px solid transparent;
                }

                .modal-ia-tab:hover {
                    background-color: #3f3f46;
                }

                body.light .modal-ia-tab:hover {
                    background-color: #f1f5f9;
                }

                .modal-ia-tab.active {
                    border-bottom-color: #3b82f6;
                    background-color: #3f3f46;
                }

                body.light .modal-ia-tab.active {
                    background-color: #e2e8f0;
                    border-bottom-color: #3b82f6;
                }

                /* Preview de imagen */
                .modal-ia-image-preview {
                    background-color: #3f3f46;
                    border: 2px dashed #52525b;
                    transition: all 0.2s ease;
                }

                body.light .modal-ia-image-preview {
                    background-color: #f8fafc;
                    border: 2px dashed #cbd5e1;
                }

                .modal-ia-image-preview:hover {
                    border-color: #3b82f6;
                }

                /* Loading spinner */
                .modal-ia-spinner {
                    border: 3px solid #3f3f46;
                    border-top: 3px solid #3b82f6;
                    border-radius: 50%;
                    width: 40px;
                    height: 40px;
                    animation: spin 1s linear infinite;
                }

                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }

                /* Response area */
                .modal-ia-response {
                    background-color: #18181b;
                    border: 1px solid #3f3f46;
                    max-height: 300px;
                    overflow-y: auto;
                }

                body.light .modal-ia-response {
                    background-color: #f8fafc;
                    border: 1px solid #cbd5e1;
                }

                /* Labels y textos */
                .modal-ia-content label,
                .modal-ia-content h3,
                .modal-ia-content h4,
                .modal-ia-content p {
                    color: #ffffff !important;
                }

                body.light .modal-ia-content label,
                body.light .modal-ia-content h3,
                body.light .modal-ia-content h4,
                body.light .modal-ia-content p {
                    color: #1e293b !important;
                }

                /* Inputs y textareas */
                .modal-ia-content input[type="file"],
                .modal-ia-content textarea,
                .modal-ia-content select {
                    background-color: #3f3f46 !important;
                    border: 1px solid #52525b !important;
                    color: #ffffff !important;
                }

                body.light .modal-ia-content input[type="file"],
                body.light .modal-ia-content textarea,
                body.light .modal-ia-content select {
                    background-color: #ffffff !important;
                    border: 1px solid #cbd5e1 !important;
                    color: #1e293b !important;
                }

                /* Botones */
                .modal-btn-ia-consultar {
                    background-color: #3b82f6;
                    color: #ffffff;
                    transition: background-color 0.2s;
                }

                .modal-btn-ia-consultar:hover:not(:disabled) {
                    background-color: #2563eb;
                }

                .modal-btn-ia-consultar:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }

                .modal-btn-ia-insertar {
                    background-color: #10b981;
                    color: #ffffff;
                    transition: background-color 0.2s;
                }

                .modal-btn-ia-insertar:hover:not(:disabled) {
                    background-color: #059669;
                }

                .modal-btn-ia-insertar:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }

                /* Historial items */
                .historial-item {
                    background-color: #3f3f46;
                    transition: all 0.2s ease;
                }

                body.light .historial-item {
                    background-color: #f1f5f9;
                }

                .historial-item:hover {
                    background-color: #52525b;
                    transform: translateX(4px);
                }

                body.light .historial-item:hover {
                    background-color: #e2e8f0;
                }
            `;
            document.head.appendChild(modalStyles);
        }

        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 z-50 flex items-center justify-center modal-ia-container';
        modal.innerHTML = `
            <div class="modal-ia-content p-6 rounded-lg max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto" onclick="event.stopPropagation()">
                <!-- Header -->
                <div class="flex items-center justify-between mb-6">
                    <div class="flex items-center gap-3">
                        <svg class="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
                        </svg>
                        <h3 class="text-2xl font-bold">IA Consultorio</h3>
                    </div>
                    <button id="cerrar-modal-ia" class="text-gray-400 hover:text-white transition-colors">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                    </button>
                </div>

                <!-- Tabs -->
                <div class="flex border-b border-zinc-700 mb-6">
                    <button class="modal-ia-tab active px-6 py-3 font-medium" data-tab="imagen">
                        <div class="flex items-center gap-2">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                            </svg>
                            Analizar Imagen
                        </div>
                    </button>
                    <button class="modal-ia-tab px-6 py-3 font-medium" data-tab="texto">
                        <div class="flex items-center gap-2">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path>
                            </svg>
                            Consulta de Texto
                        </div>
                    </button>
                </div>

                <!-- Contenido Tab Imagen -->
                <div id="tab-imagen-content" class="tab-content">
                    <div class="space-y-6">
                        <!-- Upload Area - Soporte múltiple -->
                        <div>
                            <label class="block mb-3 text-lg font-semibold">Sube imágenes de tu diagrama o modelo</label>
                            <div class="modal-ia-image-preview rounded-lg p-8 text-center cursor-pointer" id="upload-area-imagen">
                                <input type="file" id="input-imagen" accept="image/*" multiple class="hidden">
                                <svg class="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
                                </svg>
                                <p class="text-lg mb-2">Haz clic o arrastra imágenes aquí</p>
                                <p class="text-sm text-gray-400">Soporta múltiples imágenes JPG, PNG, GIF (máx. 10MB c/u)</p>
                            </div>
                            <!-- Preview de imágenes cargadas -->
                            <div id="imagenes-preview-container" class="mt-4 grid grid-cols-2 gap-4 hidden">
                                <!-- Las imágenes se agregarán dinámicamente aquí -->
                            </div>
                        </div>

                        <!-- Prompt adicional para imagen -->
                        <div>
                            <label class="block mb-3 text-lg font-semibold">Instrucciones adicionales (opcional)</label>
                            <textarea id="prompt-imagen" rows="3" placeholder="Ej: Genera las tablas con sus relaciones en formato SQL..."
                                class="w-full p-3 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"></textarea>
                        </div>

                        <!-- Botón consultar -->
                        <button id="btn-consultar-imagen" class="w-full px-6 py-3 rounded-lg font-semibold modal-btn-ia-consultar flex items-center justify-center gap-2">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                            </svg>
                            Analizar Imagen
                        </button>
                    </div>
                </div>

                <!-- Contenido Tab Texto -->
                <div id="tab-texto-content" class="tab-content hidden">
                    <div class="space-y-6">
                        <div>
                            <label class="block mb-3 text-lg font-semibold">Describe tu base de datos o haz una consulta</label>
                            <textarea id="prompt-texto" rows="8" placeholder="Ejemplo:
- Crea una base de datos para una tienda online con productos, clientes y pedidos
- Genera un modelo de usuarios con autenticación y roles
- Necesito tablas para un sistema de biblioteca"
                                class="w-full p-4 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"></textarea>
                        </div>

                        <!-- Opciones adicionales -->
                        <div class="grid grid-cols-2 gap-4">
                            <div>
                                <label class="block mb-2 text-sm font-medium">Estilo de SQL</label>
                                <select id="sql-style" class="w-full p-2 rounded bg-zinc-700 border border-zinc-600 focus:border-blue-500">
                                    <option value="standard">Estándar</option>
                                    <option value="mysql">MySQL</option>
                                    <option value="postgresql">PostgreSQL</option>
                                    <option value="sqlserver">SQL Server</option>
                                </select>
                            </div>
                            <div>
                                <label class="block mb-2 text-sm font-medium">Plantillas</label>
                                <select id="plantillas" class="w-full p-2 rounded bg-zinc-700 border border-zinc-600 focus:border-blue-500">
                                    <option value="">Sin plantilla</option>
                                    <option value="ecommerce">E-commerce</option>
                                    <option value="blog">Blog/CMS</option>
                                    <option value="crm">CRM</option>
                                    <option value="inventory">Inventario</option>
                                    <option value="school">Sistema Escolar</option>
                                    <option value="hospital">Sistema Hospitalario</option>
                                    <option value="restaurant">Restaurante</option>
                                    <option value="library">Biblioteca</option>
                                </select>
                            </div>
                        </div>

                        <!-- Botón consultar -->
                        <button id="btn-consultar-texto" class="w-full px-6 py-3 rounded-lg font-semibold modal-btn-ia-consultar flex items-center justify-center gap-2">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
                            </svg>
                            Generar SQL
                        </button>
                    </div>
                </div>

                <!-- Área de respuesta (común para ambos tabs) -->
                <div id="respuesta-ia-container" class="mt-6 hidden">
                    <div class="flex items-center justify-between mb-3">
                        <h4 class="text-lg font-semibold">Respuesta de la IA</h4>
                        <div class="flex gap-2">
                            <button id="btn-guardar-historial" class="px-3 py-1 text-sm bg-blue-600 rounded hover:bg-blue-700 flex items-center gap-2">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"></path>
                                </svg>
                                Guardar
                            </button>
                            <button id="btn-copiar-respuesta" class="px-3 py-1 text-sm bg-zinc-700 rounded hover:bg-zinc-600 flex items-center gap-2">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
                                </svg>
                                Copiar
                            </button>
                        </div>
                    </div>
                    <div class="modal-ia-response rounded-lg p-4">
                        <pre id="respuesta-ia-texto" class="text-sm font-mono whitespace-pre-wrap"></pre>
                    </div>
                    <button id="btn-insertar-sql" class="w-full mt-4 px-6 py-3 rounded-lg font-semibold modal-btn-ia-insertar flex items-center justify-center gap-2">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
                        </svg>
                        Insertar en Editor SQL
                    </button>
                </div>

                <!-- Historial de consultas -->
                <div id="historial-container" class="mt-6 hidden">
                    <div class="flex items-center justify-between mb-3">
                        <h4 class="text-lg font-semibold flex items-center gap-2">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                            </svg>
                            Historial de Consultas
                        </h4>
                        <button id="btn-limpiar-historial" class="px-3 py-1 text-sm bg-red-600 rounded hover:bg-red-700">
                            Limpiar
                        </button>
                    </div>
                    <div id="historial-list" class="space-y-2 max-h-60 overflow-y-auto">
                        <!-- El historial se cargará aquí -->
                    </div>
                </div>

                <!-- Loading spinner -->
                <div id="loading-ia" class="hidden mt-6 flex flex-col items-center justify-center py-8">
                    <div class="modal-ia-spinner mb-4"></div>
                    <p class="text-lg font-medium">Procesando con IA...</p>
                    <p class="text-sm text-gray-400 mt-2">Esto puede tomar unos segundos</p>
                </div>

                <!-- Botones de acción -->
                <div class="flex justify-end gap-3 mt-6 pt-6 border-t border-zinc-700">
                    <button id="cancelar-ia" class="px-6 py-2 rounded bg-zinc-700 hover:bg-zinc-600">
                        Cancelar
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        setupModalIAEventListeners(modal);
    }

    function setupModalIAEventListeners(modal) {
        let imagenesSeleccionadas = [];
        let respuestaSQLActual = '';
        let historialConsultas = cargarHistorial();

        // Mostrar historial al abrir modal
        if (historialConsultas.length > 0) {
            mostrarHistorial(historialConsultas, modal);
        }

        // Cerrar modal
        modal.querySelector('#cerrar-modal-ia').addEventListener('click', () => modal.remove());
        modal.querySelector('#cancelar-ia').addEventListener('click', () => modal.remove());
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.remove();
        });

        // Tabs
        modal.querySelectorAll('.modal-ia-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                modal.querySelectorAll('.modal-ia-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');

                const tabName = tab.dataset.tab;
                modal.querySelectorAll('.tab-content').forEach(content => content.classList.add('hidden'));
                modal.querySelector(`#tab-${tabName}-content`).classList.remove('hidden');
                modal.querySelector('#respuesta-ia-container').classList.add('hidden');
            });
        });

        // Upload de múltiples imágenes
        const uploadArea = modal.querySelector('#upload-area-imagen');
        const inputImagen = modal.querySelector('#input-imagen');
        const imagenesPreviewContainer = modal.querySelector('#imagenes-preview-container');

        uploadArea.addEventListener('click', () => inputImagen.click());

        inputImagen.addEventListener('change', (e) => {
            const files = Array.from(e.target.files);
            files.forEach(file => {
                if (file.type.startsWith('image/') && file.size <= 10 * 1024 * 1024) {
                    imagenesSeleccionadas.push(file);
                    agregarImagenPreview(file, imagenesSeleccionadas.length - 1);
                }
            });

            if (imagenesSeleccionadas.length > 0) {
                uploadArea.classList.add('hidden');
                imagenesPreviewContainer.classList.remove('hidden');
            }
        });

        function agregarImagenPreview(file, index) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const previewDiv = document.createElement('div');
                previewDiv.className = 'relative';
                previewDiv.innerHTML = `
                    <img src="${e.target.result}" class="w-full h-40 object-cover rounded-lg border-2 border-zinc-600" alt="Preview ${index + 1}">
                    <button class="absolute top-2 right-2 bg-red-600 text-white p-2 rounded-full hover:bg-red-700 eliminar-imagen-preview" data-index="${index}">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                    </button>
                    <span class="absolute bottom-2 left-2 bg-black bg-opacity-70 text-white px-2 py-1 rounded text-xs">
                        ${index + 1} de ${imagenesSeleccionadas.length}
                    </span>
                `;
                imagenesPreviewContainer.appendChild(previewDiv);

                previewDiv.querySelector('.eliminar-imagen-preview').addEventListener('click', (e) => {
                    e.stopPropagation();
                    const idx = parseInt(e.currentTarget.dataset.index);
                    imagenesSeleccionadas.splice(idx, 1);
                    previewDiv.remove();

                    if (imagenesSeleccionadas.length === 0) {
                        uploadArea.classList.remove('hidden');
                        imagenesPreviewContainer.classList.add('hidden');
                    }
                });
            };
            reader.readAsDataURL(file);
        }

        // Drag and drop
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.style.borderColor = '#3b82f6';
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.style.borderColor = '';
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.style.borderColor = '';
            const files = Array.from(e.dataTransfer.files);
            files.forEach(file => {
                if (file.type.startsWith('image/') && file.size <= 10 * 1024 * 1024) {
                    imagenesSeleccionadas.push(file);
                    agregarImagenPreview(file, imagenesSeleccionadas.length - 1);
                }
            });

            if (imagenesSeleccionadas.length > 0) {
                uploadArea.classList.add('hidden');
                imagenesPreviewContainer.classList.remove('hidden');
            }
        });

        // Consultar imagen
        modal.querySelector('#btn-consultar-imagen').addEventListener('click', async () => {
            if (imagenesSeleccionadas.length === 0) {
                alert('Por favor, selecciona al menos una imagen');
                return;
            }

            const promptAdicional = modal.querySelector('#prompt-imagen').value.trim();
            await procesarConsultaImagen(imagenesSeleccionadas, promptAdicional, modal);
        });

        // Consultar texto con plantillas
        modal.querySelector('#btn-consultar-texto').addEventListener('click', async () => {
            let prompt = modal.querySelector('#prompt-texto').value.trim();
            const plantilla = modal.querySelector('#plantillas').value;

            if (plantilla) {
                prompt = obtenerPlantilla(plantilla);
                modal.querySelector('#prompt-texto').value = prompt;
            }

            if (!prompt) {
                alert('Por favor, escribe tu consulta o selecciona una plantilla');
                return;
            }

            const sqlStyle = modal.querySelector('#sql-style').value;
            await procesarConsultaTexto(prompt, sqlStyle, modal);
        });

        // Guardar en historial
        modal.querySelector('#btn-guardar-historial').addEventListener('click', () => {
            if (respuestaSQLActual) {
                guardarEnHistorial(respuestaSQLActual);
                mostrarHistorial(historialConsultas, modal);
                alert('Consulta guardada en el historial');
            }
        });

        // Limpiar historial
        modal.querySelector('#btn-limpiar-historial')?.addEventListener('click', () => {
            if (confirm('¿Estás seguro de limpiar todo el historial?')) {
                localStorage.removeItem('ia_consultorio_historial');
                historialConsultas = [];
                modal.querySelector('#historial-container').classList.add('hidden');
            }
        });

        // Copiar respuesta
        modal.querySelector('#btn-copiar-respuesta').addEventListener('click', () => {
            if (respuestaSQLActual) {
                navigator.clipboard.writeText(respuestaSQLActual);
                const btn = modal.querySelector('#btn-copiar-respuesta');
                const originalText = btn.innerHTML;
                btn.innerHTML = '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg> Copiado!';
                setTimeout(() => {
                    btn.innerHTML = originalText;
                }, 2000);
            }
        });

        // Insertar SQL en editor
        modal.querySelector('#btn-insertar-sql').addEventListener('click', () => {
            if (respuestaSQLActual) {
                const editor = document.getElementById('sql-editor');
                const currentValue = editor.value.trim();
                if (currentValue) {
                    editor.value = currentValue + '\n\n' + respuestaSQLActual;
                } else {
                    editor.value = respuestaSQLActual;
                }

                if (typeof parseSQLtoDiagram === 'function') {
                    parseSQLtoDiagram(editor.value);
                }

                if (typeof updateLines === 'function') {
                    updateLines();
                }

                modal.remove();
                editor.focus();
            }
        });

        // Función auxiliar para procesar consulta de múltiples imágenes
        async function procesarConsultaImagen(imagenes, promptAdicional, modal) {
            const loadingElement = modal.querySelector('#loading-ia');
            const respuestaContainer = modal.querySelector('#respuesta-ia-container');
            const respuestaTexto = modal.querySelector('#respuesta-ia-texto');
            const btnConsultar = modal.querySelector('#btn-consultar-imagen');

            loadingElement.classList.remove('hidden');
            respuestaContainer.classList.add('hidden');
            btnConsultar.disabled = true;

            try {
                const formData = new FormData();
                imagenes.forEach((imagen, index) => {
                    formData.append(`imagenes[${index}]`, imagen);
                });
                formData.append('prompt_adicional', promptAdicional);
                formData.append('multiples_imagenes', 'true');

                const response = await fetch('/gpt', {
                    method: 'POST',
                    headers: {
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content')
                    },
                    body: formData
                });

                if (!response.ok) {
                    throw new Error('Error en la respuesta del servidor');
                }

                const resultado = await response.json();

                if (resultado.respuesta) {
                    respuestaSQLActual = resultado.respuesta;
                    respuestaTexto.textContent = respuestaSQLActual;
                    respuestaContainer.classList.remove('hidden');
                } else {
                    throw new Error('No se recibió respuesta de la IA');
                }

            } catch (error) {
                console.error('Error al procesar imágenes:', error);
                alert('Error al procesar las imágenes: ' + error.message);
            } finally {
                loadingElement.classList.add('hidden');
                btnConsultar.disabled = false;
            }
        }

        // Función auxiliar para procesar consulta de texto (siempre nivel avanzado)
        async function procesarConsultaTexto(prompt, sqlStyle, modal) {
            const loadingElement = modal.querySelector('#loading-ia');
            const respuestaContainer = modal.querySelector('#respuesta-ia-container');
            const respuestaTexto = modal.querySelector('#respuesta-ia-texto');
            const btnConsultar = modal.querySelector('#btn-consultar-texto');

            loadingElement.classList.remove('hidden');
            respuestaContainer.classList.add('hidden');
            btnConsultar.disabled = true;

            try {
                // Construir prompt mejorado con instrucciones específicas siguiendo el estilo de modal_relaciones.js
                const promptCompleto = `${prompt}

REQUISITOS CRÍTICOS PARA GENERAR SQL (NIVEL AVANZADO):

1. TODAS las tablas deben incluir DENTRO de cada CREATE TABLE:
   - Todas las columnas con sus tipos de datos
   - PRIMARY KEY declarado dentro del CREATE TABLE
   - TODAS las FOREIGN KEY con sus REFERENCES dentro del CREATE TABLE
   - Constraints NOT NULL, UNIQUE, DEFAULT según corresponda
   - ON DELETE CASCADE y ON UPDATE CASCADE en TODAS las foreign keys

2. NUNCA uses ALTER TABLE por separado
3. NUNCA uses comandos separados para agregar claves foráneas
4. Genera código SQL en formato ${sqlStyle}
5. Genera SOLO código SQL sin explicaciones adicionales

FORMATO OBLIGATORIO (ejemplo exacto a seguir):

CREATE TABLE usuarios (
    id int not null,
    nombre varchar(100) not null,
    email varchar(150) not null,
    fecha_registro datetime not null,
    PRIMARY KEY (id),
    UNIQUE (email)
);

CREATE TABLE pedidos (
    id int not null,
    fecha datetime not null,
    usuario_id int not null,
    total decimal(10,2) not null,
    estado varchar(50) not null,
    PRIMARY KEY (id),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

CREATE TABLE detalle_pedidos (
    id int not null,
    pedido_id int not null,
    producto_id int not null,
    cantidad int not null,
    precio_unitario decimal(10,2) not null,
    PRIMARY KEY (id),
    FOREIGN KEY (pedido_id) REFERENCES pedidos(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    FOREIGN KEY (producto_id) REFERENCES productos(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

IMPORTANTE: Las relaciones deben seguir estos patrones:

- Relación 1:N (uno a muchos): FK en la tabla "muchos" apuntando a la tabla "uno"
- Relación N:N (muchos a muchos): Crear tabla intermedia con PK compuesto de ambas FKs
- Composición: FK NOT NULL + parte del PK compuesto + CASCADE
- Agregación: FK NULLABLE + parte del PK compuesto + sin CASCADE
- Herencia: PK de tabla hija es FK a tabla padre + CASCADE`;

                const response = await fetch('/gpt', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content')
                    },
                    body: JSON.stringify({
                        mensaje: promptCompleto
                    })
                });

                if (!response.ok) {
                    throw new Error('Error en la respuesta del servidor');
                }

                const resultado = await response.json();

                if (resultado.respuesta) {
                    respuestaSQLActual = resultado.respuesta;
                    respuestaTexto.textContent = respuestaSQLActual;
                    respuestaContainer.classList.remove('hidden');
                } else {
                    throw new Error('No se recibió respuesta de la IA');
                }

            } catch (error) {
                console.error('Error al procesar texto:', error);
                alert('Error al procesar la consulta: ' + error.message);
            } finally {
                loadingElement.classList.add('hidden');
                btnConsultar.disabled = false;
            }
        }

        // Funciones para historial
        function cargarHistorial() {
            const historial = localStorage.getItem('ia_consultorio_historial');
            return historial ? JSON.parse(historial) : [];
        }

        function guardarEnHistorial(sql) {
            const nuevoItem = {
                id: Date.now(),
                sql: sql,
                fecha: new Date().toISOString(),
                preview: sql.substring(0, 100) + '...'
            };

            historialConsultas.unshift(nuevoItem);

            // Mantener solo últimas 10 consultas
            if (historialConsultas.length > 10) {
                historialConsultas = historialConsultas.slice(0, 10);
            }

            localStorage.setItem('ia_consultorio_historial', JSON.stringify(historialConsultas));
        }

        function mostrarHistorial(historial, modal) {
            const historialContainer = modal.querySelector('#historial-container');
            const historialList = modal.querySelector('#historial-list');

            if (historial.length === 0) {
                historialContainer.classList.add('hidden');
                return;
            }

            historialContainer.classList.remove('hidden');
            historialList.innerHTML = '';

            historial.forEach(item => {
                const itemDiv = document.createElement('div');
                itemDiv.className = 'p-3 transition-all rounded cursor-pointer historial-item hover:bg-zinc-600';
                itemDiv.innerHTML = `
                    <div class="flex items-center justify-between mb-2">
                        <span class="text-xs text-gray-400">${new Date(item.fecha).toLocaleString()}</span>
                        <button class="text-red-400 hover:text-red-600 eliminar-item-historial" data-id="${item.id}">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                            </svg>
                        </button>
                    </div>
                    <pre class="text-sm font-mono text-gray-300 whitespace-pre-wrap">${item.preview}</pre>
                `;

                // Click para cargar consulta
                itemDiv.addEventListener('click', (e) => {
                    if (!e.target.closest('.eliminar-item-historial')) {
                        respuestaSQLActual = item.sql;
                        modal.querySelector('#respuesta-ia-texto').textContent = item.sql;
                        modal.querySelector('#respuesta-ia-container').classList.remove('hidden');
                    }
                });

                // Eliminar item
                itemDiv.querySelector('.eliminar-item-historial').addEventListener('click', (e) => {
                    e.stopPropagation();
                    historialConsultas = historialConsultas.filter(h => h.id !== item.id);
                    localStorage.setItem('ia_consultorio_historial', JSON.stringify(historialConsultas));
                    mostrarHistorial(historialConsultas, modal);
                });

                historialList.appendChild(itemDiv);
            });
        }

        // Función para obtener plantillas
        function obtenerPlantilla(tipo) {
            const plantillas = {
                ecommerce: `Crea una base de datos completa para un sistema de e-commerce que incluya:
- Tabla de usuarios con autenticación (email, password, roles)
- Tabla de productos con categorías, precios, stock
- Tabla de pedidos con estados (pendiente, procesando, enviado, entregado)
- Tabla de detalle de pedidos con cantidad y precio unitario
- Tabla de categorías de productos
- Tabla de métodos de pago
- Tabla de direcciones de envío
- Relaciones apropiadas entre todas las tablas con CASCADE`,

                blog: `Crea una base de datos para un sistema de blog/CMS que incluya:
- Tabla de usuarios con roles (admin, editor, autor, lector)
- Tabla de posts/artículos con título, contenido, fecha publicación
- Tabla de categorías de posts
- Tabla de etiquetas/tags
- Tabla de comentarios con moderación
- Tabla de medios/imágenes
- Relación muchos a muchos entre posts y tags usando tabla intermedia
- Todas las foreign keys con CASCADE`,

                crm: `Crea una base de datos para un CRM (Customer Relationship Management) que incluya:
- Tabla de clientes con información completa de contacto
- Tabla de empresas/organizaciones
- Tabla de oportunidades de venta con estados y valores
- Tabla de actividades (llamadas, reuniones, emails)
- Tabla de productos/servicios
- Tabla de cotizaciones
- Tabla de usuarios/vendedores
- Pipeline de ventas con etapas
- Todas las relaciones con CASCADE apropiado`,

                inventory: `Crea una base de datos para un sistema de inventario que incluya:
- Tabla de productos con códigos únicos, descripciones
- Tabla de categorías de productos
- Tabla de proveedores con información de contacto
- Tabla de almacenes/bodegas
- Tabla de ubicaciones dentro de almacenes
- Tabla de movimientos de inventario (entradas/salidas)
- Tabla de órdenes de compra
- Control de stock por almacén
- Relaciones con CASCADE donde corresponda`,

                school: `Crea una base de datos para un sistema escolar que incluya:
- Tabla de estudiantes con información personal
- Tabla de profesores con especialidades
- Tabla de cursos/materias
- Tabla de aulas/salones
- Tabla intermedia de inscripciones (estudiantes en cursos) con N:N
- Tabla de calificaciones
- Tabla de horarios de clases
- Tabla de períodos académicos/semestres
- Todas las FKs con CASCADE apropiado`,

                hospital: `Crea una base de datos para un sistema hospitalario que incluya:
- Tabla de pacientes con historial médico básico
- Tabla de médicos con especialidades
- Tabla de citas médicas
- Tabla de diagnósticos
- Tabla de tratamientos/medicamentos
- Tabla de habitaciones/camas
- Tabla de historiales clínicos
- Tabla de departamentos del hospital
- Relaciones complejas con CASCADE y RESTRICT según corresponda`,

                restaurant: `Crea una base de datos para un sistema de restaurante que incluya:
- Tabla de productos del menú con precios
- Tabla de categorías de menú (entradas, platos fuertes, postres, bebidas)
- Tabla de mesas
- Tabla de pedidos/órdenes
- Tabla de detalle de pedidos
- Tabla de empleados (meseros, chefs, cajeros)
- Tabla de métodos de pago
- Control de inventario de ingredientes
- Todas las relaciones con CASCADE`,

                library: `Crea una base de datos para un sistema de biblioteca que incluya:
- Tabla de libros con ISBN, título, autor, editorial
- Tabla de autores
- Tabla de categorías/géneros
- Tabla de usuarios/miembros
- Tabla de préstamos con fechas de préstamo y devolución
- Tabla de multas por retraso
- Tabla de reservas de libros
- Control de ejemplares disponibles por libro
- Relación N:N entre libros y autores
- FKs con CASCADE apropiado`
            };

            return plantillas[tipo] || '';
        }
    }
});
