document.addEventListener('DOMContentLoaded', () => {
    // Encontrar el botón de Exportar
    const btnExportar = document.getElementById('btn-exportar');

    if (btnExportar) {
        btnExportar.addEventListener('click', () => {
            mostrarModalExportacion();
        });
    } else {
        console.error('No se encontró el botón Exportar con ID "btn-exportar"');
    }

    function mostrarModalExportacion() {
        if (!document.getElementById('modal-exportacion-styles')) {
            const styles = document.createElement('style');
            styles.id = 'modal-exportacion-styles';
            styles.innerHTML = `
                /* ===== MODAL DE EXPORTACIÓN - DUAL THEME SUPPORT ===== */

                /* Backdrop del modal */
                .modal-exportacion-container {
                    background: rgba(0, 0, 0, 0.75);
                    backdrop-filter: blur(4px);
                    animation: fadeIn 0.2s ease-out;
                }

                /* Contenedor principal del modal */
                .modal-exportacion-content {
                    background: linear-gradient(135deg, #1f2937 0%, #111827 100%);
                    border: 1px solid #374151;
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
                    animation: slideInRight 0.3s ease-out;
                }

                /* Modo claro */
                body.light .modal-exportacion-content {
                    background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
                    border: 1px solid #e2e8f0;
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.15);
                }

                /* Título principal */
                .modal-exportacion-title {
                    color: #f9fafb;
                    font-weight: 600;
                }

                body.light .modal-exportacion-title {
                    color: #1f2937;
                }

                /* Subtítulo */
                .modal-exportacion-subtitle {
                    color: #d1d5db;
                    font-weight: 500;
                }

                body.light .modal-exportacion-subtitle {
                    color: #4b5563;
                }

                /* Descripción */
                .modal-exportacion-desc {
                    color: #9ca3af;
                }

                body.light .modal-exportacion-desc {
                    color: #6b7280;
                }

                /* Botón de cerrar */
                .modal-exportacion-close {
                    color: #9ca3af;
                    transition: all 0.2s;
                }

                .modal-exportacion-close:hover {
                    color: #f87171;
                    background: rgba(239, 68, 68, 0.1);
                    transform: scale(1.1);
                }

                body.light .modal-exportacion-close {
                    color: #6b7280;
                }

                body.light .modal-exportacion-close:hover {
                    color: #dc2626;
                    background: rgba(220, 38, 38, 0.1);
                }

                /* Cards de tipos de exportación */
                .modal-tipo-exportacion {
                    background: #374151;
                    border: 2px solid #4b5563;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    position: relative;
                    overflow: hidden;
                }

                .modal-tipo-exportacion::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: -100%;
                    width: 100%;
                    height: 100%;
                    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
                    transition: left 0.5s;
                }

                .modal-tipo-exportacion:hover::before {
                    left: 100%;
                }

                .modal-tipo-exportacion:hover {
                    border-color: #3b82f6;
                    background: #4b5563;
                    transform: translateY(-2px);
                    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
                }

                .modal-tipo-exportacion.selected {
                    border-color: #10b981;
                    background: linear-gradient(135deg, #065f46 0%, #064e3b 100%);
                    box-shadow: 0 0 20px rgba(16, 185, 129, 0.3);
                }

                /* Modo claro para cards */
                body.light .modal-tipo-exportacion {
                    background: #f8fafc;
                    border-color: #e2e8f0;
                }

                body.light .modal-tipo-exportacion:hover {
                    border-color: #3b82f6;
                    background: #f1f5f9;
                    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
                }

                body.light .modal-tipo-exportacion.selected {
                    border-color: #10b981;
                    background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
                    box-shadow: 0 0 20px rgba(16, 185, 129, 0.2);
                }

                /* Títulos de cards */
                .modal-exportacion-card-title {
                    color: #f9fafb;
                    font-weight: 600;
                }

                body.light .modal-exportacion-card-title {
                    color: #1f2937;
                }

                /* Descripción de cards */
                .modal-exportacion-card-desc {
                    color: #d1d5db;
                }

                body.light .modal-exportacion-card-desc {
                    color: #4b5563;
                }

                /* Iconos de formato */
                .formato-icon {
                    transition: all 0.3s ease;
                }

                .modal-tipo-exportacion:hover .formato-icon {
                    transform: scale(1.1) rotate(5deg);
                }

                /* Tags de características */
                .caracteristica-tag {
                    font-size: 0.75rem;
                    padding: 0.25rem 0.75rem;
                    border-radius: 9999px;
                    font-weight: 500;
                    transition: all 0.2s;
                }

                /* Tags específicos por tipo */
                .tag-imagen {
                    background: #7c3aed;
                    color: white;
                }

                .tag-codigo {
                    background: #059669;
                    color: white;
                }

                .tag-api {
                    background: #dc2626;
                    color: white;
                }

                .tag-framework {
                    background: #ea580c;
                    color: white;
                }

                .tag-arquitectura {
                    background: #1d4ed8;
                    color: white;
                }

                /* Modo claro para tags */
                body.light .tag-imagen {
                    background: #8b5cf6;
                    color: white;
                }

                body.light .tag-codigo {
                    background: #10b981;
                    color: white;
                }

                body.light .tag-api {
                    background: #ef4444;
                    color: white;
                }

                body.light .tag-framework {
                    background: #f97316;
                    color: white;
                }

                body.light .tag-arquitectura {
                    background: #3b82f6;
                    color: white;
                }

                /* Botones del modal */
                .modal-btn-cancelar-exportacion {
                    background: #374151;
                    color: #d1d5db;
                    border: 1px solid #4b5563;
                    transition: all 0.2s;
                }

                .modal-btn-cancelar-exportacion:hover {
                    background: #4b5563;
                    color: #f9fafb;
                    border-color: #6b7280;
                }

                .modal-btn-exportar {
                    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
                    color: white;
                    border: none;
                    transition: all 0.2s;
                }

                .modal-btn-exportar:hover {
                    background: linear-gradient(135deg, #059669 0%, #047857 100%);
                    transform: translateY(-1px);
                    box-shadow: 0 4px 15px rgba(16, 185, 129, 0.3);
                }

                .modal-btn-exportar:disabled {
                    background: #374151;
                    color: #6b7280;
                    cursor: not-allowed;
                    transform: none;
                    box-shadow: none;
                }

                /* Modo claro para botones */
                body.light .modal-btn-cancelar-exportacion {
                    background: #f1f5f9;
                    color: #475569;
                    border-color: #cbd5e1;
                }

                body.light .modal-btn-cancelar-exportacion:hover {
                    background: #e2e8f0;
                    color: #334155;
                    border-color: #94a3b8;
                }

                body.light .modal-btn-exportar:disabled {
                    background: #e2e8f0;
                    color: #94a3b8;
                }

                /* Animaciones */
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }

                @keyframes slideInRight {
                    from {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }

                /* Responsive design */
                @media (max-width: 768px) {
                    .modal-exportacion-content {
                        margin: 1rem;
                        max-height: 90vh;
                        animation: slideInUp 0.3s ease-out;
                    }

                    .modal-tipo-exportacion {
                        padding: 1rem;
                    }

                    @keyframes slideInUp {
                        from {
                            transform: translateY(100%);
                            opacity: 0;
                        }
                        to {
                            transform: translateY(0);
                            opacity: 1;
                        }
                    }
                }
            `;
            document.head.appendChild(styles);
        }

        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 z-50 flex items-center justify-end pr-8 modal-exportacion-container';
        modal.innerHTML = `
            <div class="modal-exportacion-content p-6 rounded-lg max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto" onclick="event.stopPropagation()">
                <div class="flex items-center justify-between mb-6">
                    <div>
                        <h3 class="text-2xl modal-exportacion-title">Exportar Proyecto</h3>
                        <p class="mt-1 text-sm modal-exportacion-desc">Selecciona el formato de exportación para tu proyecto</p>
                    </div>
                    <button id="cerrar-modal-exportacion" class="p-2 rounded-lg modal-exportacion-close">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                    </button>
                </div>

                <!-- Opciones de Exportación -->
                <div class="mb-6">
                    <h4 class="mb-4 text-lg modal-exportacion-subtitle">Selecciona el formato de exportación</h4>
                    <div class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">



                        <!-- SQL -->
                        <div class="p-4 rounded-lg modal-tipo-exportacion tipo-exportacion" data-tipo="sql">
                            <div class="flex items-center gap-3 mb-3">
                                <div class="flex items-center justify-center w-12 h-12 bg-green-600 rounded-lg formato-icon">
                                    <svg class="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M12,3C7.58,3 4,4.79 4,7C4,9.21 7.58,11 12,11C16.42,11 20,9.21 20,7C20,4.79 16.42,3 12,3M4,9V12C4,14.21 7.58,16 12,16C16.42,16 20,14.21 20,12V9C20,11.21 16.42,13 12,13C7.58,13 4,11.21 4,9M4,14V17C4,19.21 7.58,21 12,21C16.42,21 20,19.21 20,17V14C20,16.21 16.42,18 12,18C7.58,18 4,16.21 4,14Z"/>
                                    </svg>
                                </div>
                                <div class="flex-1">
                                    <h5 class="modal-exportacion-card-title">SQL</h5>
                                    <p class="text-xs modal-exportacion-card-desc">Script de base de datos</p>
                                </div>
                            </div>
                            <p class="mb-3 text-sm modal-exportacion-card-desc">Genera el script SQL completo con CREATE TABLE y relaciones. Listo para ejecutar.</p>
                            <div class="flex flex-wrap gap-2">
                                <span class="caracteristica-tag tag-codigo">Script Completo</span>
                                <span class="caracteristica-tag tag-codigo">Relaciones</span>
                            </div>
                        </div>

                        <!-- Framework Spring Boot -->
                        <div class="p-4 rounded-lg modal-tipo-exportacion tipo-exportacion" data-tipo="springboot">
                            <div class="flex items-center gap-3 mb-3">
                                <div class="flex items-center justify-center w-12 h-12 bg-green-500 rounded-lg formato-icon">
                                    <svg class="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M20.205 16.392c-2.469 3.289-7.741 2.179-11.122 2.338 0 0-.599.034-1.201.133 0 0 .228-.097.519-.198 2.374-.821 3.496-.986 4.939-1.727 2.71-1.388 5.408-4.413 5.957-7.555-1.032 3.022-4.17 5.623-7.027 6.679-1.955.722-5.492 1.424-5.493 1.424a5.28 5.28 0 0 1-.143-.076c-2.405-1.17-2.475-6.38 1.894-8.059 1.916-.736 3.747-.332 5.818-.825 2.208-.525 4.766-2.18 5.805-4.344 1.165 3.458 2.565 8.866.054 11.21zm.042-13.28a9.212 9.212 0 0 1-1.065 1.89 9.982 9.982 0 0 0-7.167-3.031C6.492 1.971 2 6.463 2 11.985a9.983 9.983 0 0 0 3.205 7.334l.22.194a.856.856 0 1 0 1.134-1.283l-.220-.194a8.34 8.34 0 0 1-2.698-6.05 8.343 8.343 0 0 1 8.374-8.343 8.344 8.344 0 0 1 5.967 2.524z"/>
                                    </svg>
                                </div>
                                <div class="flex-1">
                                    <h5 class="modal-exportacion-card-title">Spring Boot</h5>
                                    <p class="text-xs modal-exportacion-card-desc">CRUD Java completo</p>
                                </div>
                            </div>
                            <p class="mb-3 text-sm modal-exportacion-card-desc">Genera un CRUD completo de Spring Boot.</p>
                            <div class="flex flex-wrap gap-2">
                            <span class="caracteristica-tag tag-framework">Controlador</span>
                                <span class="caracteristica-tag tag-framework">Modelo</span>
                                <span class="caracteristica-tag tag-framework">Repositorio</span>
                                <span class="caracteristica-tag tag-framework">Servicio</span>
                                <span class="caracteristica-tag tag-framework">REST APIs</span>
                            </div>
                        </div>


                    </div>
                </div>

                <!-- Información adicional (aparece cuando se selecciona un tipo) -->
                <div id="info-exportacion" class="hidden mb-6 p-4 rounded-lg bg-blue-500 bg-opacity-10 border border-blue-500 border-opacity-30">
                    <div class="flex items-start gap-3">
                        <svg class="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,17A1.5,1.5 0 0,1 10.5,15.5A1.5,1.5 0 0,1 12,14A1.5,1.5 0 0,1 13.5,15.5A1.5,1.5 0 0,1 12,17M12,10.5A1.5,1.5 0 0,1 10.5,9A1.5,1.5 0 0,1 12,7.5A1.5,1.5 0 0,1 13.5,9A1.5,1.5 0 0,1 12,10.5Z"/>
                        </svg>
                        <div id="info-content" class="text-sm modal-exportacion-card-desc">
                            <!-- Contenido dinámico según el tipo seleccionado -->
                        </div>
                    </div>
                </div>

                <!-- Botones de acción -->
                <div class="flex justify-end gap-3">
                    <button id="cancelar-exportacion" class="px-6 py-2 rounded-lg modal-btn-cancelar-exportacion">
                        Cancelar
                    </button>
                    <button id="confirmar-exportacion" class="px-6 py-2 rounded-lg modal-btn-exportar" disabled>
                        <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                        </svg>
                        Exportar Proyecto
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        setupModalExportacionEventListeners(modal);
    }

    function setupModalExportacionEventListeners(modal) {
        let tipoSeleccionado = null;

        modal.querySelector('#cerrar-modal-exportacion').addEventListener('click', () => {
            cerrarModal(modal);
        });

        modal.querySelector('#cancelar-exportacion').addEventListener('click', () => {
            cerrarModal(modal);
        });

        // Cerrar modal al hacer clic fuera del contenido
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                cerrarModal(modal);
            }
        });

        // Selección de tipo de exportación
        modal.querySelectorAll('.tipo-exportacion').forEach(elemento => {
            elemento.addEventListener('click', () => {
                modal.querySelectorAll('.tipo-exportacion').forEach(el => {
                    el.classList.remove('selected');
                });

                elemento.classList.add('selected');
                tipoSeleccionado = elemento.dataset.tipo;

                mostrarInformacionTipo(tipoSeleccionado, modal);

                modal.querySelector('#confirmar-exportacion').disabled = false;
                modal.querySelector('#confirmar-exportacion').textContent = getTextoBotonExportar(tipoSeleccionado);
            });
        });

        // Botón de exportar con la lógica de exportación correspondiente
        modal.querySelector('#confirmar-exportacion').addEventListener('click', () => {
            if (tipoSeleccionado) {
                // console.log(`Exportando como: ${tipoSeleccionado}`);

                const nombreProyecto = obtenerNombreProyecto();

                let opciones = {};

                switch (tipoSeleccionado) {
                    case 'png':
                        opciones = {
                            filename: `${nombreProyecto}-diagrama`,
                            scale: 2,
                            background: document.body.classList.contains('light') ? '#ffffff' : '#1f2937',
                            onComplete: (dataUrl) => {
                                // console.log('Exportación PNG completada');
                                mostrarNotificacionExito('Diagrama exportado como PNG correctamente');
                            },
                            onError: (error) => {
                                console.error('Error en exportación PNG:', error);
                                mostrarNotificacionError('Error al exportar diagrama: ' + error.message);
                            }
                        };
                        break;

                    case 'sql':
                        opciones = {
                            proyectoId: obtenerIdProyecto(),
                            filename: `${nombreProyecto}-sql`,
                            nombreArchivo: `${nombreProyecto}.sql`,
                            dialect: 'mysql',
                            includeDrops: true,
                            includeComments: true,
                            onComplete: (script) => {
                                // console.log('Exportación SQL completada');
                                mostrarNotificacionSQLExito(`🗄️ Script SQL generado exitosamente para "${nombreProyecto}"`, 'Base de datos MySQL lista para ejecutar');
                            },
                            onError: (error) => {
                                console.error('Error en exportación SQL:', error);
                                mostrarNotificacionSQLError('❌ Error al generar script SQL', error.message || 'Error desconocido al procesar las tablas');
                            }
                        };
                        break;

                    case 'springboot':
                        opciones = {
                            proyectoId: obtenerIdProyecto(),
                            filename: `${nombreProyecto}`,
                            nombreArchivo: `${nombreProyecto}.zip`,
                            packageName: `com.example.${nombreProyecto.toLowerCase().replace(/[^a-zA-Z0-9]/g, '')}`,
                            includeTests: true,
                            springBootVersion: '3.1.0',
                            onComplete: (zipFile) => {
                                // console.log('Exportación Spring Boot completada');
                                mostrarNotificacionSpringBootExito(`🚀 Proyecto Spring Boot "${nombreProyecto}" generado`, 'ZIP descargado con entidades JPA y repositorios');
                            },
                            onError: (error) => {
                                console.error('Error en exportación Spring Boot:', error);
                                mostrarNotificacionSpringBootError('⚠️ Error al generar proyecto Spring Boot', error.message || 'Error al crear el archivo ZIP');
                            }
                        };
                        break;

                    // Para los tipos no implementados
                    case 'postman':
                    case 'laravel':
                    case 'arquitectura':
                        alert(`Funcionalidad de exportación ${tipoSeleccionado.toUpperCase()} será implementada próximamente.`);
                        return;
                }

                // Usar el export manager para exportar
                if (window.exportManager && window.exportManager.export) {
                    const resultado = window.exportManager.export(tipoSeleccionado, opciones);

                    if (resultado) {
                        cerrarModal(modal);
                    } else {
                        const funcExport = window[`exportarDiagrama${tipoSeleccionado.toUpperCase()}`];

                        if (typeof funcExport === 'function') {
                            funcExport(opciones);
                            cerrarModal(modal);
                        } else {
                            mostrarNotificacionError(`Módulo de exportación ${tipoSeleccionado.toUpperCase()} no encontrado`);
                        }
                    }
                } else {
                    switch (tipoSeleccionado) {
                        case 'png':
                            if (typeof window.exportarDiagramaPNG === 'function') {
                                window.exportarDiagramaPNG(opciones);
                                cerrarModal(modal);
                            } else {
                                mostrarNotificacionError('Módulo de exportación PNG no encontrado');
                            }
                            break;

                        case 'sql':
                            if (typeof window.exportarDiagramaSQL === 'function') {
                                window.exportarDiagramaSQL(opciones);
                                cerrarModal(modal);
                            } else {
                                mostrarNotificacionError('Módulo de exportación SQL no encontrado');
                            }
                            break;

                        case 'springboot':
                            if (typeof window.exportarSpringBoot === 'function') {
                                window.exportarSpringBoot(opciones);
                                cerrarModal(modal);
                            } else {
                                mostrarNotificacionError('Módulo de exportación Spring Boot no encontrado');
                            }
                            break;

                        default:
                            mostrarNotificacionError(`Formato de exportación ${tipoSeleccionado} no implementado`);
                            break;
                    }
                }
            }
        });
    }

    function mostrarInformacionTipo(tipo, modal) {
        const infoContainer = modal.querySelector('#info-exportacion');
        const infoContent = modal.querySelector('#info-content');

        const informacion = {
            // png: `
            //     <div>
            //         <p class="font-medium text-blue-300 mb-2">Exportación como imagen PNG</p>
            //         <ul class="list-disc list-inside space-y-1 text-sm">
            //             <li>Formato: PNG con transparencia</li>
            //             <li>Uso: Documentación, presentaciones, reportes</li>
            //         </ul>
            //     </div>
            // `,
            sql: `
                <div>
                    <p class="font-medium text-blue-300 mb-2">Script SQL completo</p>
                    <ul class="list-disc list-inside space-y-1 text-sm">
                        <li>Incluye: CREATE TABLE, SCRIPT</li>
                        <li>Compatible: MySQL, PostgreSQL, SQLite</li>
                        <li>Relaciones: Foreign Keys</li>
                        <li>Formato: Archivo .sql listo y completo</li>
                    </ul>
                </div>
            `,
       
            springboot: `
                <div>
                    <p class="font-medium text-blue-300 mb-2">Proyecto Spring Boot completo</p>
                    <ul class="list-disc list-inside space-y-1 text-sm">
                        <li>Controladores: REST controllers para CRUD</li>
                        <li>Modelos: JPA entities con relaciones</li>
                        <li>Repositorios: Spring Data JPA repositories</li>
                        <li>Servicios: Logica services</li>
                    </ul>
                </div>
            `,
            // laravel: `
            //     <div>
            //         <p class="font-medium text-blue-300 mb-2">Proyecto Laravel completo</p>
            //         <ul class="list-disc list-inside space-y-1 text-sm">
            //             <li>Modelos: Eloquent models</li>
            //             <li>Migraciones: Database migrations</li>
            //             <li>Controladores: Resource controllers</li>
            //             <li>Rutas: API routes definidas</li>
            //         </ul>
            //     </div>
            // `,
        };

        infoContent.innerHTML = informacion[tipo] || '';
        infoContainer.classList.remove('hidden');
    }

    function getTextoBotonExportar(tipo) {
        const textos = {
            png: 'Exportar como PNG',
            sql: 'Generar Script SQL',
            postman: 'Crear Colección Postman',
            springboot: 'Generar Proyecto Spring Boot',
            laravel: 'Generar Proyecto Laravel',
            arquitectura: 'Crear Documentación'
        };
        return textos[tipo] || 'Exportar Proyecto';
    }

    function cerrarModal(modal) {
        modal.style.animation = 'fadeOut 0.2s ease-out forwards';
        setTimeout(() => {
            document.body.removeChild(modal);
        }, 200);
    }

    // Función para obtener el nombre del proyecto actual
    function obtenerNombreProyecto() {
        try {
            if (window.proyectoData && window.proyectoData.nombre) {
                return window.proyectoData.nombre;
            }

            if (window.proyecto && window.proyecto.nombre) {
                return window.proyecto.nombre;
            }

            const titulo = document.querySelector('h1.proyecto-titulo');
            if (titulo) {
                return titulo.textContent.trim();
            }

            return 'diagrama-sql';
        } catch (error) {
            console.error('Error al obtener nombre del proyecto:', error);
            return 'diagrama-sql';
        }
    }

    // Función para obtener el ID del proyecto actual
    function obtenerIdProyecto() {
        try {
            if (window.proyectoData && window.proyectoData.id) {
                return window.proyectoData.id;
            }

            if (window.proyecto && window.proyecto.id) {
                return window.proyecto.id;
            }

            const urlParts = window.location.pathname.split('/');
            const createIndex = urlParts.indexOf('create');
            if (createIndex !== -1 && urlParts[createIndex + 1]) {
                return urlParts[createIndex + 1];
            }

            const elementoProyecto = document.querySelector('[data-proyecto-id]');
            if (elementoProyecto) {
                return elementoProyecto.getAttribute('data-proyecto-id');
            }

            console.warn('No se pudo obtener el ID del proyecto');
            return null;
        } catch (error) {
            console.error('Error al obtener ID del proyecto:', error);
            return null;
        }
    }

    // Funciones para mostrar notificaciones
    function mostrarNotificacionExito(mensaje) {
        if (typeof window.mostrarNotificacion === 'function') {
            window.mostrarNotificacion(mensaje, 'success');
        } else {
            alert(mensaje);
        }
    }

    function mostrarNotificacionError(mensaje) {
        if (typeof window.mostrarNotificacion === 'function') {
            window.mostrarNotificacion(mensaje, 'error');
        } else {
            alert('Error: ' + mensaje);
        }
    }

    // Notificaciones personalizadas para SQL
    function mostrarNotificacionSQLExito(titulo, descripcion) {
        const notification = document.createElement('div');
        notification.className = 'fixed z-50 max-w-sm px-6 py-4 text-white transition-all duration-300 transform translate-x-full rounded-lg shadow-2xl opacity-0 top-4 right-4 bg-gradient-to-r from-green-500 to-emerald-600';
        notification.innerHTML = `
            <div class="flex items-start gap-3">
                <div class="flex-shrink-0 w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                    <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12,3C7.58,3 4,4.79 4,7C4,9.21 7.58,11 12,11C16.42,11 20,9.21 20,7C20,4.79 16.42,3 12,3M4,9V12C4,14.21 7.58,16 12,16C16.42,16 20,14.21 20,12V9C20,11.21 16.42,13 12,13C7.58,13 4,11.21 4,9M4,14V17C4,19.21 7.58,21 12,21C16.42,21 20,19.21 20,17V14C20,16.21 16.42,18 12,18C7.58,18 4,16.21 4,14Z"/>
                    </svg>
                </div>
                <div class="flex-1 min-w-0">
                    <p class="font-semibold text-sm leading-tight">${titulo}</p>
                    <p class="text-xs mt-1 opacity-90">${descripcion}</p>
                </div>
            </div>
        `;

        document.body.appendChild(notification);
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateX(0)';
        }, 100);

        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(full)';
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 5000);
    }

    function mostrarNotificacionSQLError(titulo, descripcion) {
        const notification = document.createElement('div');
        notification.className = 'fixed z-50 max-w-sm px-6 py-4 text-white transition-all duration-300 transform translate-x-full rounded-lg shadow-2xl opacity-0 top-4 right-4 bg-gradient-to-r from-red-500 to-red-600';
        notification.innerHTML = `
            <div class="flex items-start gap-3">
                <div class="flex-shrink-0 w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                    <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12,3C7.58,3 4,4.79 4,7C4,9.21 7.58,11 12,11C16.42,11 20,9.21 20,7C20,4.79 16.42,3 12,3M4,9V12C4,14.21 7.58,16 12,16C16.42,16 20,14.21 20,12V9C20,11.21 16.42,13 12,13C7.58,13 4,11.21 4,9M4,14V17C4,19.21 7.58,21 12,21C16.42,21 20,19.21 20,17V14C20,16.21 16.42,18 12,18C7.58,18 4,16.21 4,14Z"/>
                    </svg>
                </div>
                <div class="flex-1 min-w-0">
                    <p class="font-semibold text-sm leading-tight">${titulo}</p>
                    <p class="text-xs mt-1 opacity-90">${descripcion}</p>
                </div>
            </div>
        `;

        document.body.appendChild(notification);
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateX(0)';
        }, 100);

        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(full)';
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 6000);
    }

    // Notificaciones personalizadas para Spring Boot
    function mostrarNotificacionSpringBootExito(titulo, descripcion) {
        const notification = document.createElement('div');
        notification.className = 'fixed z-50 max-w-sm px-6 py-4 text-white transition-all duration-300 transform translate-x-full rounded-lg shadow-2xl opacity-0 top-4 right-4 bg-gradient-to-r from-green-500 to-green-600';
        notification.innerHTML = `
            <div class="flex items-start gap-3">
                <div class="flex-shrink-0 w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                    <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M20.205 16.392c-2.469 3.289-7.741 2.179-11.122 2.338 0 0-.599.034-1.201.133 0 0 .228-.097.519-.198 2.374-.821 3.496-.986 4.939-1.727 2.71-1.388 5.408-4.413 5.957-7.555-1.032 3.022-4.17 5.623-7.027 6.679-1.955.722-5.492 1.424-5.493 1.424a5.28 5.28 0 0 1-.143-.076c-2.405-1.17-2.475-6.38 1.894-8.059 1.916-.736 3.747-.332 5.818-.825 2.208-.525 4.766-2.18 5.805-4.344 1.165 3.458 2.565 8.866.054 11.21z"/>
                    </svg>
                </div>
                <div class="flex-1 min-w-0">
                    <p class="font-semibold text-sm leading-tight">${titulo}</p>
                    <p class="text-xs mt-1 opacity-90">${descripcion}</p>
                </div>
            </div>
        `;

        document.body.appendChild(notification);
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateX(0)';
        }, 100);

        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(full)';
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 5000);
    }

    function mostrarNotificacionSpringBootError(titulo, descripcion) {
        const notification = document.createElement('div');
        notification.className = 'fixed z-50 max-w-sm px-6 py-4 text-white transition-all duration-300 transform translate-x-full rounded-lg shadow-2xl opacity-0 top-4 right-4 bg-gradient-to-r from-red-500 to-red-600';
        notification.innerHTML = `
            <div class="flex items-start gap-3">
                <div class="flex-shrink-0 w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                    <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M20.205 16.392c-2.469 3.289-7.741 2.179-11.122 2.338 0 0-.599.034-1.201.133 0 0 .228-.097.519-.198 2.374-.821 3.496-.986 4.939-1.727 2.71-1.388 5.408-4.413 5.957-7.555-1.032 3.022-4.17 5.623-7.027 6.679-1.955.722-5.492 1.424-5.493 1.424a5.28 5.28 0 0 1-.143-.076c-2.405-1.17-2.475-6.38 1.894-8.059 1.916-.736 3.747-.332 5.818-.825 2.208-.525 4.766-2.18 5.805-4.344 1.165 3.458 2.565 8.866.054 11.21z"/>
                    </svg>
                </div>
                <div class="flex-1 min-w-0">
                    <p class="font-semibold text-sm leading-tight">${titulo}</p>
                    <p class="text-xs mt-1 opacity-90">${descripcion}</p>
                </div>
            </div>
        `;

        document.body.appendChild(notification);
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateX(0)';
        }, 100);

        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(full)';
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 6000);
    }
});
