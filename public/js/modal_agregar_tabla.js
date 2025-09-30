document.addEventListener('DOMContentLoaded', () => {
    // Encontrar el botón de Agregar Tabla por el texto del botón
    const btnAgregarTabla = Array.from(document.querySelectorAll('button')).find(btn =>
        btn.textContent.trim().includes('Agregar Tabla')
    );

    if (btnAgregarTabla) {
        btnAgregarTabla.addEventListener('click', () => {
            mostrarModalAgregarTabla();
        });
    } else {
        console.error('No se encontró el botón Agregar Tabla');
    }

    function mostrarModalAgregarTabla() {
        // Agregar CSS personalizado para el modal con soporte dual theme
        if (!document.getElementById('modal-tabla-styles')) {
            const modalStyles = document.createElement('style');
            modalStyles.id = 'modal-tabla-styles';
            modalStyles.textContent = `
                        /* Modal Container */
                        .modal-tabla-container {
                            background: rgba(0, 0, 0, 0.75);
                            backdrop-filter: blur(4px);
                        }

                        /* Modal Content */
                        .modal-tabla-content {
                            background-color: #27272a;
                            border: 1px solid #3f3f46;
                            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
                        }

                        body.light .modal-tabla-content {
                            background-color: #ffffff;
                            border: 1px solid #e2e8f0;
                            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.15);
                        }

                        /* Modal Header */
                        .modal-tabla-title {
                            color: #ffffff;
                            font-weight: 700;
                        }

                        body.light .modal-tabla-title {
                            color: #1e293b;
                        }

                        .modal-tabla-close {
                            color: #9ca3af;
                            transition: color 0.2s;
                        }

                        .modal-tabla-close:hover {
                            color: #ffffff;
                        }

                        body.light .modal-tabla-close {
                            color: #64748b;
                        }

                        body.light .modal-tabla-close:hover {
                            color: #1e293b;
                        }

                        /* Form Labels - Más específicos para Modal Tablas */
                        .modal-tabla-content .modal-tabla-label,
                        .modal-tabla-content label,
                        .modal-tabla-content h3,
                        .modal-tabla-content h4,
                        .modal-tabla-content h5,
                        .modal-tabla-content .text-white,
                        .modal-tabla-content span,
                        .modal-tabla-content p {
                            color: #ffffff !important;
                            font-weight: 500;
                        }

                        body.light .modal-tabla-content .modal-tabla-label,
                        body.light .modal-tabla-content label,
                        body.light .modal-tabla-content h3,
                        body.light .modal-tabla-content h4,
                        body.light .modal-tabla-content h5,
                        body.light .modal-tabla-content .text-white,
                        body.light .modal-tabla-content span,
                        body.light .modal-tabla-content p {
                            color: #1e293b !important;
                            font-weight: 600;
                        }

                        /* Input Fields - Específicos para Modal Tablas */
                        .modal-tabla-content .modal-tabla-input,
                        .modal-tabla-content input[type="text"],
                        .modal-tabla-content input[type="number"],
                        .modal-tabla-content select,
                        .modal-tabla-content textarea {
                            background-color: #3f3f46 !important;
                            border: 1px solid #52525b !important;
                            color: #ffffff !important;
                            transition: all 0.2s;
                            font-size: 14px;
                            font-weight: 400;
                        }

                        .modal-tabla-content .modal-tabla-input:focus,
                        .modal-tabla-content input[type="text"]:focus,
                        .modal-tabla-content input[type="number"]:focus,
                        .modal-tabla-content select:focus,
                        .modal-tabla-content textarea:focus {
                            border-color: #3b82f6 !important;
                            outline: none !important;
                            box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1) !important;
                            background-color: #3f3f46 !important;
                            color: #ffffff !important;
                        }

                        body.light .modal-tabla-content .modal-tabla-input,
                        body.light .modal-tabla-content input[type="text"],
                        body.light .modal-tabla-content input[type="number"],
                        body.light .modal-tabla-content select,
                        body.light .modal-tabla-content textarea {
                            background-color: #ffffff !important;
                            border: 1px solid #cbd5e1 !important;
                            color: #1e293b !important;
                            font-weight: 500;
                        }

                        body.light .modal-tabla-content .modal-tabla-input:focus,
                        body.light .modal-tabla-content input[type="text"]:focus,
                        body.light .modal-tabla-content input[type="number"]:focus,
                        body.light .modal-tabla-content select:focus,
                        body.light .modal-tabla-content textarea:focus {
                            border-color: #3b82f6 !important;
                            box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1) !important;
                            background-color: #ffffff !important;
                            color: #1e293b !important;
                        }

                        /* Select options en Modal Tablas */
                        .modal-tabla-content select option {
                            background-color: #3f3f46 !important;
                            color: #ffffff !important;
                            padding: 8px;
                            font-weight: 400;
                        }

                        body.light .modal-tabla-content select option {
                            background-color: #ffffff !important;
                            color: #1e293b !important;
                            font-weight: 500;
                        }

                        /* Attribute Rows */
                        .modal-atributo-row {
                            background-color: #3f3f46;
                            border: 1px solid #52525b;
                            transition: all 0.2s;
                        }

                        body.light .modal-atributo-row {
                            background-color: #f1f5f9;
                            border: 1px solid #cbd5e1;
                        }

                        /* Drag Handle */
                        .modal-drag-handle {
                            color: #9ca3af;
                            cursor: grab;
                            transition: color 0.2s;
                        }

                        .modal-drag-handle:hover {
                            color: #d1d5db;
                        }

                        .modal-drag-handle:active {
                            cursor: grabbing;
                        }

                        body.light .modal-drag-handle {
                            color: #64748b;
                        }

                        body.light .modal-drag-handle:hover {
                            color: #475569;
                        }

                        /* Select Fields */
                        .modal-tabla-select {
                            background-color: #3f3f46;
                            border: 1px solid #52525b;
                            color: #ffffff;
                        }

                        body.light .modal-tabla-select {
                            background-color: #f8fafc;
                            border: 1px solid #cbd5e1;
                            color: #1e293b;
                        }

                        /* Checkboxes and Labels */
                        .modal-pk-label {
                            color: #fbbf24;
                            font-weight: 500;
                        }

                        .modal-nullable-label {
                            color: #9ca3af;
                        }

                        body.light .modal-nullable-label {
                            color: #64748b;
                        }

                        /* Delete Button */
                        .modal-delete-btn {
                            color: #f87171;
                            transition: all 0.2s;
                            border-radius: 0.375rem;
                            padding: 0.5rem;
                        }

                        .modal-delete-btn:hover {
                            color: #dc2626;
                            background-color: rgba(248, 113, 113, 0.1);
                        }

                        /* Action Buttons */
                        .modal-btn-cancelar {
                            background-color: #52525b;
                            color: #ffffff;
                            transition: background-color 0.2s;
                        }

                        .modal-btn-cancelar:hover {
                            background-color: #3f3f46;
                        }

                        body.light .modal-btn-cancelar {
                            background-color: #64748b;
                            color: #ffffff;
                        }

                        body.light .modal-btn-cancelar:hover {
                            background-color: #475569;
                        }

                        .modal-btn-crear {
                            background-color: #059669;
                            color: #ffffff;
                            transition: background-color 0.2s;
                        }

                        .modal-btn-crear:hover {
                            background-color: #047857;
                        }

                        .modal-btn-agregar {
                            background-color: #059669;
                            color: #ffffff;
                            transition: background-color 0.2s;
                            font-size: 0.875rem;
                        }

                        .modal-btn-agregar:hover {
                            background-color: #047857;
                        }

                        /* Drop Indicator */
                        .modal-drop-indicator {
                            height: 4px;
                            background-color: #3b82f6;
                            border-radius: 9999px;
                            margin: 0.25rem 0.75rem;
                            opacity: 0;
                            transition: opacity 0.2s;
                            display: none;
                        }

                        .modal-drop-indicator.opacity-100 {
                            opacity: 1;
                        }
                    `;
            document.head.appendChild(modalStyles);
        }

        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 z-50 flex items-center justify-center modal-tabla-container';
        modal.innerHTML = `
                <div class="modal-tabla-content p-6 rounded-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto" onclick="event.stopPropagation()">
                    <div class="flex items-center justify-between mb-6">
                        <h3 class="text-xl modal-tabla-title">Agregar Nueva Tabla</h3>
                        <button id="cerrar-modal" class="modal-tabla-close">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                            </svg>
                        </button>
                    </div>

                    <!-- Nombre de la tabla -->
                    <div class="mb-6">
                        <label class="block mb-2 modal-tabla-label">Nombre de la Tabla</label>
                        <input type="text" id="nombre-tabla" placeholder="Ej: usuarios, productos, pedidos"
                               class="w-full p-3 rounded modal-tabla-input">
                    </div>

                    <!-- Atributos -->
                    <div class="mb-6">
                        <div class="flex items-center justify-between mb-4">
                            <label class="block modal-tabla-label">Atributos</label>
                            <button id="agregar-atributo" class="px-3 py-1 rounded modal-btn-agregar">
                                + Agregar Atributo
                            </button>
                        </div>

                        <div id="lista-atributos" class="space-y-3">
                            <!-- Atributo inicial -->
                            <div class="flex items-center gap-3 p-3 rounded cursor-move modal-atributo-row atributo-row" draggable="true">
                                <div class="flex items-center justify-center w-6 h-6 modal-drag-handle drag-handle">
                                    <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M9 3a1 1 0 0 1 1 1v16a1 1 0 1 1-2 0V4a1 1 0 0 1 1-1zm6 0a1 1 0 0 1 1 1v16a1 1 0 1 1-2 0V4a1 1 0 0 1 1-1z"/>
                                    </svg>
                                </div>

                                <input type="text" placeholder="Nombre atributo" class="flex-1 p-2 rounded modal-tabla-input nombre-atributo">

                                <select class="p-2 rounded modal-tabla-select tipo-dato">
                                    <option value="integer">Integer</option>
                                    <option value="string">String (VARCHAR 250)</option>
                                    <option value="text">Text</option>
                                    <option value="float">Float</option>
                                    <option value="date">Date</option>
                                    <option value="time">Time</option>
                                    <option value="datetime">DateTime</option>
                                    <option value="boolean">Boolean</option>
                                    <option value="decimal">Decimal</option>
                                </select>

                                <label class="flex items-center gap-1 text-sm">
                                    <input type="checkbox" class="is-pk accent-yellow-500">
                                    <span class="modal-pk-label">PK</span>
                                </label>

                                <label class="flex items-center gap-1 text-sm">
                                    <input type="checkbox" class="is-nullable accent-gray-500">
                                    <span class="modal-nullable-label">Nullable</span>
                                </label>

                                <button class="modal-delete-btn eliminar-atributo">
                                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- Botones de acción -->
                    <div class="flex justify-end gap-3">
                        <button id="cancelar-tabla" class="px-6 py-2 rounded modal-btn-cancelar">
                            Cancelar
                        </button>
                        <button id="crear-tabla" class="px-6 py-2 rounded modal-btn-crear">
                            Crear Tabla
                        </button>
                    </div>
                </div>
            `;

        document.body.appendChild(modal);

        // Event listeners del modal
        setupModalEventListeners(modal);

        // Focus en el nombre de la tabla
        document.getElementById('nombre-tabla').focus();
    }

    function setupModalEventListeners(modal) {
        // Cerrar modal
        modal.querySelector('#cerrar-modal').addEventListener('click', () => {
            modal.remove();
        });

        modal.querySelector('#cancelar-tabla').addEventListener('click', () => {
            modal.remove();
        });

        // Cerrar modal al hacer clic fuera del contenido
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        }); // Agregar nuevo atributo
        modal.querySelector('#agregar-atributo').addEventListener('click', () => {
            agregarNuevoAtributo();
        });

        // Crear tabla
        modal.querySelector('#crear-tabla').addEventListener('click', () => {
            crearTablaSQL(modal);
        });

        // Event listeners para eliminar atributos
        setupEliminarAtributos(modal);

        // Setup drag and drop
        setupDragAndDrop();
    }

    function agregarNuevoAtributo() {
        const listaAtributos = document.getElementById('lista-atributos');
        const nuevoAtributo = document.createElement('div');
        nuevoAtributo.className =
            'flex items-center gap-3 p-3 rounded cursor-move modal-atributo-row atributo-row';
        nuevoAtributo.draggable = true;
        nuevoAtributo.innerHTML = `
                <div class="flex items-center justify-center w-6 h-6 modal-drag-handle drag-handle">
                    <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M9 3a1 1 0 0 1 1 1v16a1 1 0 1 1-2 0V4a1 1 0 0 1 1-1zm6 0a1 1 0 0 1 1 1v16a1 1 0 1 1-2 0V4a1 1 0 0 1 1-1z"/>
                    </svg>
                </div>

                <input type="text" placeholder="Nombre atributo" class="flex-1 p-2 rounded modal-tabla-input nombre-atributo">

                <select class="p-2 rounded modal-tabla-select tipo-dato">
                    <option value="integer">Integer</option>
                    <option value="string">String (VARCHAR 250)</option>
                    <option value="text">Text</option>
                    <option value="float">Float</option>
                    <option value="date">Date</option>
                    <option value="time">Time</option>
                    <option value="datetime">DateTime</option>
                    <option value="boolean">Boolean</option>
                    <option value="decimal">Decimal</option>
                </select>

                <label class="flex items-center gap-1 text-sm">
                    <input type="checkbox" class="is-pk accent-yellow-500">
                    <span class="modal-pk-label">PK</span>
                </label>

                <label class="flex items-center gap-1 text-sm">
                    <input type="checkbox" class="is-nullable accent-gray-500">
                    <span class="modal-nullable-label">Nullable</span>
                </label>

                <button class="modal-delete-btn eliminar-atributo">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                    </svg>
                </button>
            `;

        listaAtributos.appendChild(nuevoAtributo);

        setupEliminarAtributos(document.querySelector('.fixed'));

        setupDragAndDrop();

        nuevoAtributo.querySelector('.nombre-atributo').focus();
    }

    function setupEliminarAtributos(modal) {
        const botonesEliminar = modal.querySelectorAll('.eliminar-atributo');
        botonesEliminar.forEach(boton => {
            boton.onclick = (e) => {
                const atributoRow = e.target.closest('.atributo-row');
                const listaAtributos = document.getElementById('lista-atributos');

                if (listaAtributos.children.length > 1) {
                    atributoRow.remove();
                } else {
                    alert('Debe haber al menos un atributo en la tabla');
                }
            };
        });
    }

    function setupDragAndDrop() {
        const listaAtributos = document.getElementById('lista-atributos');
        let draggedElement = null;
        let dropIndicator = null;

        function createDropIndicator() {
            const indicator = document.createElement('div');
            indicator.className = 'modal-drop-indicator';
            indicator.style.display = 'none';
            return indicator;
        }

        dropIndicator = createDropIndicator();
        listaAtributos.appendChild(dropIndicator);

        function setupRowEvents(row) {
            row.addEventListener('dragstart', (e) => {
                draggedElement = row;
                row.classList.add('opacity-50');
                e.dataTransfer.effectAllowed = 'move';
            });

            row.addEventListener('dragend', (e) => {
                row.classList.remove('opacity-50');
                dropIndicator.style.display = 'none';
                dropIndicator.classList.remove('opacity-100');
                draggedElement = null;
            });

            row.addEventListener('dragover', (e) => {
                e.preventDefault();
                if (draggedElement && draggedElement !== row) {
                    e.dataTransfer.dropEffect = 'move';

                    const rect = row.getBoundingClientRect();
                    const midY = rect.top + rect.height / 2;
                    const isAfter = e.clientY > midY;

                    dropIndicator.style.display = 'block';
                    dropIndicator.classList.add('opacity-100');

                    if (isAfter) {
                        row.parentNode.insertBefore(dropIndicator, row.nextSibling);
                    } else {
                        row.parentNode.insertBefore(dropIndicator, row);
                    }
                }
            });

            row.addEventListener('drop', (e) => {
                e.preventDefault();
                if (draggedElement && draggedElement !== row) {
                    const rect = row.getBoundingClientRect();
                    const midY = rect.top + rect.height / 2;
                    const isAfter = e.clientY > midY;

                    if (isAfter) {
                        row.parentNode.insertBefore(draggedElement, row.nextSibling);
                    } else {
                        row.parentNode.insertBefore(draggedElement, row);
                    }
                }
            });

            const inputs = row.querySelectorAll('input, select, button');
            inputs.forEach(input => {
                input.addEventListener('mousedown', (e) => {
                    e.stopPropagation();
                });
            });

            const dragHandle = row.querySelector('.drag-handle');
            if (dragHandle) {
                dragHandle.addEventListener('mousedown', (e) => {
                    row.draggable = true;
                });

                row.addEventListener('mouseleave', () => {
                    if (!draggedElement) {
                        row.draggable = false;
                    }
                });
            }
        }

        // Setup para todas las filas existentes
        const existingRows = listaAtributos.querySelectorAll('.atributo-row');
        existingRows.forEach(setupRowEvents);

        // Observer para nuevas filas
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === Node.ELEMENT_NODE && node.classList
                        .contains('atributo-row')) {
                        setupRowEvents(node);
                    }
                });
            });
        });

        observer.observe(listaAtributos, {
            childList: true
        });
    }

    function crearTablaSQL(modal) {
        const nombreTabla = document.getElementById('nombre-tabla').value.trim();

        if (!nombreTabla) {
            alert('Por favor, ingresa el nombre de la tabla');
            return;
        }

        const atributos = [];
        const primaryKeys = [];

        modal.querySelectorAll('.atributo-row').forEach(row => {
            const nombre = row.querySelector('.nombre-atributo').value.trim();
            const tipo = row.querySelector('.tipo-dato').value;
            const isPK = row.querySelector('.is-pk').checked;
            const isNullable = row.querySelector('.is-nullable').checked;

            if (!nombre) {
                alert('Por favor, completa todos los nombres de atributos');
                return;
            }

            let tipoSQL = '';
            switch (tipo) {
                case 'integer':
                    tipoSQL = 'int';
                    break;
                case 'string':
                    tipoSQL = 'varchar(250)';
                    break;
                case 'text':
                    tipoSQL = 'text';
                    break;
                case 'float':
                    tipoSQL = 'float';
                    break;
                case 'date':
                    tipoSQL = 'date';
                    break;
                case 'time':
                    tipoSQL = 'time';
                    break;
                case 'datetime':
                    tipoSQL = 'datetime';
                    break;
                case 'boolean':
                    tipoSQL = 'boolean';
                    break;
                case 'decimal':
                    tipoSQL = 'decimal(10,2)';
                    break;
            }

            let atributoSQL = `    ${nombre} ${tipoSQL}`;
            if (!isNullable) {
                atributoSQL += ' not null';
            }

            atributos.push(atributoSQL);

            if (isPK) {
                primaryKeys.push(nombre);
            }
        });

        if (atributos.length === 0) {
            return;
        }

        // Construir el SQL
        let sqlQuery = `CREATE TABLE ${nombreTabla} (\n`;
        sqlQuery += atributos.join(',\n');

        if (primaryKeys.length > 0) {
            sqlQuery += ',\n    PRIMARY KEY (' + primaryKeys.join(', ') + ')';
        }

        sqlQuery += '\n);\n\n';

        // Agregar al editor con salto de línea adicional si ya hay contenido
        const editor = document.getElementById('sql-editor');
        const currentValue = editor.value.trim();
        if (currentValue) {
            // Si ya hay contenido, agregar un salto de línea adicional
            editor.value = currentValue + '\n\n' + sqlQuery;
        } else {
            // Si no hay contenido, solo agregar el SQL
            editor.value = sqlQuery;
        }

        // Actualizar el diagrama
        if (typeof parseSQLtoDiagram === 'function') {
            parseSQLtoDiagram(editor.value);
        }

        // Cerrar modal
        modal.remove();

        // Focus en el editor
        editor.focus();
    }
});
