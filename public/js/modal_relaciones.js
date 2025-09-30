document.addEventListener('DOMContentLoaded', () => {
    // Encontrar el botón de Agregar Relación por el texto del botón
    const btnAgregarRelacion = Array.from(document.querySelectorAll('button')).find(btn =>
        btn.textContent.trim().includes('Agregar Relación')
    );

    if (btnAgregarRelacion) {
        btnAgregarRelacion.addEventListener('click', () => {
            mostrarModalAgregarRelacion();
        });
    } else {
        console.error('No se encontró el botón Agregar Relación');
    }

    function mostrarModalAgregarRelacion() {
        // Agregar CSS personalizado para el modal de relaciones con soporte dual theme
        if (!document.getElementById('modal-relacion-styles')) {
            const modalStyles = document.createElement('style');
            modalStyles.id = 'modal-relacion-styles';
            modalStyles.textContent = `
                        /* Modal Relaciones Container */
                        .modal-relacion-container {
                            background: rgba(0, 0, 0, 0.75);
                            backdrop-filter: blur(4px);
                        }

                        /* Modal Content */
                        .modal-relacion-content {
                            background-color: #27272a;
                            border: 1px solid #3f3f46;
                            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
                        }

                        body.light .modal-relacion-content {
                            background-color: #ffffff;
                            border: 1px solid #e2e8f0;
                            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.15);
                        }

                        /* Modal Header */
                        .modal-relacion-title {
                            color: #ffffff;
                            font-weight: 700;
                        }

                        body.light .modal-relacion-title {
                            color: #1e293b;
                        }

                        .modal-relacion-close {
                            color: #9ca3af;
                            transition: color 0.2s;
                        }

                        .modal-relacion-close:hover {
                            color: #ffffff;
                        }

                        body.light .modal-relacion-close {
                            color: #64748b;
                        }

                        body.light .modal-relacion-close:hover {
                            color: #1e293b;
                        }

                        /* Section Titles */
                        .modal-relacion-subtitle {
                            color: #ffffff;
                            font-weight: 600;
                        }

                        body.light .modal-relacion-subtitle {
                            color: #1e293b;
                        }

                        /* Relation Type Cards */
                        .modal-tipo-relacion {
                            background-color: #3f3f46;
                            border: 2px solid transparent;
                            transition: all 0.2s;
                            cursor: pointer;
                        }

                        .modal-tipo-relacion:hover {
                            background-color: #52525b;
                        }

                        .modal-tipo-relacion.selected {
                            border-color: #8b5cf6;
                            background-color: #52525b;
                        }

                        body.light .modal-tipo-relacion {
                            background-color: #f1f5f9;
                            border: 2px solid #e2e8f0;
                        }

                        body.light .modal-tipo-relacion:hover {
                            background-color: #e2e8f0;
                        }

                        body.light .modal-tipo-relacion.selected {
                            border-color: #8b5cf6;
                            background-color: #e2e8f0;
                        }

                        /* Relation Type Text */
                        .modal-relacion-card-title {
                            color: #ffffff;
                            font-weight: 600;
                        }

                        .modal-relacion-card-desc {
                            color: #d1d5db;
                        }

                        body.light .modal-relacion-card-title {
                            color: #1e293b;
                        }

                        body.light .modal-relacion-card-desc {
                            color: #64748b;
                        }

                        /* Form Labels - Más específicos para Modal Relaciones */
                        .modal-relacion-content .modal-relacion-label,
                        .modal-relacion-content label,
                        .modal-relacion-content h3,
                        .modal-relacion-content h4,
                        .modal-relacion-content h5,
                        .modal-relacion-content .text-white,
                        .modal-relacion-content span,
                        .modal-relacion-content p {
                            color: #ffffff !important;
                            font-weight: 500;
                        }

                        body.light .modal-relacion-content .modal-relacion-label,
                        body.light .modal-relacion-content label,
                        body.light .modal-relacion-content h3,
                        body.light .modal-relacion-content h4,
                        body.light .modal-relacion-content h5,
                        body.light .modal-relacion-content .text-white,
                        body.light .modal-relacion-content span,
                        body.light .modal-relacion-content p {
                            color: #1e293b !important;
                            font-weight: 600;
                        }

                        /* Form Inputs & Selects - Específicos para Modal Relaciones */
                        .modal-relacion-content .modal-relacion-input,
                        .modal-relacion-content input[type="text"],
                        .modal-relacion-content input[type="number"],
                        .modal-relacion-content select,
                        .modal-relacion-content textarea {
                            background-color: #3f3f46 !important;
                            border: 1px solid #52525b !important;
                            color: #ffffff !important;
                            transition: all 0.2s;
                            padding: 8px 12px;
                            border-radius: 6px;
                            font-size: 14px;
                            font-weight: 400;
                        }

                        .modal-relacion-content .modal-relacion-input:focus,
                        .modal-relacion-content input[type="text"]:focus,
                        .modal-relacion-content input[type="number"]:focus,
                        .modal-relacion-content select:focus,
                        .modal-relacion-content textarea:focus {
                            border-color: #8b5cf6 !important;
                            outline: none !important;
                            box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1) !important;
                            background-color: #3f3f46 !important;
                            color: #ffffff !important;
                        }

                        body.light .modal-relacion-content .modal-relacion-input,
                        body.light .modal-relacion-content input[type="text"],
                        body.light .modal-relacion-content input[type="number"],
                        body.light .modal-relacion-content select,
                        body.light .modal-relacion-content textarea {
                            background-color: #ffffff !important;
                            border: 1px solid #cbd5e1 !important;
                            color: #1e293b !important;
                            font-weight: 500;
                        }

                        body.light .modal-relacion-content .modal-relacion-input:focus,
                        body.light .modal-relacion-content input[type="text"]:focus,
                        body.light .modal-relacion-content input[type="number"]:focus,
                        body.light .modal-relacion-content select:focus,
                        body.light .modal-relacion-content textarea:focus {
                            border-color: #8b5cf6 !important;
                            box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1) !important;
                            background-color: #ffffff !important;
                            color: #1e293b !important;
                        }

                        /* Opciones de Select en Modal Relaciones */
                        .modal-relacion-content select option {
                            background-color: #3f3f46 !important;
                            color: #ffffff !important;
                            padding: 8px;
                            font-weight: 400;
                        }

                        body.light .modal-relacion-content select option {
                            background-color: #ffffff !important;
                            color: #1e293b !important;
                            font-weight: 500;
                        }

                        body.light select option {
                            background-color: #ffffff !important;
                            color: #1e293b !important;
                        }

                        /* Checkboxes y Radio buttons */
                        input[type="checkbox"],
                        input[type="radio"] {
                            accent-color: #8b5cf6;
                        }

                        /* Helper Text */
                        .modal-relacion-helper {
                            color: #9ca3af;
                            font-size: 0.875rem;
                        }

                        body.light .modal-relacion-helper {
                            color: #64748b;
                        }

                        /* Info Boxes */
                        .modal-relacion-info {
                            background-color: #3f3f46;
                            border-radius: 0.5rem;
                            padding: 1rem;
                        }

                        body.light .modal-relacion-info {
                            background-color: #f1f5f9;
                            border: 1px solid #cbd5e1;
                        }

                        .modal-relacion-info-title {
                            color: #ffffff;
                            font-weight: 500;
                        }

                        body.light .modal-relacion-info-title {
                            color: #1e293b;
                        }

                        .modal-relacion-info-text {
                            color: #d1d5db;
                        }

                        body.light .modal-relacion-info-text {
                            color: #64748b;
                        }

                        /* Action Buttons */
                        .modal-btn-cancelar-relacion {
                            background-color: #52525b;
                            color: #ffffff;
                            transition: background-color 0.2s;
                        }

                        .modal-btn-cancelar-relacion:hover {
                            background-color: #3f3f46;
                        }

                        body.light .modal-btn-cancelar-relacion {
                            background-color: #64748b;
                            color: #ffffff;
                        }

                        body.light .modal-btn-cancelar-relacion:hover {
                            background-color: #475569;
                        }

                        .modal-btn-volver {
                            background-color: #3b82f6;
                            color: #ffffff;
                            transition: background-color 0.2s;
                        }

                        .modal-btn-volver:hover {
                            background-color: #2563eb;
                        }

                        .modal-btn-crear-relacion {
                            background-color: #8b5cf6;
                            color: #ffffff;
                            transition: background-color 0.2s;
                        }

                        .modal-btn-crear-relacion:hover {
                            background-color: #7c3aed;
                        }
                    `;
            document.head.appendChild(modalStyles);
        }

        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 z-50 flex items-center justify-end pr-8 modal-relacion-container';
        modal.innerHTML = `
                <div class="modal-relacion-content p-6 rounded-lg max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto" onclick="event.stopPropagation()">
                    <div class="flex items-center justify-between mb-6">
                        <h3 class="text-xl modal-relacion-title">Agregar Nueva Relación</h3>
                        <button id="cerrar-modal-relacion" class="modal-relacion-close">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                            </svg>
                        </button>
                    </div>

                    <!-- Paso 1: Selección de Tipo de Relación -->
                    <div id="paso-seleccion-tipo">
                        <h4 class="mb-4 text-lg modal-relacion-subtitle">1. Selecciona el Tipo de Relación</h4>
                        <div class="grid grid-cols-1 gap-4 mb-6 md:grid-cols-2">

                            <!-- Relación Simple (Foreign Key) -->
                            <div class="p-4 rounded-lg modal-tipo-relacion tipo-relacion" data-tipo="simple">
                                <div class="flex items-center gap-3 mb-2">
                                    <div class="flex items-center justify-center w-8 h-8 bg-yellow-500 rounded">
                                        <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/>
                                        </svg>
                                    </div>
                                    <h5 class="modal-relacion-card-title">Relación Simple (Foreign Key)</h5>
                                </div>
                                <p class="mb-3 text-sm modal-relacion-card-desc">Conecta dos tablas mediante una clave foránea. Permite configurar cardinalidades personalizadas.</p>
                                <div class="flex items-center gap-2 text-xs">
                                    <span class="px-2 py-1 text-white bg-yellow-600 rounded">1:N</span>
                                    <span class="px-2 py-1 text-white bg-yellow-600 rounded">1:1</span>
                                    <span class="px-2 py-1 text-white bg-yellow-600 rounded">0:N</span>
                                </div>
                            </div>

                            <!-- Herencia -->
                            <div class="p-4 rounded-lg modal-tipo-relacion tipo-relacion" data-tipo="herencia">
                                <div class="flex items-center gap-3 mb-2">
                                    <div class="flex items-center justify-center w-8 h-8 bg-white rounded">
                                        <svg class="w-5 h-5 text-black" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M12 2l8 7h-6v11h-4V9H4l8-7z"/>
                                        </svg>
                                    </div>
                                    <h5 class="modal-relacion-card-title">Herencia (IS-A)</h5>
                                </div>
                                <p class="mb-3 text-sm modal-relacion-card-desc">La tabla hija hereda la clave primaria de la tabla padre. Relación jerárquica.</p>
                                <div class="flex items-center gap-2 text-xs">
                                    <span class="px-2 py-1 text-black bg-white rounded">Especialización</span>
                                </div>
                            </div>

                            <!-- Composición -->
                            <div class="p-4 rounded-lg modal-tipo-relacion tipo-relacion" data-tipo="composicion">
                                <div class="flex items-center gap-3 mb-2">
                                    <div class="flex items-center justify-center w-8 h-8 bg-green-500 rounded">
                                        <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M12 2l5 5-5 5-5-5 5-5zm0 14l5 5-5 5-5-5 5-5z"/>
                                        </svg>
                                    </div>
                                    <h5 class="modal-relacion-card-title">Composición (PART-OF)</h5>
                                </div>
                                <p class="mb-3 text-sm modal-relacion-card-desc">Dependencia fuerte. La parte no puede existir sin el todo. FK obligatoria y parte de PK.</p>
                                <div class="flex items-center gap-2 text-xs">
                                    <span class="px-2 py-1 text-white bg-green-600 rounded">NOT NULL + PK</span>
                                </div>
                            </div>

                            <!-- Agregación -->
                            <div class="p-4 rounded-lg modal-tipo-relacion tipo-relacion" data-tipo="agregacion">
                                <div class="flex items-center gap-3 mb-2">
                                    <div class="flex items-center justify-center w-8 h-8 bg-green-400 border-2 border-green-500 rounded">
                                        <svg class="w-5 h-5 text-green-900" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M12 2l5 5-5 5-5-5 5-5zm0 14l5 5-5 5-5-5 5-5z"/>
                                        </svg>
                                    </div>
                                    <h5 class="modal-relacion-card-title">Agregación (HAS-A)</h5>
                                </div>
                                <p class="mb-3 text-sm modal-relacion-card-desc">Dependencia débil. La parte puede existir independientemente. FK puede ser nula y parte de PK.</p>
                                <div class="flex items-center gap-2 text-xs">
                                    <span class="px-2 py-1 text-green-900 bg-green-400 rounded">NULLABLE + PK</span>
                                </div>
                            </div>

                        </div>
                    </div>

                    <!-- Paso 2: Configuración específica (inicialmente oculto) -->
                    <div id="paso-configuracion" style="display: none;">
                        <div id="config-content">
                            <!-- El contenido se generará dinámicamente -->
                        </div>
                    </div>

                    <!-- Botones de acción -->
                    <div class="flex justify-end gap-3">
                        <button id="cancelar-relacion" class="px-6 py-2 rounded modal-btn-cancelar-relacion">
                            Cancelar
                        </button>
                        <button id="volver-tipos" class="px-6 py-2 rounded modal-btn-volver" style="display: none;">
                            ← Volver a Tipos
                        </button>
                        <button id="crear-relacion" class="px-6 py-2 rounded modal-btn-crear-relacion" style="display: none;">
                            Crear Relación
                        </button>
                    </div>
                </div>
            `;

        document.body.appendChild(modal);
        setupModalRelacionEventListeners(modal);
    }

    function setupModalRelacionEventListeners(modal) {
        // Cerrar modal
        modal.querySelector('#cerrar-modal-relacion').addEventListener('click', () => {
            modal.remove();
        });

        modal.querySelector('#cancelar-relacion').addEventListener('click', () => {
            modal.remove();
        });

        // Cerrar modal al hacer clic fuera del contenido
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        }); // Selección de tipo de relación
        modal.querySelectorAll('.tipo-relacion').forEach(elemento => {
            elemento.addEventListener('click', () => {
                // Remover selección anterior
                modal.querySelectorAll('.tipo-relacion').forEach(el => {
                    el.classList.remove('selected');
                });

                // Marcar como seleccionado
                elemento.classList.add('selected');

                // Mostrar configuración específica
                const tipo = elemento.dataset.tipo;
                mostrarConfiguracionTipo(tipo, modal);
            });
        });

        // Volver a tipos
        modal.querySelector('#volver-tipos').addEventListener('click', () => {
            modal.querySelector('#paso-seleccion-tipo').style.display = 'block';
            modal.querySelector('#paso-configuracion').style.display = 'none';
            modal.querySelector('#volver-tipos').style.display = 'none';
            modal.querySelector('#crear-relacion').style.display = 'none';
        });

        // Crear relación
        modal.querySelector('#crear-relacion').addEventListener('click', () => {
            crearRelacionSQL(modal);
        });
    }

    function mostrarConfiguracionTipo(tipo, modal) {
        const configContent = modal.querySelector('#config-content');
        const pasoSeleccion = modal.querySelector('#paso-seleccion-tipo');
        const pasoConfiguracion = modal.querySelector('#paso-configuracion');

        // Obtener tablas existentes del diagrama
        const tablasExistentes = obtenerTablasExistentes();

        let configHTML = '';

        switch (tipo) {
            case 'simple':
                configHTML = generarConfigSimple(tablasExistentes);
                break;
            case 'herencia':
                configHTML = generarConfigHerencia(tablasExistentes);
                break;
            case 'composicion':
                configHTML = generarConfigComposicion(tablasExistentes);
                break;
            case 'agregacion':
                configHTML = generarConfigAgregacion(tablasExistentes);
                break;
        }

        configContent.innerHTML = configHTML;

        // Mostrar configuración y botones
        pasoSeleccion.style.display = 'none';
        pasoConfiguracion.style.display = 'block';
        modal.querySelector('#volver-tipos').style.display = 'inline-block';
        modal.querySelector('#crear-relacion').style.display = 'inline-block';

        // Configurar event listeners específicos para cada tipo
        configurarEventListenersEspecificos(tipo, modal);
    }

    function configurarEventListenersEspecificos(tipo, modal) {
        switch (tipo) {
            case 'simple':
                // Event listeners para relación simple
                const tablaOrigenSelect = modal.querySelector('#tabla-origen');
                const tablaDestinoSelect = modal.querySelector('#tabla-destino');
                const campoOrigenSelect = modal.querySelector('#campo-origen');
                const cardinalidadOrigenSelect = modal.querySelector('#cardinalidad-origen');
                const cardinalidadDestinoSelect = modal.querySelector('#cardinalidad-destino');
                const nombreFkInput = modal.querySelector('#nombre-fk');
                const configSimple = modal.querySelector('#config-relacion-simple');
                const configIntermedia = modal.querySelector('#config-tabla-intermedia');

                // Cargar campos de tabla origen
                if (tablaOrigenSelect) {
                    tablaOrigenSelect.addEventListener('change', () => {
                        cargarCamposTabla(tablaOrigenSelect.value, campoOrigenSelect);
                        actualizarNombreFK();
                    });
                }

                // Auto-generar nombre de FK cuando se seleccione campo origen
                if (campoOrigenSelect) {
                    campoOrigenSelect.addEventListener('change', () => {
                        actualizarNombreFK();
                    });
                }

                // Función para auto-generar nombre de FK
                function actualizarNombreFK() {
                    if (tablaOrigenSelect && campoOrigenSelect && nombreFkInput) {
                        const tabla = tablaOrigenSelect.value;
                        const campo = campoOrigenSelect.value;
                        if (tabla && campo) {
                            nombreFkInput.value = `${tabla}_${campo}`;
                        }
                    }
                }

                // Detectar N:N y mostrar/ocultar configuración de tabla intermedia
                function manejarCardinalidades() {
                    if (cardinalidadOrigenSelect && cardinalidadDestinoSelect && configSimple &&
                        configIntermedia) {
                        const cardOrigen = cardinalidadOrigenSelect.value;
                        const cardDestino = cardinalidadDestinoSelect.value;

                        if (cardOrigen === 'N' && cardDestino === 'N') {
                            // Relación N:N - mostrar configuración de tabla intermedia
                            configSimple.style.display = 'none';
                            configIntermedia.style.display = 'block';

                            // Auto-generar nombre de tabla intermedia
                            const nombreTablaIntermedia = modal.querySelector('#nombre-tabla-intermedia');
                            if (nombreTablaIntermedia && tablaOrigenSelect.value && tablaDestinoSelect
                                .value) {
                                nombreTablaIntermedia.value =
                                    `${tablaOrigenSelect.value}_${tablaDestinoSelect.value}`;
                            }
                        } else {
                            // Relación simple - mostrar configuración normal
                            configSimple.style.display = 'block';
                            configIntermedia.style.display = 'none';
                        }
                    }
                }

                if (cardinalidadOrigenSelect) {
                    cardinalidadOrigenSelect.addEventListener('change', manejarCardinalidades);
                }
                if (cardinalidadDestinoSelect) {
                    cardinalidadDestinoSelect.addEventListener('change', manejarCardinalidades);
                }

                // Event listener para agregar atributos a tabla intermedia
                const btnAgregarAtributo = modal.querySelector('#agregar-atributo-intermedia');
                if (btnAgregarAtributo) {
                    btnAgregarAtributo.addEventListener('click', () => {
                        agregarAtributoIntermedia();
                    });
                }

                break;

            case 'herencia':
                // Event listeners para herencia
                const tablaPadreSelect = modal.querySelector('#tabla-padre');
                const campoPadreSelect = modal.querySelector('#campo-padre');
                const campoHeredadoInput = modal.querySelector('#campo-heredado');
                const tablaHijaExistente = modal.querySelector('#tabla-hija-existente');
                const tablaHijaNueva = modal.querySelector('#tabla-hija-nueva');
                const seccionNuevaTabla = modal.querySelector('#seccion-nueva-tabla');
                const agregarAtributoBtn = modal.querySelector('#agregar-atributo-herencia');

                if (tablaPadreSelect) {
                    tablaPadreSelect.addEventListener('change', () => {
                        cargarCamposTabla(tablaPadreSelect.value, campoPadreSelect);
                    });
                }

                if (campoPadreSelect) {
                    campoPadreSelect.addEventListener('change', () => {
                        // Auto-completar el campo heredado con el mismo nombre
                        if (campoHeredadoInput) {
                            campoHeredadoInput.value = campoPadreSelect.value;
                        }
                    });
                }

                // Manejar selección entre tabla existente vs nueva
                if (tablaHijaExistente && tablaHijaNueva && seccionNuevaTabla) {
                    tablaHijaExistente.addEventListener('change', () => {
                        if (tablaHijaExistente.value) {
                            tablaHijaNueva.value = '';
                            seccionNuevaTabla.style.display = 'none';
                        }
                    });

                    tablaHijaNueva.addEventListener('input', () => {
                        if (tablaHijaNueva.value.trim()) {
                            tablaHijaExistente.value = '';
                            seccionNuevaTabla.style.display = 'block';
                        } else {
                            seccionNuevaTabla.style.display = 'none';
                        }
                    });
                }

                // Agregar atributos para nueva tabla
                if (agregarAtributoBtn) {
                    agregarAtributoBtn.addEventListener('click', () => {
                        agregarAtributoHerencia();
                    });
                }
                break;

            case 'composicion':
                // Event listeners para composición
                const tablaTodoSelect = modal.querySelector('#tabla-todo');
                const campoTodoSelect = modal.querySelector('#campo-todo');
                const tablaParteExistente = modal.querySelector('#tabla-parte-existente');
                const tablaParteNueva = modal.querySelector('#tabla-parte-nueva');
                const seccionNuevaTablaComposicion = modal.querySelector(
                    '#seccion-nueva-tabla-composicion');
                const agregarAtributoComposicionBtn = modal.querySelector('#agregar-atributo-composicion');
                const fkComposicionInput = modal.querySelector('#fk-composicion');

                if (tablaTodoSelect) {
                    tablaTodoSelect.addEventListener('change', () => {
                        cargarCamposTabla(tablaTodoSelect.value, campoTodoSelect);
                        // Auto-completar FK name con sintaxis nombreTabla_atributoPK
                        actualizarNombreFKComposicion();
                    });
                }

                // Auto-actualizar FK cuando cambie el campo todo
                if (campoTodoSelect) {
                    campoTodoSelect.addEventListener('change', () => {
                        actualizarNombreFKComposicion();
                    });
                }

                // Función para auto-generar nombre de FK con sintaxis correcta
                function actualizarNombreFKComposicion() {
                    if (tablaTodoSelect && campoTodoSelect && fkComposicionInput) {
                        const tabla = tablaTodoSelect.value;
                        const campo = campoTodoSelect.value;
                        if (tabla && campo) {
                            fkComposicionInput.value = `${tabla}_${campo}`;
                        }
                    }
                }

                // Manejar selección entre tabla existente vs nueva
                if (tablaParteExistente && tablaParteNueva && seccionNuevaTablaComposicion) {
                    tablaParteExistente.addEventListener('change', () => {
                        if (tablaParteExistente.value) {
                            tablaParteNueva.value = '';
                            seccionNuevaTablaComposicion.style.display = 'none';
                        }
                    });

                    tablaParteNueva.addEventListener('input', () => {
                        if (tablaParteNueva.value.trim()) {
                            tablaParteExistente.value = '';
                            seccionNuevaTablaComposicion.style.display = 'block';
                            // Auto-completar PK propio
                            const pkPropio = modal.querySelector('#pk-propio-composicion');
                            if (pkPropio && !pkPropio.value) {
                                pkPropio.value = 'ID';
                            }
                        } else {
                            seccionNuevaTablaComposicion.style.display = 'none';
                        }
                    });
                }

                // Agregar atributos para nueva tabla
                if (agregarAtributoComposicionBtn) {
                    agregarAtributoComposicionBtn.addEventListener('click', () => {
                        agregarAtributoComposicion();
                    });
                }
                break;

            case 'agregacion':
                // Event listeners para agregación
                const tablaAgregadorSelect = modal.querySelector('#tabla-agregador');
                const campoAgregadorSelect = modal.querySelector('#campo-agregador');
                const tablaComponenteExistente = modal.querySelector('#tabla-componente-existente');
                const tablaComponenteNueva = modal.querySelector('#tabla-componente-nueva');
                const seccionNuevaTablaAgregacion = modal.querySelector('#seccion-nueva-tabla-agregacion');
                const agregarAtributoAgregacionBtn = modal.querySelector('#agregar-atributo-agregacion');
                const fkAgregacionInput = modal.querySelector('#fk-agregacion');

                if (tablaAgregadorSelect) {
                    tablaAgregadorSelect.addEventListener('change', () => {
                        cargarCamposTabla(tablaAgregadorSelect.value, campoAgregadorSelect);
                        // Auto-completar FK name con sintaxis nombreTabla_atributoPK
                        actualizarNombreFKAgregacion();
                    });
                }

                // Auto-actualizar FK cuando cambie el campo agregador
                if (campoAgregadorSelect) {
                    campoAgregadorSelect.addEventListener('change', () => {
                        actualizarNombreFKAgregacion();
                    });
                }

                // Función para auto-generar nombre de FK con sintaxis correcta
                function actualizarNombreFKAgregacion() {
                    if (tablaAgregadorSelect && campoAgregadorSelect && fkAgregacionInput) {
                        const tabla = tablaAgregadorSelect.value;
                        const campo = campoAgregadorSelect.value;
                        if (tabla && campo) {
                            fkAgregacionInput.value = `${tabla}_${campo}`;
                        }
                    }
                }

                // Manejar selección entre tabla existente vs nueva
                if (tablaComponenteExistente && tablaComponenteNueva && seccionNuevaTablaAgregacion) {
                    tablaComponenteExistente.addEventListener('change', () => {
                        if (tablaComponenteExistente.value) {
                            tablaComponenteNueva.value = '';
                            seccionNuevaTablaAgregacion.style.display = 'none';
                        }
                    });

                    tablaComponenteNueva.addEventListener('input', () => {
                        if (tablaComponenteNueva.value.trim()) {
                            tablaComponenteExistente.value = '';
                            seccionNuevaTablaAgregacion.style.display = 'block';
                            // Auto-completar PK propio
                            const pkPropio = modal.querySelector('#pk-propio-agregacion');
                            if (pkPropio && !pkPropio.value) {
                                pkPropio.value = 'ID';
                            }
                        } else {
                            seccionNuevaTablaAgregacion.style.display = 'none';
                        }
                    });
                }

                // Agregar atributos para nueva tabla
                if (agregarAtributoAgregacionBtn) {
                    agregarAtributoAgregacionBtn.addEventListener('click', () => {
                        agregarAtributoAgregacion();
                    });
                }
                break;
        }
    }

    function cargarCamposTabla(nombreTabla, selectCampos) {
        if (!nombreTabla || !selectCampos) return;

        // Limpiar opciones existentes
        selectCampos.innerHTML = '<option value="">Selecciona campo</option>';

        // Obtener campos de la tabla del SQL
        const editor = document.getElementById('sql-editor');
        const sqlText = editor.value;

        // Buscar la definición de la tabla
        const regexTable = new RegExp(`CREATE\\s+TABLE\\s+${nombreTabla}\\s*\\(([^;]*)\\)`, 'gi');
        const match = regexTable.exec(sqlText);

        if (match) {
            const body = match[1].trim();
            const lines = body.split(/\r?\n/).map(line => line.trim()).filter(line => {
                return line &&
                    !line.startsWith('--') &&
                    !line.match(/^\s*PRIMARY\s+KEY/i) &&
                    !line.match(/^\s*FOREIGN\s+KEY/i) &&
                    !line.match(/^\s*ON\s+(DELETE|UPDATE)/i);
            });

            lines.forEach(line => {
                line = line.replace(/,$/, '');
                const parts = line.split(/\s+/);
                const nombreCampo = parts[0];

                if (nombreCampo && !nombreCampo.match(/^(PRIMARY|FOREIGN|CONSTRAINT)$/i)) {
                    const option = document.createElement('option');
                    option.value = nombreCampo;
                    option.textContent = nombreCampo;
                    selectCampos.appendChild(option);
                }
            });
        }
    }

    function agregarAtributoIntermedia() {
        const listaAtributos = document.getElementById('lista-atributos-intermedia');
        const nuevoAtributo = document.createElement('div');
        nuevoAtributo.className = 'flex items-center gap-3 p-3 rounded bg-zinc-600';
        nuevoAtributo.innerHTML = `
                <input type="text" placeholder="Nombre atributo" class="flex-1 p-2 text-white border rounded nombre-atributo-intermedia bg-zinc-700 border-zinc-500 focus:border-purple-500 focus:outline-none">

                <select class="p-2 text-white border rounded tipo-dato-intermedia bg-zinc-700 border-zinc-500 focus:border-purple-500 focus:outline-none">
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

                <label class="flex items-center gap-1 text-sm text-white">
                    <input type="checkbox" class="is-nullable-intermedia accent-gray-500">
                    <span class="text-gray-400">Nullable</span>
                </label>

                <button class="p-2 text-red-400 rounded eliminar-atributo-intermedia hover:text-red-600 hover:bg-red-100 hover:bg-opacity-10">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                    </svg>
                </button>
            `;

        listaAtributos.appendChild(nuevoAtributo);

        // Event listener para eliminar
        nuevoAtributo.querySelector('.eliminar-atributo-intermedia').addEventListener('click', () => {
            nuevoAtributo.remove();
        });

        // Focus en el nuevo input
        nuevoAtributo.querySelector('.nombre-atributo-intermedia').focus();
    }

    function agregarAtributoHerencia() {
        const listaAtributos = document.getElementById('lista-atributos-herencia');
        const nuevoAtributo = document.createElement('div');
        nuevoAtributo.className = 'flex items-center gap-3 p-3 rounded bg-zinc-600';
        nuevoAtributo.innerHTML = `
                <input type="text" placeholder="Nombre atributo (ej: especialidad)" class="flex-1 p-2 text-white border rounded nombre-atributo-herencia bg-zinc-700 border-zinc-500 focus:border-blue-500 focus:outline-none">

                <select class="p-2 text-white border rounded tipo-dato-herencia bg-zinc-700 border-zinc-500 focus:border-blue-500 focus:outline-none">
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

                <label class="flex items-center gap-1 text-sm text-white">
                    <input type="checkbox" class="is-nullable-herencia accent-gray-500">
                    <span class="text-gray-400">Nullable</span>
                </label>

                <button class="p-2 text-red-400 rounded eliminar-atributo-herencia hover:text-red-600 hover:bg-red-100 hover:bg-opacity-10">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                    </svg>
                </button>
            `;

        listaAtributos.appendChild(nuevoAtributo);

        // Event listener para eliminar
        nuevoAtributo.querySelector('.eliminar-atributo-herencia').addEventListener('click', () => {
            nuevoAtributo.remove();
        });

        // Focus en el nuevo input
        nuevoAtributo.querySelector('.nombre-atributo-herencia').focus();
    }

    function agregarAtributoComposicion() {
        const listaAtributos = document.getElementById('lista-atributos-composicion');
        const nuevoAtributo = document.createElement('div');
        nuevoAtributo.className = 'flex items-center gap-3 p-3 rounded bg-zinc-600';
        nuevoAtributo.innerHTML = `
                    <input type="text" placeholder="Nombre atributo (ej: nombre, descripcion)" class="flex-1 p-2 text-white border rounded nombre-atributo-composicion bg-zinc-700 border-zinc-500 focus:border-green-500 focus:outline-none">

                    <select class="p-2 text-white border rounded tipo-dato-composicion bg-zinc-700 border-zinc-500 focus:border-green-500 focus:outline-none">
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

                    <label class="flex items-center gap-1 text-sm text-white">
                        <input type="checkbox" class="is-nullable-composicion accent-gray-500">
                        <span class="text-gray-400">Nullable</span>
                    </label>

                    <button class="p-2 text-red-400 rounded eliminar-atributo-composicion hover:text-red-600 hover:bg-red-100 hover:bg-opacity-10">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                        </svg>
                    </button>
                `;

        listaAtributos.appendChild(nuevoAtributo);

        // Event listener para eliminar
        nuevoAtributo.querySelector('.eliminar-atributo-composicion').addEventListener('click', () => {
            nuevoAtributo.remove();
        });

        // Focus en el nuevo input
        nuevoAtributo.querySelector('.nombre-atributo-composicion').focus();
    }

    function obtenerTablasExistentes() {
        const editor = document.getElementById('sql-editor');
        const sqlText = editor.value;
        const tablas = [];
        const regexTable = /CREATE\s+TABLE\s+([a-zA-Z_][\w]*)\s*\(/gi;
        let match;

        while ((match = regexTable.exec(sqlText)) !== null) {
            tablas.push(match[1].trim());
        }

        return tablas;
    }

    function generarConfigSimple(tablas) {
        const opcionesTablas = tablas.map(tabla => `<option value="${tabla}">${tabla}</option>`).join('');

        return `
                <h4 class="mb-4 text-lg font-semibold text-white">2. Configurar Relación Simple (Foreign Key)</h4>

                <div id="config-relacion-simple">
                    <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <!-- Tabla Origen (Envía PK) -->
                        <div class="space-y-4">
                            <div>
                                <label class="block mb-2 font-medium text-white">Tabla Origen (Envía PK)</label>
                                <select id="tabla-origen" class="w-full p-3 text-white border rounded bg-zinc-700 border-zinc-600 focus:border-purple-500 focus:outline-none">
                                    <option value="">Selecciona tabla origen</option>
                                    ${opcionesTablas}
                                </select>
                                <p class="mt-1 text-sm text-gray-400">Esta tabla envía su clave primaria</p>
                            </div>

                            <div>
                                <label class="block mb-2 font-medium text-white">Cardinalidad Origen</label>
                                <select id="cardinalidad-origen" class="w-full p-3 text-white border rounded bg-zinc-700 border-zinc-600 focus:border-purple-500 focus:outline-none">
                                    <option value="1" selected>1 (Uno)</option>
                                    <option value="0..1">0..1 (Cero o Uno)</option>
                                    <option value="N">N (Muchos)</option>
                                </select>
                            </div>

                            <div>
                                <label class="block mb-2 font-medium text-white">Campo PK del Origen</label>
                                <select id="campo-origen" class="w-full p-3 text-white border rounded bg-zinc-700 border-zinc-600 focus:border-purple-500 focus:outline-none">
                                    <option value="">Selecciona campo PK</option>
                                </select>
                            </div>
                        </div>

                        <!-- Tabla Destino (Recibe FK) -->
                        <div class="space-y-4">
                            <div>
                                <label class="block mb-2 font-medium text-white">Tabla Destino (Recibe FK)</label>
                                <select id="tabla-destino" class="w-full p-3 text-white border rounded bg-zinc-700 border-zinc-600 focus:border-purple-500 focus:outline-none">
                                    <option value="">Selecciona tabla destino</option>
                                    ${opcionesTablas}
                                </select>
                                <p class="mt-1 text-sm text-gray-400">Esta tabla recibirá la clave foránea</p>
                            </div>

                            <div>
                                <label class="block mb-2 font-medium text-white">Cardinalidad Destino</label>
                                <select id="cardinalidad-destino" class="w-full p-3 text-white border rounded bg-zinc-700 border-zinc-600 focus:border-purple-500 focus:outline-none">
                                    <option value="1">1 (Uno)</option>
                                    <option value="0..1">0..1 (Cero o Uno)</option>
                                    <option value="N" selected>N (Muchos)</option>
                                </select>
                            </div>

                            <div>
                                <label class="block mb-2 font-medium text-white">Nombre de la Clave Foránea</label>
                                <input type="text" id="nombre-fk" placeholder="Se auto-genera o personalízalo" class="w-full p-3 text-white border rounded bg-zinc-700 border-zinc-600 focus:border-purple-500 focus:outline-none">
                                <p class="mt-1 text-sm text-gray-400">Este campo se agregará a la tabla destino</p>
                            </div>
                        </div>
                    </div>

                    <!-- Información sobre nullable -->
                    <div class="p-4 mt-6 rounded-lg bg-zinc-700">
                        <div class="flex items-center gap-3 mb-2">
                            <svg class="w-5 h-5 text-purple-400" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                            </svg>
                            <span class="font-medium text-white">Configuración Automática:</span>
                        </div>
                        <ul class="ml-8 space-y-1 text-sm text-gray-300">
                            <li>• <strong>Cardinalidad 0..1:</strong> FK será NULLABLE automáticamente</li>
                            <li>• <strong>Cardinalidad 1:</strong> FK será NOT NULL automáticamente</li>
                            <li>• <strong>N:N:</strong> Se creará tabla intermedia automáticamente</li>
                        </ul>
                    </div>
                </div>

                <!-- Configuración de tabla intermedia (para N:N) -->
                <div id="config-tabla-intermedia" style="display: none;">
                    <h5 class="mb-4 text-lg font-semibold text-white">Configuración de Tabla Intermedia (Many-to-Many)</h5>

                    <div class="space-y-4">
                        <div>
                            <label class="block mb-2 font-medium text-white">Nombre de la Tabla Intermedia</label>
                            <input type="text" id="nombre-tabla-intermedia" placeholder="Ej: usuario_producto, categoria_producto" class="w-full p-3 text-white border rounded bg-zinc-700 border-zinc-600 focus:border-purple-500 focus:outline-none">
                        </div>

                        <!-- Atributos adicionales -->
                        <div class="mb-4">
                            <div class="flex items-center justify-between mb-3">
                                <label class="block font-medium text-white">Atributos Adicionales (Opcionales)</label>
                                <button id="agregar-atributo-intermedia" class="px-3 py-1 text-sm text-white bg-purple-600 rounded hover:bg-purple-700">
                                    + Agregar Atributo
                                </button>
                            </div>

                            <div id="lista-atributos-intermedia" class="space-y-2">
                                <!-- Los atributos se agregarán dinámicamente -->
                            </div>
                        </div>
                    </div>
                </div>
            `;
    }

    function generarConfigHerencia(tablas) {
        const opcionesTablas = tablas.map(tabla => `<option value="${tabla}">${tabla}</option>`).join('');

        return `
                <h4 class="mb-4 text-lg font-semibold text-white">2. Configurar Herencia (IS-A)</h4>

                <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div class="space-y-4">
                        <div>
                            <label class="block mb-2 font-medium text-white">Tabla Padre (Superclase)</label>
                            <select id="tabla-padre" class="w-full p-3 text-white border rounded bg-zinc-700 border-zinc-600 focus:border-white focus:outline-none">
                                <option value="">Selecciona tabla padre</option>
                                ${opcionesTablas}
                            </select>
                            <p class="mt-1 text-sm text-gray-400">La tabla general o superclase</p>
                        </div>

                        <div>
                            <label class="block mb-2 font-medium text-white">Campo Clave del Padre</label>
                            <select id="campo-padre" class="w-full p-3 text-white border rounded bg-zinc-700 border-zinc-600 focus:border-white focus:outline-none">
                                <option value="">Selecciona campo</option>
                            </select>
                        </div>
                    </div>

                    <div class="space-y-4">
                        <div>
                            <label class="block mb-2 font-medium text-white">Tabla Hija (Subclase)</label>
                            <div class="space-y-2">
                                <select id="tabla-hija-existente" class="w-full p-3 text-white border rounded bg-zinc-700 border-zinc-600 focus:border-white focus:outline-none">
                                    <option value="">Usar tabla existente</option>
                                    ${opcionesTablas}
                                </select>
                                <div class="text-center text-gray-400">O</div>
                                <input type="text" id="tabla-hija-nueva" placeholder="Crear nueva tabla (ej: Doctor, Paciente)" class="w-full p-3 text-white border rounded bg-zinc-700 border-zinc-600 focus:border-white focus:outline-none">
                            </div>
                            <p class="mt-1 text-sm text-gray-400">La tabla específica o subclase</p>
                        </div>

                        <div>
                            <label class="block mb-2 font-medium text-white">Nombre del Campo Heredado</label>
                            <input type="text" id="campo-heredado" placeholder="Normalmente el mismo nombre" class="w-full p-3 text-white border rounded bg-zinc-700 border-zinc-600 focus:border-white focus:outline-none">
                        </div>
                    </div>
                </div>

                <!-- Sección para definir atributos de la nueva tabla hija -->
                <div id="seccion-nueva-tabla" class="p-4 mt-6 rounded-lg bg-zinc-700" style="display: none;">
                    <h5 class="mb-3 font-semibold text-white">Atributos de la Nueva Tabla Hija</h5>
                    <div id="lista-atributos-herencia" class="space-y-3">
                        <!-- Los atributos se agregarán aquí -->
                    </div>
                    <button type="button" id="agregar-atributo-herencia" class="px-4 py-2 mt-3 text-white transition-colors bg-blue-600 rounded hover:bg-blue-700">
                        + Agregar Atributo
                    </button>
                </div>

                <div class="p-4 mt-6 rounded-lg bg-zinc-700">
                    <div class="flex items-center gap-3 mb-2">
                        <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                        <span class="font-medium text-white">Características de la Herencia:</span>
                    </div>
                    <ul class="ml-8 space-y-1 text-sm text-gray-300">
                        <li>• La tabla hija hereda la clave primaria del padre</li>
                        <li>• Se crea una clave foránea que también es clave primaria</li>
                        <li>• Si la tabla no existe, se creará con sus atributos propios</li>
                        <li>• Si existe, se agregará el campo heredado y la constraint</li>
                        <li>• Representa una relación "ES UN/A" (IS-A)</li>
                    </ul>
                </div>
            `;
    }

    function generarConfigComposicion(tablas) {
        const opcionesTablas = tablas.map(tabla => `<option value="${tabla}">${tabla}</option>`).join('');

        return `
                <h4 class="mb-4 text-lg font-semibold text-white">2. Configurar Composición (PART-OF)</h4>

                <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div class="space-y-4">
                        <div>
                            <label class="block mb-2 font-medium text-white">Tabla "Todo" (Contenedor)</label>
                            <select id="tabla-todo" class="w-full p-3 text-white border rounded bg-zinc-700 border-zinc-600 focus:border-green-500 focus:outline-none">
                                <option value="">Selecciona tabla contenedor</option>
                                ${opcionesTablas}
                            </select>
                            <p class="mt-1 text-sm text-gray-400">La tabla principal que contiene las partes</p>
                        </div>

                        <div>
                            <label class="block mb-2 font-medium text-white">Campo Referenciado</label>
                            <select id="campo-todo" class="w-full p-3 text-white border rounded bg-zinc-700 border-zinc-600 focus:border-green-500 focus:outline-none">
                                <option value="">Selecciona campo</option>
                            </select>
                        </div>
                    </div>

                    <div class="space-y-4">
                        <div>
                            <label class="block mb-2 font-medium text-white">Tabla "Parte" (Contenida)</label>
                            <div class="space-y-2">
                                <select id="tabla-parte-existente" class="w-full p-3 text-white border rounded bg-zinc-700 border-zinc-600 focus:border-green-500 focus:outline-none">
                                    <option value="">Usar tabla existente</option>
                                    ${opcionesTablas}
                                </select>
                                <div class="text-center text-gray-400">O</div>
                                <input type="text" id="tabla-parte-nueva" placeholder="Crear nueva tabla (ej: Habitacion, Cuarto)" class="w-full p-3 text-white border rounded bg-zinc-700 border-zinc-600 focus:border-green-500 focus:outline-none">
                            </div>
                            <p class="mt-1 text-sm text-gray-400">La tabla que no puede existir sin el todo</p>
                        </div>

                        <div>
                            <label class="block mb-2 font-medium text-white">Nombre de la Clave Foránea</label>
                            <input type="text" id="fk-composicion" placeholder="Ej: Casa_ID, Pedido_ID" class="w-full p-3 text-white border rounded bg-zinc-700 border-zinc-600 focus:border-green-500 focus:outline-none">
                        </div>
                    </div>
                </div>

                <!-- Sección para definir atributos de la nueva tabla parte -->
                <div id="seccion-nueva-tabla-composicion" class="p-4 mt-6 rounded-lg bg-zinc-700" style="display: none;">
                    <h5 class="mb-3 font-semibold text-white">Atributos de la Nueva Tabla Parte</h5>
                    <div class="p-3 mb-3 rounded bg-zinc-600">
                        <label class="block mb-2 font-medium text-white">PK Propio de la Tabla Parte</label>
                        <div class="flex items-center gap-3">
                            <input type="text" id="pk-propio-composicion" placeholder="ej: ID, habitacion_id" class="flex-1 p-2 text-white border rounded bg-zinc-700 border-zinc-500 focus:border-green-500 focus:outline-none">
                            <select id="tipo-pk-composicion" class="p-2 text-white border rounded bg-zinc-700 border-zinc-500 focus:border-green-500 focus:outline-none">
                                <option value="integer">Integer</option>
                                <option value="string">String (VARCHAR 250)</option>
                            </select>
                        </div>
                        <p class="mt-1 text-sm text-gray-400">Este será parte de la clave primaria compuesta junto con la FK</p>
                    </div>

                    <div id="lista-atributos-composicion" class="mb-3 space-y-3">
                        <!-- Los atributos se agregarán aquí -->
                    </div>
                    <button type="button" id="agregar-atributo-composicion" class="px-4 py-2 text-white transition-colors bg-green-600 rounded hover:bg-green-700">
                        + Agregar Atributo
                    </button>
                </div>

                <div class="p-4 mt-6 rounded-lg bg-zinc-700">
                    <div class="flex items-center gap-3 mb-2">
                        <div class="w-4 h-4 rotate-45 bg-black border-2 border-green-500"></div>
                        <span class="font-medium text-green-400">Características de la Composición:</span>
                    </div>
                    <ul class="ml-8 space-y-1 text-sm text-gray-300">
                        <li>• <strong>Dependencia fuerte:</strong> La parte no puede existir sin el todo</li>
                        <li>• <strong>NOT NULL:</strong> La clave foránea será obligatoria</li>
                        <li>• <strong>PK Compuesto:</strong> PK_Propio + FK_Padre forman la clave primaria</li>
                        <li>• <strong>Cascada:</strong> Si se elimina el todo, se eliminan las partes</li>
                        <li>• Si la tabla existe, se agregará la FK al PK existente</li>
                    </ul>
                </div>
            `;
    }

    function generarConfigAgregacion(tablas) {
        const opcionesTablas = tablas.map(tabla => `<option value="${tabla}">${tabla}</option>`).join('');

        return `
                <h4 class="mb-4 text-lg font-semibold text-white">2. Configurar Agregación (HAS-A)</h4>

                <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div class="space-y-4">
                        <div>
                            <label class="block mb-2 font-medium text-white">Tabla "Agregador" (Contenedor)</label>
                            <select id="tabla-agregador" class="w-full p-3 text-white border rounded bg-zinc-700 border-zinc-600 focus:border-blue-500 focus:outline-none">
                                <option value="">Selecciona tabla agregador</option>
                                ${opcionesTablas}
                            </select>
                            <p class="mt-1 text-sm text-gray-400">La tabla que "tiene" o "usa" el componente</p>
                        </div>

                        <div>
                            <label class="block mb-2 font-medium text-white">Campo Referenciado</label>
                            <select id="campo-agregador" class="w-full p-3 text-white border rounded bg-zinc-700 border-zinc-600 focus:border-blue-500 focus:outline-none">
                                <option value="">Selecciona campo</option>
                            </select>
                        </div>
                    </div>

                    <div class="space-y-4">
                        <div>
                            <label class="block mb-2 font-medium text-white">Tabla "Componente" (Agregado)</label>
                            <div class="space-y-2">
                                <select id="tabla-componente-existente" class="w-full p-3 text-white border rounded bg-zinc-700 border-zinc-600 focus:border-blue-500 focus:outline-none">
                                    <option value="">Usar tabla existente</option>
                                    ${opcionesTablas}
                                </select>
                                <div class="text-center text-gray-400">O</div>
                                <input type="text" id="tabla-componente-nueva" placeholder="Crear nueva tabla (ej: Empleado, Producto)" class="w-full p-3 text-white border rounded bg-zinc-700 border-zinc-600 focus:border-blue-500 focus:outline-none">
                            </div>
                            <p class="mt-1 text-sm text-gray-400">La tabla que puede existir independientemente</p>
                        </div>

                        <div>
                            <label class="block mb-2 font-medium text-white">Nombre de la Clave Foránea</label>
                            <input type="text" id="fk-agregacion" placeholder="Ej: Departamento_ID, Categoria_ID" class="w-full p-3 text-white border rounded bg-zinc-700 border-zinc-600 focus:border-blue-500 focus:outline-none">
                        </div>
                    </div>
                </div>

                <!-- Sección para definir atributos de la nueva tabla componente -->
                <div id="seccion-nueva-tabla-agregacion" class="p-4 mt-6 rounded-lg bg-zinc-700" style="display: none;">
                    <h5 class="mb-3 font-semibold text-white">Atributos de la Nueva Tabla Componente</h5>
                    <div class="p-3 mb-3 rounded bg-zinc-600">
                        <label class="block mb-2 font-medium text-white">PK Propio de la Tabla Componente</label>
                        <div class="flex items-center gap-3">
                            <input type="text" id="pk-propio-agregacion" placeholder="ej: ID, empleado_id" class="flex-1 p-2 text-white border rounded bg-zinc-700 border-zinc-500 focus:border-blue-500 focus:outline-none">
                            <select id="tipo-pk-agregacion" class="p-2 text-white border rounded bg-zinc-700 border-zinc-500 focus:border-blue-500 focus:outline-none">
                                <option value="integer">Integer</option>
                                <option value="string">String (VARCHAR 250)</option>
                            </select>
                        </div>
                        <p class="mt-1 text-sm text-gray-400">Este será parte de la clave primaria compuesta junto con la FK (nullable)</p>
                    </div>

                    <div id="lista-atributos-agregacion" class="mb-3 space-y-3">
                        <!-- Los atributos se agregarán aquí -->
                    </div>
                    <button type="button" id="agregar-atributo-agregacion" class="px-4 py-2 text-white transition-colors bg-blue-600 rounded hover:bg-blue-700">
                        + Agregar Atributo
                    </button>
                </div>

                <div class="p-4 mt-6 rounded-lg bg-zinc-700">
                    <div class="flex items-center gap-3 mb-2">
                        <div class="w-4 h-4 rotate-45 bg-white border-2 border-blue-400"></div>
                        <span class="font-medium text-blue-400">Características de la Agregación:</span>
                    </div>
                    <ul class="ml-8 space-y-1 text-sm text-gray-300">
                        <li>• <strong>Dependencia débil:</strong> El componente puede existir independientemente</li>
                        <li>• <strong>NULLABLE:</strong> La clave foránea puede ser NULL</li>
                        <li>• <strong>PK Compuesto:</strong> PK_Propio + FK_Agregador forman la clave primaria</li>
                        <li>• <strong>Sin Cascada:</strong> Eliminar el agregador no elimina el componente</li>
                        <li>• Si la tabla existe, se agregará la FK nullable al PK existente</li>
                    </ul>
                </div>
            `;
    }

    function crearRelacionSQL(modal) {
        const tipoSeleccionado = modal.querySelector('.tipo-relacion.selected')?.dataset.tipo;

        if (!tipoSeleccionado) {
            alert('Por favor, selecciona un tipo de relación');
            return;
        }

        let sqlGenerado = '';

        try {
            switch (tipoSeleccionado) {
                case 'simple':
                    sqlGenerado = generarSQLSimple(modal);
                    break;
                case 'herencia':
                    sqlGenerado = generarSQLHerencia(modal);
                    break;
                case 'composicion':
                    sqlGenerado = generarSQLComposicion(modal);
                    break;
                case 'agregacion':
                    sqlGenerado = generarSQLAgregacion(modal);
                    break;
            }

            // Solo agregar al editor si hay SQL generado (para tablas intermedias N:N)
            if (sqlGenerado) {
                const editor = document.getElementById('sql-editor');
                editor.value += '\n' + sqlGenerado;

                // Actualizar diagrama
                if (typeof parseSQLtoDiagram === 'function') {
                    parseSQLtoDiagram(editor.value);
                }
            }

            // Cerrar modal
            modal.remove();

            // Focus en el editor
            const editor = document.getElementById('sql-editor');
            editor.focus();

        } catch (error) {
            alert('Error: ' + error.message);
        }
    }

    function generarSQLSimple(modal) {
        const tablaOrigen = modal.querySelector('#tabla-origen').value;
        const tablaDestino = modal.querySelector('#tabla-destino').value;
        const campoOrigen = modal.querySelector('#campo-origen').value;
        const cardinalidadOrigen = modal.querySelector('#cardinalidad-origen').value;
        const cardinalidadDestino = modal.querySelector('#cardinalidad-destino').value;

        // Verificar si es N:N para crear tabla intermedia
        if (cardinalidadOrigen === 'N' && cardinalidadDestino === 'N') {
            // Para N:N, solo necesitamos las tablas
            if (!tablaOrigen || !tablaDestino) {
                throw new Error('Por favor, selecciona las tablas origen y destino');
            }
            return generarSQLTablaIntermedia(modal);
        }

        // Para relaciones simples, necesitamos todos los campos
        if (!tablaOrigen || !tablaDestino || !campoOrigen) {
            throw new Error('Por favor, completa todos los campos requeridos');
        }

        // Relación simple: modificar tabla destino directamente
        const nombreFK = modal.querySelector('#nombre-fk').value.trim() || `${tablaOrigen}_${campoOrigen}`;

        // Determinar si es nullable basado en cardinalidades
        const esNullable = cardinalidadOrigen === '0..1';
        const nullable = esNullable ? '' : ' NOT NULL';

        // Modificar la tabla destino en el editor
        modificarTablaEnEditor(tablaDestino, nombreFK, nullable, tablaOrigen, campoOrigen);

        return ''; // No retornamos SQL porque se modifica directamente
    }

    // 🔧 NUEVA FUNCIÓN: Detectar tipo de datos de una PK en el SQL
    function detectarTipoDatosPK(tabla, campo, sqlText) {
        try {
            // Buscar la definición de la tabla
            const regexTable = new RegExp(`CREATE\\s+TABLE\\s+${tabla}\\s*\\(([^;]*?)\\);`, 'gi');
            const match = regexTable.exec(sqlText);

            if (!match) {
                console.warn(`⚠️ No se encontró tabla ${tabla}, usando int por defecto`);
                return 'int';
            }

            const tablaContent = match[1];

            // Buscar el campo específico
            const regexCampo = new RegExp(`${campo}\\s+([^\\s,]+)`, 'gi');
            const campoMatch = regexCampo.exec(tablaContent);

            if (campoMatch) {
                let tipoDatos = campoMatch[1]; // SIN toUpperCase() para mantener formato original

                // Normalizar tipos comunes manteniendo minúsculas
                if (tipoDatos.toLowerCase().includes('varchar')) {
                    return tipoDatos; // Mantener VARCHAR(250) o varchar(250)
                } else if (tipoDatos.toLowerCase().includes('int') || tipoDatos.toLowerCase() ===
                    'integer') {
                    return 'int'; // Devolver en minúscula
                } else if (tipoDatos.toLowerCase().includes('decimal')) {
                    return tipoDatos; // Mantener DECIMAL(10,2) o decimal(10,2)
                } else if (tipoDatos.toLowerCase().includes('char')) {
                    return tipoDatos; // Mantener CHAR(10) o char(10)
                } else if (tipoDatos.toLowerCase() === 'float') {
                    return 'float'; // Devolver en minúscula
                } else {
                    return tipoDatos; // Mantener formato original
                }
            }

            console.warn(`⚠️ No se encontró campo ${campo} en tabla ${tabla}, usando int por defecto`);
            return 'int';

        } catch (error) {
            console.error('❌ Error detectando tipo de datos:', error);
            return 'int';
        }
    }

    function modificarTablaEnEditor(tablaDestino, nombreFK, nullable, tablaOrigen, campoOrigen) {
        const editor = document.getElementById('sql-editor');
        let sqlText = editor.value;

        const tipoDatosPK = detectarTipoDatosPK(tablaOrigen, campoOrigen, sqlText);
        // console.log(`🔍 Detectado tipo de datos para PK ${tablaOrigen}.${campoOrigen}: ${tipoDatosPK}`);

        // Buscar la definición de la tabla destino
        const regexTable = new RegExp(`(CREATE\\s+TABLE\\s+${tablaDestino}\\s*\\([^;]*?)(\\);)`, 'gi');
        const match = regexTable.exec(sqlText);

        if (!match) {
            throw new Error(`No se encontró la tabla ${tablaDestino} en el editor`);
        }

        let tablaDefinicion = match[1]; // Todo antes del );
        const finTabla = match[2]; // El );

        // 1. Agregar la columna FK con el tipo de datos correcto
        const nuevaColumnaFK = `    ${nombreFK} ${tipoDatosPK}${nullable}`;

        // 2. Crear la constraint FK con formato mejorado
        const nuevaConstraintFK =
            `    FOREIGN KEY (${nombreFK}) REFERENCES ${tablaOrigen}(${campoOrigen}) \n    ON DELETE CASCADE \n    ON UPDATE CASCADE`;

        // Buscar si ya tiene PRIMARY KEY para insertarlo antes
        const primaryKeyMatch = tablaDefinicion.match(/(.*)(,?\s*PRIMARY\s+KEY\s*\([^)]+\))(.*)/is);

        let nuevaDefinicion;
        if (primaryKeyMatch) {
            // Si hay PRIMARY KEY, insertar FK antes de él
            const antesDelPK = primaryKeyMatch[1];
            const primaryKey = primaryKeyMatch[2];
            const despuesDelPK = primaryKeyMatch[3];

            // Asegurar que hay coma antes del nuevo campo
            let antesDelPKLimpio = antesDelPK;
            if (!antesDelPKLimpio.trim().endsWith(',')) {
                antesDelPKLimpio += ',';
            }


            nuevaDefinicion = antesDelPKLimpio +
                `\n${nuevaColumnaFK},\n${primaryKey},\n${nuevaConstraintFK}` + despuesDelPK;
        } else {
            // Si no hay PRIMARY KEY, agregar al final
            if (!tablaDefinicion.trim().endsWith(',')) {
                tablaDefinicion += ',';
            }
            nuevaDefinicion = tablaDefinicion + `\n${nuevaColumnaFK},\n${nuevaConstraintFK}`;
        }

        // Reemplazar en el editor
        const nuevaTablaCompleta = nuevaDefinicion + '\n' + finTabla;
        sqlText = sqlText.replace(match[0], nuevaTablaCompleta);

        editor.value = sqlText;

        // Actualizar diagrama
        if (typeof parseSQLtoDiagram === 'function') {
            parseSQLtoDiagram(editor.value);
        }
    }

    function modificarTablaConConstraint(nombreTabla, constraintFK) {
        const editor = document.getElementById('sql-editor');
        let sqlText = editor.value;

        // Buscar la definición de la tabla
        const regexTable = new RegExp(`(CREATE\\s+TABLE\\s+${nombreTabla}\\s*\\([^;]*?)(\\);)`, 'gi');
        const match = regexTable.exec(sqlText);

        if (!match) {
            throw new Error(`No se encontró la tabla ${nombreTabla} en el editor`);
        }

        let tablaDefinicion = match[1]; // Todo antes del );
        const finTabla = match[2]; // El );

        // Buscar si ya tiene PRIMARY KEY o FOREIGN KEYs
        const tienePrimaryKey = /PRIMARY\s+KEY\s*\(/i.test(tablaDefinicion);
        const tieneForeignKeys = /FOREIGN\s+KEY\s*\(/i.test(tablaDefinicion);

        // Agregar la constraint
        let nuevaDefinicion = tablaDefinicion;
        if (tienePrimaryKey || tieneForeignKeys) {
            // Ya tiene constraints, agregar coma y continuar
            nuevaDefinicion += `,\n${constraintFK}`;
        } else {
            // No tiene constraints, agregar coma y la constraint
            nuevaDefinicion += `,\n${constraintFK}`;
        }

        // Reemplazar en el editor
        const nuevaTablaCompleta = nuevaDefinicion + '\n' + finTabla;
        sqlText = sqlText.replace(match[0], nuevaTablaCompleta);

        editor.value = sqlText;

        // Actualizar diagrama
        if (typeof parseSQLtoDiagram === 'function') {
            parseSQLtoDiagram(editor.value);
        }
    }

    function generarSQLTablaIntermedia(modal) {
        const tablaOrigen = modal.querySelector('#tabla-origen').value;
        const tablaDestino = modal.querySelector('#tabla-destino').value;
        const nombreTablaIntermedia = modal.querySelector('#nombre-tabla-intermedia').value.trim() ||
            `${tablaOrigen}_${tablaDestino}`;

        if (!tablaOrigen || !tablaDestino) {
            throw new Error('Por favor, selecciona las tablas origen y destino para la relación N:N');
        }

        // Obtener PK de tabla origen (asumiendo que es 'ID' por defecto)
        let campoOrigen = 'ID';
        // Obtener PK de tabla destino (asumiendo que es 'ID' por defecto)
        let campoDestino = 'ID';

        const editor = document.getElementById('sql-editor');
        const sqlText = editor.value;

        // Buscar PK de tabla origen
        const regexTableOrigen = new RegExp(`CREATE\\s+TABLE\\s+${tablaOrigen}\\s*\\(([^;]*)\\)`, 'gi');
        const matchOrigen = regexTableOrigen.exec(sqlText);
        if (matchOrigen) {
            const body = matchOrigen[1].trim();
            const primaryKeyMatch = body.match(/PRIMARY\s+KEY\s*\(([^)]+)\)/i);
            if (primaryKeyMatch) {
                campoOrigen = primaryKeyMatch[1].trim().split(',')[0].trim();
            }
        }

        // Buscar PK de tabla destino
        const regexTableDestino = new RegExp(`CREATE\\s+TABLE\\s+${tablaDestino}\\s*\\(([^;]*)\\)`, 'gi');
        const matchDestino = regexTableDestino.exec(sqlText);
        if (matchDestino) {
            const body = matchDestino[1].trim();
            const primaryKeyMatch = body.match(/PRIMARY\s+KEY\s*\(([^)]+)\)/i);
            if (primaryKeyMatch) {
                campoDestino = primaryKeyMatch[1].trim().split(',')[0].trim();
            }
        }

        let sqlQuery = `CREATE TABLE ${nombreTablaIntermedia}(
        ${tablaOrigen}_${campoOrigen} int not null,
        ${tablaDestino}_${campoDestino} int not null`;

        // Agregar atributos adicionales
        const atributos = modal.querySelectorAll('#lista-atributos-intermedia > div');
        atributos.forEach(atributoDiv => {
            const nombre = atributoDiv.querySelector('.nombre-atributo-intermedia').value.trim();
            const tipo = atributoDiv.querySelector('.tipo-dato-intermedia').value;
            const esNullable = atributoDiv.querySelector('.is-nullable-intermedia').checked;

            if (nombre) {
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

                const nullable = esNullable ? '' : ' not null';
                sqlQuery += `,
        ${nombre} ${tipoSQL}${nullable}`;
            }
        });

        sqlQuery += `,
                PRIMARY KEY (${tablaOrigen}_${campoOrigen}, ${tablaDestino}_${campoDestino}),
                FOREIGN KEY (${tablaOrigen}_${campoOrigen}) REFERENCES ${tablaOrigen}(${campoOrigen}),
                FOREIGN KEY (${tablaDestino}_${campoDestino}) REFERENCES ${tablaDestino}(${campoDestino})
            );

            `;
        return sqlQuery;
    }

    function generarSQLHerencia(modal) {
        const tablaPadre = modal.querySelector('#tabla-padre').value;
        const campoPadre = modal.querySelector('#campo-padre').value;
        const campoHeredado = modal.querySelector('#campo-heredado').value.trim();
        const tablaHijaExistente = modal.querySelector('#tabla-hija-existente').value;
        const tablaHijaNueva = modal.querySelector('#tabla-hija-nueva').value.trim();

        if (!tablaPadre || !campoPadre || !campoHeredado) {
            throw new Error('Por favor, completa los campos del padre y campo heredado');
        }

        const tablaHija = tablaHijaExistente || tablaHijaNueva;
        if (!tablaHija) {
            throw new Error(
                'Por favor, selecciona una tabla existente o especifica el nombre de una nueva');
        }

        const editor = document.getElementById('sql-editor');
        const sqlText = editor.value;

        // Verificar si la tabla hija ya existe
        const regexTablaExistente = new RegExp(`CREATE\\s+TABLE\\s+${tablaHija}\\s*\\(`, 'gi');
        const tablaExiste = regexTablaExistente.test(sqlText);

        if (tablaExiste) {
            // Caso 1: La tabla ya existe, solo agregar PK heredado y FK
            modificarTablaHeredadaExistente(tablaHija, campoHeredado, tablaPadre, campoPadre);
            return '';
        } else {
            // Caso 2: Crear nueva tabla con herencia
            return crearNuevaTablaHeredada(tablaHija, campoHeredado, tablaPadre, campoPadre, modal);
        }
    }

    function modificarTablaHeredadaExistente(tablaHija, campoHeredado, tablaPadre, campoPadre) {
        const editor = document.getElementById('sql-editor');
        let sqlText = editor.value;

        const tipoDatosPK = detectarTipoDatosPK(tablaPadre, campoPadre, sqlText);
        // console.log(`🔍 Herencia: PK ${tablaPadre}.${campoPadre} es tipo ${tipoDatosPK}`);

        // Buscar la definición de la tabla hija
        const regexTable = new RegExp(`(CREATE\\s+TABLE\\s+${tablaHija}\\s*\\([^;]*?)(\\);)`, 'gi');
        const match = regexTable.exec(sqlText);

        if (!match) {
            throw new Error(`No se encontró la tabla ${tablaHija} en el editor`);
        }

        let tablaDefinicion = match[1];
        const finTabla = match[2];

        // Agregar el campo heredado con el tipo correcto como primera columna y PK
        const campoHeredadoSQL = `    ${campoHeredado} ${tipoDatosPK} not null`;

        // Buscar si ya tiene PRIMARY KEY
        const tienePrimaryKey = /PRIMARY\s+KEY\s*\(/i.test(tablaDefinicion);

        // Insertar el campo heredado al principio (después de CREATE TABLE nombre ()
        const insertPos = tablaDefinicion.indexOf('(') + 1;
        const inicio = tablaDefinicion.substring(0, insertPos);
        const resto = tablaDefinicion.substring(insertPos);

        let nuevaDefinicion;
        if (resto.trim()) {
            nuevaDefinicion = inicio + '\n' + campoHeredadoSQL + ',\n' + resto.substring(
                1); // Remove leading newline/space
        } else {
            nuevaDefinicion = inicio + '\n' + campoHeredadoSQL;
        }

        // Reemplazar o agregar PRIMARY KEY
        if (tienePrimaryKey) {
            // Reemplazar el PRIMARY KEY existente para incluir el campo heredado
            nuevaDefinicion = nuevaDefinicion.replace(
                /PRIMARY\s+KEY\s*\([^)]*\)/i,
                `PRIMARY KEY (${campoHeredado})`
            );
        } else {
            // Agregar PRIMARY KEY
            if (!nuevaDefinicion.trim().endsWith(',')) {
                nuevaDefinicion += ',';
            }
            nuevaDefinicion += `\n    PRIMARY KEY (${campoHeredado})`;
        }

        // Agregar la FOREIGN KEY constraint
        nuevaDefinicion +=
            `,\n    FOREIGN KEY (${campoHeredado}) REFERENCES ${tablaPadre}(${campoPadre})\n        ON DELETE CASCADE\n        ON UPDATE CASCADE`;

        // Reemplazar en el editor
        const nuevaTablaCompleta = nuevaDefinicion + '\n' + finTabla;
        sqlText = sqlText.replace(match[0], nuevaTablaCompleta);

        editor.value = sqlText;

        // Actualizar diagrama
        if (typeof parseSQLtoDiagram === 'function') {
            parseSQLtoDiagram(editor.value);
        }
    }

    function crearNuevaTablaHeredada(tablaHija, campoHeredado, tablaPadre, campoPadre, modal) {
        // 🔧 NUEVO: Detectar tipo de datos de la PK del padre
        const editor = document.getElementById('sql-editor');
        const tipoDatosPK = detectarTipoDatosPK(tablaPadre, campoPadre, editor.value);
        // console.log(`🔍 Nueva tabla herencia: PK ${tablaPadre}.${campoPadre} es tipo ${tipoDatosPK}`);

        // Construir la nueva tabla con herencia
        let sqlQuery = `CREATE TABLE ${tablaHija}(\n`;

        // Agregar el campo heredado como PK con el tipo correcto
        sqlQuery += `    ${campoHeredado} ${tipoDatosPK} not null`;

        // Agregar atributos propios de la tabla hija
        const atributos = modal.querySelectorAll('#lista-atributos-herencia > div');
        atributos.forEach(atributoDiv => {
            const nombre = atributoDiv.querySelector('.nombre-atributo-herencia').value.trim();
            const tipo = atributoDiv.querySelector('.tipo-dato-herencia').value;
            const esNullable = atributoDiv.querySelector('.is-nullable-herencia').checked;

            if (nombre) {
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

                const nullable = esNullable ? '' : ' not null';
                sqlQuery += `,\n    ${nombre} ${tipoSQL}${nullable}`;
            }
        });

        // Agregar PRIMARY KEY y FOREIGN KEY
        sqlQuery += `,\n    PRIMARY KEY (${campoHeredado})`;
        sqlQuery += `,\n    FOREIGN KEY (${campoHeredado}) REFERENCES ${tablaPadre}(${campoPadre})`;
        sqlQuery += `\n        ON DELETE CASCADE`;
        sqlQuery += `\n        ON UPDATE CASCADE`;
        sqlQuery += '\n);\n\n';

        return sqlQuery;
    }

    function generarSQLComposicion(modal) {
        const tablaTodo = modal.querySelector('#tabla-todo').value;
        const campoTodo = modal.querySelector('#campo-todo').value;
        const nombreFKInput = modal.querySelector('#fk-composicion').value.trim();
        const tablaParteExistente = modal.querySelector('#tabla-parte-existente').value;
        const tablaParteNueva = modal.querySelector('#tabla-parte-nueva').value.trim();

        if (!tablaTodo || !campoTodo) {
            throw new Error('Por favor, completa los campos del todo (contenedor)');
        }

        // Auto-generar FK con sintaxis nombreTabla_atributoPK si no se especifica
        const nombreFK = nombreFKInput || `${tablaTodo}_${campoTodo}`;

        const tablaParte = tablaParteExistente || tablaParteNueva;
        if (!tablaParte) {
            throw new Error(
                'Por favor, selecciona una tabla existente o especifica el nombre de una nueva');
        }

        const editor = document.getElementById('sql-editor');
        const sqlText = editor.value;

        // Verificar si la tabla parte ya existe
        const regexTablaExistente = new RegExp(`CREATE\\s+TABLE\\s+${tablaParte}\\s*\\(`, 'gi');
        const tablaExiste = regexTablaExistente.test(sqlText);

        if (tablaExiste) {
            // Caso 1: La tabla ya existe, agregar FK y modificar PK para hacerlo compuesto
            modificarTablaComposicionExistente(tablaParte, nombreFK, tablaTodo, campoTodo);
            return '';
        } else {
            // Caso 2: Crear nueva tabla con composición
            return crearNuevaTablaComposicion(tablaParte, nombreFK, tablaTodo, campoTodo, modal);
        }
    }

    function modificarTablaComposicionExistente(tablaParte, nombreFK, tablaTodo, campoTodo) {
        const editor = document.getElementById('sql-editor');
        let sqlText = editor.value;

        // Detectar el tipo de datos de la PK referenciada
        const tipoFK = detectarTipoDatosPK(tablaTodo, campoTodo, sqlText);

        // Buscar la definición de la tabla parte
        const regexTable = new RegExp(`(CREATE\\s+TABLE\\s+${tablaParte}\\s*\\([^;]*?)(\\);)`, 'gi');
        const match = regexTable.exec(sqlText);

        if (!match) {
            throw new Error(`No se encontró la tabla ${tablaParte} en el editor`);
        }

        let tablaDefinicion = match[1];
        const finTabla = match[2];

        // Buscar el PRIMARY KEY existente
        const primaryKeyMatch = tablaDefinicion.match(/PRIMARY\s+KEY\s*\(([^)]+)\)/i);

        if (primaryKeyMatch) {
            const pkActual = primaryKeyMatch[1].trim();

            // Primero, remover el PRIMARY KEY existente temporalmente
            tablaDefinicion = tablaDefinicion.replace(/,?\s*PRIMARY\s+KEY\s*\([^)]*\)/i, '');

            // Agregar el campo FK con el tipo correcto antes del PRIMARY KEY
            if (!tablaDefinicion.trim().endsWith(',')) {
                tablaDefinicion += ',';
            }
            tablaDefinicion += `\n    ${nombreFK} ${tipoFK} not null,`;

            // Agregar el PRIMARY KEY compuesto
            tablaDefinicion += `\n    PRIMARY KEY (${pkActual}, ${nombreFK})`;
        } else {
            // Si no tiene PK, crear uno compuesto básico
            if (!tablaDefinicion.trim().endsWith(',')) {
                tablaDefinicion += ',';
            }
            tablaDefinicion += `\n    ${nombreFK} ${tipoFK} not null,`;
            tablaDefinicion += `\n    PRIMARY KEY (ID, ${nombreFK})`;
        }

        // Agregar la FOREIGN KEY constraint
        tablaDefinicion += `,\n    FOREIGN KEY (${nombreFK}) REFERENCES ${tablaTodo}(${campoTodo})`;
        tablaDefinicion += `\n        ON DELETE CASCADE`;
        tablaDefinicion += `\n        ON UPDATE CASCADE`;

        // Reemplazar en el editor
        const nuevaTablaCompleta = tablaDefinicion + '\n' + finTabla;
        sqlText = sqlText.replace(match[0], nuevaTablaCompleta);

        editor.value = sqlText;

        // Actualizar diagrama
        if (typeof parseSQLtoDiagram === 'function') {
            parseSQLtoDiagram(editor.value);
        }
    }

    function crearNuevaTablaComposicion(tablaParte, nombreFK, tablaTodo, campoTodo, modal) {
        const pkPropio = modal.querySelector('#pk-propio-composicion').value.trim() || campoTodo;

        // Detectar el tipo de datos de la PK referenciada
        const editor = document.getElementById('sql-editor');
        const tipoFK = detectarTipoDatosPK(tablaTodo, campoTodo, editor.value);

        // Construir la nueva tabla con composición
        let sqlQuery = `CREATE TABLE ${tablaParte}(\n`;

        // Agregar el PK propio con el mismo tipo que la FK
        sqlQuery += `    ${pkPropio} ${tipoFK} not null`;

        // Agregar atributos propios de la tabla parte
        const atributos = modal.querySelectorAll('#lista-atributos-composicion > div');
        atributos.forEach(atributoDiv => {
            const nombre = atributoDiv.querySelector('.nombre-atributo-composicion').value.trim();
            const tipo = atributoDiv.querySelector('.tipo-dato-composicion').value;
            const esNullable = atributoDiv.querySelector('.is-nullable-composicion').checked;

            if (nombre) {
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

                const nullable = esNullable ? '' : ' not null';
                sqlQuery += `,\n    ${nombre} ${tipoSQL}${nullable}`;
            }
        });

        // Agregar FK con el tipo correcto detectado
        sqlQuery += `,\n    ${nombreFK} ${tipoFK} not null,\n`;

        // Agregar constraints
        sqlQuery += `    PRIMARY KEY (${pkPropio}, ${nombreFK}),`;
        sqlQuery += `\n    FOREIGN KEY (${nombreFK}) REFERENCES ${tablaTodo}(${campoTodo})`;
        sqlQuery += `\n        ON DELETE CASCADE`;
        sqlQuery += `\n        ON UPDATE CASCADE`;
        sqlQuery += '\n);\n\n';

        return sqlQuery;
    }

    function generarSQLAgregacion(modal) {
        const tablaAgregador = modal.querySelector('#tabla-agregador').value;
        const campoAgregador = modal.querySelector('#campo-agregador').value;
        const nombreFKInput = modal.querySelector('#fk-agregacion').value.trim();
        const tablaComponenteExistente = modal.querySelector('#tabla-componente-existente').value;
        const tablaComponenteNueva = modal.querySelector('#tabla-componente-nueva').value.trim();

        if (!tablaAgregador || !campoAgregador) {
            throw new Error('Por favor, completa los campos del agregador (contenedor)');
        }

        // Auto-generar FK con sintaxis nombreTabla_atributoPK si no se especifica
        const nombreFK = nombreFKInput || `${tablaAgregador}_${campoAgregador}`;

        const tablaComponente = tablaComponenteExistente || tablaComponenteNueva;
        if (!tablaComponente) {
            throw new Error(
                'Por favor, selecciona una tabla existente o especifica el nombre de una nueva');
        }

        const editor = document.getElementById('sql-editor');
        const sqlText = editor.value;

        // Verificar si la tabla componente ya existe
        const regexTablaExistente = new RegExp(`CREATE\\s+TABLE\\s+${tablaComponente}\\s*\\(`, 'gi');
        const tablaExiste = regexTablaExistente.test(sqlText);

        if (tablaExiste) {
            // Caso 1: La tabla ya existe, agregar FK nullable y modificar PK para hacerlo compuesto
            modificarTablaAgregacionExistente(tablaComponente, nombreFK, tablaAgregador, campoAgregador);
            return '';
        } else {
            // Caso 2: Crear nueva tabla con agregación
            return crearNuevaTablaAgregacion(tablaComponente, nombreFK, tablaAgregador, campoAgregador,
                modal);
        }
    }

    function modificarTablaAgregacionExistente(tablaComponente, nombreFK, tablaAgregador, campoAgregador) {
        const editor = document.getElementById('sql-editor');
        let sqlText = editor.value;

        // Detectar el tipo de datos de la PK referenciada
        const tipoFK = detectarTipoDatosPK(tablaAgregador, campoAgregador, sqlText);

        // Buscar la definición de la tabla componente
        const regexTable = new RegExp(`(CREATE\\s+TABLE\\s+${tablaComponente}\\s*\\([^;]*?)(\\);)`, 'gi');
        const match = regexTable.exec(sqlText);

        if (!match) {
            throw new Error(`No se encontró la tabla ${tablaComponente} en el editor`);
        }

        let tablaDefinicion = match[1];
        const finTabla = match[2];

        // Buscar el PRIMARY KEY existente
        const primaryKeyMatch = tablaDefinicion.match(/PRIMARY\s+KEY\s*\(([^)]+)\)/i);

        if (primaryKeyMatch) {
            const pkActual = primaryKeyMatch[1].trim(); // Ahora sí captura el contenido del PRIMARY KEY

            // Primero, remover el PRIMARY KEY existente temporalmente
            tablaDefinicion = tablaDefinicion.replace(/,?\s*PRIMARY\s+KEY\s*\([^)]*\)/i, '');

            // Agregar el campo FK nullable con el tipo correcto antes del PRIMARY KEY
            if (!tablaDefinicion.trim().endsWith(',')) {
                tablaDefinicion += ',';
            }
            tablaDefinicion += `\n    ${nombreFK} ${tipoFK},`;

            // Agregar el PRIMARY KEY compuesto
            tablaDefinicion += `\n    PRIMARY KEY (${pkActual}, ${nombreFK})`;
        } else {
            // Si no tiene PK, crear uno compuesto básico
            if (!tablaDefinicion.trim().endsWith(',')) {
                tablaDefinicion += ',';
            }
            tablaDefinicion += `\n    ${nombreFK} ${tipoFK},`;
            tablaDefinicion += `\n    PRIMARY KEY (ID, ${nombreFK})`;
        }

        // Agregar la FOREIGN KEY constraint (sin CASCADE para agregación)
        tablaDefinicion +=
            `,\n    FOREIGN KEY (${nombreFK}) REFERENCES ${tablaAgregador}(${campoAgregador})`;

        // Reemplazar en el editor
        const nuevaTablaCompleta = tablaDefinicion + '\n' + finTabla;
        sqlText = sqlText.replace(match[0], nuevaTablaCompleta);

        editor.value = sqlText;

        // Actualizar diagrama
        if (typeof parseSQLtoDiagram === 'function') {
            parseSQLtoDiagram(editor.value);
        }
    }

    function crearNuevaTablaAgregacion(tablaComponente, nombreFK, tablaAgregador, campoAgregador, modal) {
        const pkPropio = modal.querySelector('#pk-propio-agregacion').value.trim() || 'ID';
        const tipoPK = modal.querySelector('#tipo-pk-agregacion').value;

        // Detectar el tipo de datos de la PK referenciada
        const editor = document.getElementById('sql-editor');
        const tipoFK = detectarTipoDatosPK(tablaAgregador, campoAgregador, editor.value);

        // Construir la nueva tabla con agregación
        let sqlQuery = `CREATE TABLE ${tablaComponente}(\n`;

        // Agregar el PK propio
        let tipoPKSQL = tipoPK === 'string' ? 'varchar(250)' : 'int';
        sqlQuery += `    ${pkPropio} ${tipoPKSQL} not null`;

        // Agregar atributos propios de la tabla componente
        const atributos = modal.querySelectorAll('#lista-atributos-agregacion > div');
        atributos.forEach(atributoDiv => {
            const nombre = atributoDiv.querySelector('.nombre-atributo-agregacion').value.trim();
            const tipo = atributoDiv.querySelector('.tipo-dato-agregacion').value;
            const esNullable = atributoDiv.querySelector('.is-nullable-agregacion').checked;

            if (nombre) {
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

                const nullable = esNullable ? '' : ' not null';
                sqlQuery += `,\n    ${nombre} ${tipoSQL}${nullable}`;
            }
        });

        // Agregar FK nullable con el tipo correcto detectado
        sqlQuery += `,\n    ${nombreFK} ${tipoFK},\n`;

        // Agregar constraints
        sqlQuery += `    PRIMARY KEY (${pkPropio}, ${nombreFK}),`;
        sqlQuery += `\n    FOREIGN KEY (${nombreFK}) REFERENCES ${tablaAgregador}(${campoAgregador})`;
        sqlQuery += '\n);\n\n';

        return sqlQuery;
    }

    function agregarAtributoAgregacion() {
        const container = document.getElementById('lista-atributos-agregacion');
        const atributoId = `atributo-agregacion-${Date.now()}`;

        const atributoHTML = `
                    <div class="flex items-center gap-3 p-3 rounded bg-zinc-600">
                        <input type="text" class="flex-1 p-2 text-white border rounded nombre-atributo-agregacion bg-zinc-700 border-zinc-500 focus:border-blue-500 focus:outline-none" placeholder="Nombre del atributo">
                        <select class="p-2 text-white border rounded tipo-dato-agregacion bg-zinc-700 border-zinc-500 focus:border-blue-500 focus:outline-none">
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
                        <label class="flex items-center gap-2 text-white cursor-pointer">
                            <input type="checkbox" class="is-nullable-agregacion">
                            <span class="text-sm">Nullable</span>
                        </label>
                        <button type="button" onclick="this.parentElement.remove()" class="px-2 py-1 text-white transition-colors bg-red-600 rounded hover:bg-red-700">
                            ×
                        </button>
                    </div>
                `;

        container.insertAdjacentHTML('beforeend', atributoHTML);
    }
});
