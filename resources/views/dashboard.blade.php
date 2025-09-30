@extends('panel')

@section('panza')
<div class="space-y-10">
    {{-- Encabezado con título y botón --}}
    <div class="flex items-center justify-between">
        <h2 class="text-xl font-semibold tracking-tight text-black card-diagrama-titulo dark:text-zinc-100">
            Mis Diagramas SQL
        </h2>
        <div class="flex items-center gap-4">
            <div class="flex items-center gap-2 text-sm text-black dark:text-zinc-400">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
                </svg>
                <span id="contador-header">{{ $proyectosPropios->count() }} proyecto(s)</span>
            </div>
            {{-- Botón Nuevo Proyecto --}}
            <a href="{{ route('diagramador.create') }}">
                <button class="btn-base btn-primary btn-rounded">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path d="M12 4v16m8-8H4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    Nuevo Diagrama
                </button>
            </a>
        </div>
    </div>

    {{-- Proyectos del Usuario --}}
    @if(count($proyectosPropios) > 0)
    <div class="space-y-6">
        <div class="flex items-center gap-3">
            <div class="flex-shrink-0">
                <div class="flex items-center justify-center w-8 h-8 rounded-lg shadow-lg bg-gradient-to-r from-blue-500 to-indigo-600">
                    <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
                    </svg>
                </div>
            </div>
            <div>
                <h3 class="text-lg font-semibold text-black dark:text-zinc-100">Mis Proyectos</h3>
                <p class="text-sm text-black dark:text-zinc-400"><span id="contador-seccion">{{ count($proyectosPropios) }} diagrama(s)</span> creado(s) por ti</p>
            </div>
        </div>

        <div class="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            @foreach($proyectosPropios as $proyecto)
            <div id="proyecto-card-{{ $proyecto->id }}" class="relative p-0 overflow-hidden transition-all duration-300 border shadow-lg group rounded-3xl border-zinc-200 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-blue-900/20 dark:via-indigo-900/20 dark:to-purple-900/20 hover:shadow-2xl hover:scale-105 dark:border-zinc-700">
                {{-- Header del proyecto con preview simulado --}}
                <div class="relative w-full h-32 overflow-hidden cursor-pointer" onclick="window.location.href='{{ route('diagramador.create.edit', $proyecto->id) }}'">
                    {{-- Patrón de diagrama simulado --}}
                    <div class="absolute inset-0 bg-gradient-to-br from-blue-400/20 via-indigo-400/20 to-purple-400/20"></div>
                    <div class="absolute inset-0 bg-grid-pattern opacity-10"></div>

                    {{-- Indicadores simulados de tablas --}}
                    <div class="absolute w-8 h-6 border rounded top-4 left-4 bg-blue-500/30 border-blue-500/50"></div>
                    <div class="absolute w-6 h-8 border rounded top-4 right-4 bg-indigo-500/30 border-indigo-500/50"></div>
                    <div class="absolute w-10 h-5 border rounded bottom-4 left-6 bg-purple-500/30 border-purple-500/50"></div>

                    {{-- Botón de eliminación --}}
                    <button onclick="event.stopPropagation(); mostrarModalEliminar({{ $proyecto->id }}, '{{ $proyecto->nombre }}')"
                            class="absolute z-10 flex items-center justify-center p-2 text-white transition bg-red-500 rounded-full shadow-lg opacity-0 right-3 top-3 hover:bg-red-600 group-hover:opacity-100">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                        </svg>
                    </button>

                    {{-- Badge de propietario --}}
                    <div class="absolute top-3 left-3" onclick="event.stopPropagation()">
                        <span class="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-white rounded-full bg-gradient-to-r from-green-500 to-emerald-600">
                            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                            </svg>
                            Propietario
                        </span>
                    </div>
                </div>

                {{-- Contenido de la tarjeta --}}
                <div class="flex flex-col gap-2 px-4 py-4">
                    <h4 class="text-base font-bold text-black truncate dark:text-zinc-100">{{ $proyecto->nombre }}</h4>

                    <p class="flex items-center gap-1 text-xs text-black dark:text-zinc-400">
                        <svg class="w-3 h-3 stroke-black dark:stroke-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                        Actualizado {{ $proyecto->updated_at->diffForHumans() }}
                    </p>

                    {{-- Estadísticas del proyecto --}}
                    <div class="flex items-center justify-between mb-4 text-xs text-black dark:text-zinc-400">
                        <span class="flex items-center gap-1">
                            <svg class="w-3 h-3 stroke-black dark:stroke-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
                            </svg>
                            {{ $proyecto->total_tablas ?? 0 }} tablas
                        </span>
                        <span class="flex items-center gap-1">
                            <svg class="w-3 h-3 stroke-black dark:stroke-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                            </svg>
                            {{ $proyecto->total_atributos ?? 0 }} atributos
                        </span>
                    </div>

                    {{-- Botones de acción estilo compartidos --}}
                    <div class="flex flex-col gap-2">
                        {{-- Primera fila: Descargas --}}
                        {{-- <div class="flex gap-2">
                            <button onclick="descargarDiagrama({{ $proyecto->id }}, 'fisico')"
                                    class="flex-1 btn-base btn-success btn-sm">
                                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                                </svg>
                                Físico
                            </button>
                            <button onclick="descargarDiagrama({{ $proyecto->id }}, 'logico')"
                                    class="flex-1 btn-base btn-warning btn-sm">
                                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                                </svg>
                                Lógico
                            </button>
                        </div> --}}

                        {{-- Segunda fila: Acciones --}}
                        <div class="flex gap-2">
                            <a href="{{ route('diagramador.create.edit', $proyecto->id) }}" class="flex-1">
                                <button class="btn-base btn-secondary btn-sm btn-full">
                                    <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.477 0 8.268 2.943 9.542 7-1.274 4.057-5.065 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                                    </svg>
                                    Visualizar
                                </button>
                            </a>
                            <button onclick="mostrarModalCompartir({{ $proyecto->id }}, '{{ $proyecto->nombre }}')"
                                    class="flex-1 btn-base btn-primary btn-sm">
                                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z"></path>
                                </svg>
                                Compartir
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            @endforeach
        </div>
    </div>
    @else
    {{-- Estado vacío cuando no hay proyectos --}}
    <div class="py-20 text-center">
        <div class="mb-8">
            <div class="flex items-center justify-center w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-r from-blue-200 to-indigo-300 dark:from-blue-800 dark:to-indigo-900">
                <svg class="w-12 h-12 stroke-black dark:stroke-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
                </svg>
            </div>
            <h3 class="mb-2 text-xl font-semibold text-black dark:text-zinc-300">¡Comienza tu primer diagrama!</h3>
            <p class="max-w-md mx-auto mb-8 text-black dark:text-zinc-400">
                Aún no has creado ningún diagrama SQL. Haz clic en el botón de abajo para crear tu primer proyecto y comenzar a diseñar bases de datos increíbles.
            </p>
            <a href="{{ route('diagramador.create') }}">
                <button class="btn-base btn-primary btn-xl btn-rounded">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path d="M12 4v16m8-8H4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    Crear Mi Primer Diagrama
                </button>
            </a>
        </div>
    </div>
    @endif
</div>

{{-- Modal para eliminar proyecto --}}
<div id="modalEliminar" class="fixed inset-0 z-50 items-center justify-center hidden bg-black bg-opacity-50" onclick="cerrarModalAlHacerClicFuera(event, 'modalEliminar')">
    <div class="w-full max-w-md p-6 mx-4 bg-white rounded-lg shadow-xl dark:bg-zinc-800" onclick="event.stopPropagation()">
        <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-semibold text-black dark:text-zinc-100">
                Eliminar Proyecto
            </h3>
            <button onclick="cerrarModalEliminar()" class="text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
            </button>
        </div>

        <div class="mb-6">
            <p class="text-black dark:text-zinc-400">
                ¿Estás seguro de que deseas eliminar el proyecto <strong id="nombreProyectoEliminar" class="text-black dark:text-zinc-100"></strong>?
            </p>
            <p class="mt-2 text-sm text-red-600 dark:text-red-400">
                Esta acción no se puede deshacer y se eliminarán todas las tablas y relaciones asociadas.
            </p>
        </div>

        <div class="flex justify-end gap-3">
            <button onclick="cerrarModalEliminar()"
                    class="btn-base btn-secondary">
                Cancelar
            </button>
            <button onclick="confirmarEliminarProyecto()"
                    class="btn-base btn-danger">
                Eliminar Proyecto
            </button>
        </div>
    </div>
</div>

{{-- Modal Compacto para Compartir Proyecto --}}
<div id="modalCompartir" class="fixed inset-0 z-50 items-center justify-center hidden px-4" onclick="cerrarModalAlHacerClicFuera(event, 'modalCompartir')">
    <div class="w-full max-w-md mx-auto bg-white shadow-xl rounded-xl dark:bg-zinc-800" onclick="event.stopPropagation()">

        {{-- Header Simple --}}
        <div class="flex items-center justify-between p-4 border-b border-zinc-200 dark:border-zinc-700">
            <h3 class="text-lg font-semibold text-black dark:text-zinc-100">Compartir Proyecto</h3>
            <button onclick="cerrarModalCompartir()" class="text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
            </button>
        </div>

        {{-- Contenido Mejorado --}}
        <div class="p-6">
            {{-- Lista de colaboradores con estados en tiempo real --}}
            <div class="mb-6">
                <div class="flex items-center justify-between mb-4">
                    <h4 class="flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-zinc-100">
                        <div class="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                        Colaboradores
                    </h4>
                    <span id="colaboradoresCount" class="px-2 py-1 text-xs font-medium text-blue-800 bg-blue-100 rounded-full dark:bg-blue-900/50 dark:text-blue-300">
                        Cargando...
                    </span>
                </div>

                <div id="colaboradoresContainer" class="space-y-3 overflow-y-auto max-h-40 custom-scrollbar">
                    <div class="flex items-center justify-center p-8">
                        <div class="w-6 h-6 border-2 border-blue-500 rounded-full animate-spin border-t-transparent"></div>
                    </div>
                </div>
            </div>

            {{-- Separador elegante --}}
            <div class="relative mb-6">
                <div class="absolute inset-0 flex items-center">
                    <div class="w-full h-px bg-gradient-to-r from-transparent via-zinc-300 dark:via-zinc-600 to-transparent"></div>
                </div>
                <div class="relative flex justify-center">
                    <div class="flex items-center gap-2 px-4 py-1 text-sm font-medium bg-white dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                        </svg>
                        Invitar Colaborador
                    </div>
                </div>
            </div>

            {{-- Formulario mejorado --}}
            <form id="formCompartir" class="space-y-5">
                <div class="space-y-2">
                    <label class="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        <svg class="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"></path>
                        </svg>
                        Email del colaborador
                    </label>
                    <div class="relative">
                        <input type="email" id="emailInvitado" required
                               class="w-full px-4 py-3 text-sm transition-all duration-200 border-2 bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500"
                               placeholder="ejemplo@correo.com">
                        <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                            <svg class="w-5 h-5 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                            </svg>
                        </div>
                    </div>
                    <p class="flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
                        <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                        Se enviará una invitación automáticamente
                    </p>
                </div>

                <div class="flex gap-3 pt-2">
                    <button type="button" onclick="cerrarModalCompartir()"
                            class="flex-1 px-4 py-3 text-sm font-semibold transition-colors text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-700 rounded-xl hover:bg-zinc-200 dark:hover:bg-zinc-600">
                        Cancelar
                    </button>
                    <button type="submit" id="submitBtn"
                            class="flex items-center justify-center flex-1 gap-2 px-4 py-3 text-sm font-semibold text-white transition-all duration-200 shadow-lg bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl hover:from-blue-600 hover:to-indigo-700 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path>
                        </svg>
                        <span id="submitText">Enviar Invitación</span>
                    </button>
                </div>
            </form>
        </div>
    </div>
</div>{{-- Toast para notificaciones --}}
<div id="toast" class="fixed z-50 flex items-center gap-3 px-4 py-3 text-white transition-all duration-300 transform translate-x-full bg-green-600 rounded-lg shadow-lg opacity-0 top-4 right-4">
    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
    </svg>
    <span id="toastMessage">Acción completada correctamente</span>
</div>

{{-- Modal para confirmar eliminación de colaborador --}}
<div id="modalEliminarColaborador" class="fixed inset-0 z-50 items-center justify-center hidden bg-black bg-opacity-50" onclick="cerrarModalAlHacerClicFuera(event, 'modalEliminarColaborador')">
    <div class="w-full max-w-md p-6 mx-4 bg-white rounded-lg shadow-xl dark:bg-zinc-800" onclick="event.stopPropagation()">
        <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-semibold text-black dark:text-zinc-100">
                Eliminar Colaborador
            </h3>
            <button onclick="cerrarModalEliminarColaborador()" class="text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
            </button>
        </div>

        <div class="mb-6">
            <p class="text-black dark:text-zinc-400">
                ¿Estás seguro de que deseas eliminar a <strong id="nombreColaboradorEliminar" class="text-black dark:text-zinc-100"></strong> de este proyecto?
            </p>
            <p class="mt-2 text-sm text-red-600 dark:text-red-400">
                El colaborador perderá acceso inmediatamente y ya no podrá editar el proyecto.
            </p>
        </div>

        <div class="flex justify-end gap-3">
            <button onclick="cerrarModalEliminarColaborador()"
                    class="btn-base btn-secondary">
                Cancelar
            </button>
            <button onclick="confirmarEliminarColaborador()"
                    class="btn-base btn-danger">
                Eliminar Colaborador
            </button>
        </div>
    </div>
</div>

<script>
let proyectoAEliminar = null;
let proyectoACompartir = null;
let colaboradorAEliminar = null;
let proyectoColaborador = null;

// Funciones para modal de eliminar
function mostrarModalEliminar(proyectoId, nombreProyecto) {
    proyectoAEliminar = proyectoId;
    document.getElementById('nombreProyectoEliminar').textContent = nombreProyecto;
    document.getElementById('modalEliminar').classList.remove('hidden');
    document.getElementById('modalEliminar').classList.add('flex');
}

function cerrarModalEliminar() {
    document.getElementById('modalEliminar').classList.add('hidden');
    document.getElementById('modalEliminar').classList.remove('flex');
    // Solo limpiar la variable después de cerrar el modal
    proyectoAEliminar = null;
}

function confirmarEliminarProyecto() {
    if (proyectoAEliminar) {
        // Guardar el ID antes de que se pueda perder
        const proyectoId = proyectoAEliminar;

        // Mostrar estado de carga
        mostrarToast('Eliminando proyecto...', 'info');

        // Realizar petición AJAX para eliminar
        fetch(`/diagramador/${proyectoId}`, {
            method: 'DELETE',
            headers: {
                'X-CSRF-TOKEN': '{{ csrf_token() }}',
                'Content-Type': 'application/json'
            }
        })
        .then(response => response.json())
        .then(data => {
            // Cerrar modal DESPUÉS del éxito
            if (data.success) {
                mostrarToast('🎉 Proyecto eliminado correctamente', 'success');

                // Eliminar la card con animación suave usando el ID guardado
                eliminarCardProyecto(proyectoId);

                // Actualizar contador de proyectos
                actualizarContadorProyectos(-1);

                // Cerrar modal después de iniciar la eliminación
                cerrarModalEliminar();
            } else {
                mostrarToast('⚠️ Error al eliminar el proyecto', 'error');
                cerrarModalEliminar();
            }
        })
        .catch(error => {
            mostrarToast('😓 Error al eliminar el proyecto', 'error');
            console.error('Error:', error);
            cerrarModalEliminar();
        });
    }
}

// Función para eliminar card de proyecto con animación
function eliminarCardProyecto(proyectoId) {
    if (!proyectoId || proyectoId === null || proyectoId === undefined) {
        console.error('ID de proyecto inválido:', proyectoId);
        return;
    }

    const card = document.getElementById(`proyecto-card-${proyectoId}`);

    if (card) {
        // Agregar clase de animación
        card.classList.add('proyecto-eliminando');

        // Animación de salida más suave
        card.style.transform = 'scale(0.8)';
        card.style.opacity = '0';
        card.style.transition = 'all 0.5s ease-out';
        card.style.pointerEvents = 'none';

        // Remover del DOM después de la animación
        setTimeout(() => {
            if (card && card.parentNode) {
                card.remove();
            }

            // Verificar si no quedan proyectos para mostrar estado vacío
            verificarEstadoVacio();
        }, 500);
    } else {
        console.warn(`No se encontró la card del proyecto ${proyectoId}`);
        // Intentar verificar estado vacío de todas formas
        setTimeout(() => verificarEstadoVacio(), 100);
    }
}// Función para actualizar el contador de proyectos
function actualizarContadorProyectos(cambio) {
    // Buscar y actualizar el contador del header
    const contadorHeader = document.getElementById('contador-header');
    if (contadorHeader) {
        const textoActual = contadorHeader.textContent || contadorHeader.innerText;
        const match = textoActual.match(/(\d+)\s*proyecto/);

        if (match && match[1]) {
            const numeroActual = parseInt(match[1]);
            const nuevoNumero = Math.max(0, numeroActual + cambio);
            contadorHeader.textContent = `${nuevoNumero} proyecto(s)`;
        } else {
            contadorHeader.textContent = `0 proyecto(s)`;
        }
    }

    // Buscar y actualizar el contador de la sección
    const contadorSeccion = document.getElementById('contador-seccion');
    if (contadorSeccion) {
        const textoActual = contadorSeccion.textContent || contadorSeccion.innerText;
        const match = textoActual.match(/(\d+)\s*diagrama/);

        if (match && match[1]) {
            const numeroActual = parseInt(match[1]);
            const nuevoNumero = Math.max(0, numeroActual + cambio);
            contadorSeccion.textContent = `${nuevoNumero} diagrama(s)`;
        } else {
            contadorSeccion.textContent = `0 diagrama(s)`;
        }
    }

    console.log('Contadores actualizados:', {
        header: contadorHeader?.textContent,
        seccion: contadorSeccion?.textContent
    });
}

// Función para verificar y mostrar estado vacío si no hay proyectos
function verificarEstadoVacio() {
    const grid = document.querySelector('.grid.gap-6');
    if (!grid) {
        console.warn('No se encontró el grid de proyectos');
        return;
    }

    const proyectoCards = grid.querySelectorAll('[id^="proyecto-card-"]');

    if (proyectoCards.length === 0) {
        // Crear y mostrar estado vacío
        const estadoVacio = `
            <div class="py-20 text-center col-span-full estado-vacio">
                <div class="mb-8">
                    <div class="flex items-center justify-center w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-r from-blue-200 to-indigo-300 dark:from-blue-800 dark:to-indigo-900">
                        <svg class="w-12 h-12 stroke-black dark:stroke-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 13h6m-3-3v6m5 5H7a3 3 0 01-3-3V7a3 3 0 013-3h5l2 2h1a3 3 0 013 3v8a3 3 0 01-3 3z"></path>
                        </svg>
                    </div>
                    <h3 class="mb-2 text-xl font-semibold text-black dark:text-zinc-300">¡Comienza tu primer diagrama!</h3>
                    <p class="max-w-md mx-auto mb-8 text-black dark:text-zinc-400">
                        Aún no has creado ningún diagrama SQL. Haz clic en el botón de abajo para crear tu primer proyecto y comenzar a diseñar bases de datos increíbles.
                    </p>
                    <a href="{{ route('diagramador.create') }}">
                        <button class="btn-base btn-primary btn-xl btn-rounded">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
                            </svg>
                            <span>Crear Nuevo Proyecto</span>
                        </button>
                    </a>
                </div>
            </div>
        `;

        // Reemplazar el contenido del grid con animación
        grid.style.opacity = '0.5';
        setTimeout(() => {
            grid.innerHTML = estadoVacio;
            grid.style.opacity = '1';
            grid.style.transition = 'opacity 0.3s ease';
        }, 200);

        // Actualizar el contador a 0
        actualizarContadorProyectos(-999); // Número grande para forzar a 0
    }
}

// Funciones para modal de eliminar colaborador
function mostrarModalEliminarColaborador(proyectoId, colaboradorId, nombreColaborador) {
    proyectoColaborador = proyectoId;
    colaboradorAEliminar = colaboradorId;
    document.getElementById('nombreColaboradorEliminar').textContent = nombreColaborador;
    document.getElementById('modalEliminarColaborador').classList.remove('hidden');
    document.getElementById('modalEliminarColaborador').classList.add('flex');
}

function cerrarModalEliminarColaborador() {
    document.getElementById('modalEliminarColaborador').classList.add('hidden');
    document.getElementById('modalEliminarColaborador').classList.remove('flex');
    colaboradorAEliminar = null;
    proyectoColaborador = null;
}

function confirmarEliminarColaborador() {
    if (colaboradorAEliminar && proyectoColaborador) {
        // Mostrar loading
        mostrarToast('Eliminando colaborador...', 'info');

        fetch(`/diagramador/${proyectoColaborador}/colaborador/${colaboradorAEliminar}`, {
            method: 'DELETE',
            headers: {
                'X-CSRF-TOKEN': '{{ csrf_token() }}',
                'Content-Type': 'application/json'
            }
        })
        .then(response => response.json())
        .then(data => {
            cerrarModalEliminarColaborador();
            if (data.success) {
                mostrarToast('🎉 Colaborador eliminado correctamente', 'success');
                cargarColaboradores(proyectoColaborador); // Recargar la lista
            } else {
                mostrarToast('⚠️ ' + (data.message || 'Error al eliminar colaborador'), 'error');
            }
        })
        .catch(error => {
            cerrarModalEliminarColaborador();
            mostrarToast('😓 Error de conexión. Inténtalo nuevamente', 'error');
            console.error('Error:', error);
        });
    }
}

// Función para cerrar modales al hacer clic fuera
function cerrarModalAlHacerClicFuera(event, modalId) {
    if (event.target === event.currentTarget) {
        if (modalId === 'modalEliminar') {
            cerrarModalEliminar();
        } else if (modalId === 'modalCompartir') {
            cerrarModalCompartir();
        } else if (modalId === 'modalEliminarColaborador') {
            cerrarModalEliminarColaborador();
        }
    }
}

// Función para cargar colaboradores con estados en tiempo real
function cargarColaboradores(proyectoId) {
    const container = document.getElementById('colaboradoresContainer');
    const countBadge = document.getElementById('colaboradoresCount');

    fetch(`/diagramador/${proyectoId}/colaboradores`, {
        headers: { 'X-CSRF-TOKEN': '{{ csrf_token() }}' }
    })
    .then(response => response.json())
    .then(data => {
        if (data.success && data.colaboradores && data.colaboradores.length > 0) {
            countBadge.textContent = `${data.colaboradores.length} colaborador${data.colaboradores.length > 1 ? 'es' : ''}`;

            container.innerHTML = data.colaboradores.map(colaborador => {
                // Determinar estado de la invitación
                const estado = colaborador.pivot ? colaborador.pivot.estado : 'activo';
                const isActivo = estado === 'activo';
                const isPendiente = estado === 'pendiente';

                // Colores y estados
                const statusInfo = {
                    activo: { color: 'emerald', text: 'Activo', icon: '✓' },
                    pendiente: { color: 'amber', text: 'Pendiente', icon: '⏳' },
                    rechazado: { color: 'red', text: 'Rechazado', icon: '✗' }
                };

                const status = statusInfo[estado] || statusInfo.activo;
                const avatarColors = ['blue', 'purple', 'green', 'orange', 'pink'];
                const colorIndex = colaborador.id % avatarColors.length;
                const avatarColor = avatarColors[colorIndex];

                // Obtener inicial del nombre o email de forma segura
                const inicial = (colaborador.name && colaborador.name.length > 0)
                    ? colaborador.name.charAt(0).toUpperCase()
                    : colaborador.email.charAt(0).toUpperCase();

                const nombreMostrar = colaborador.name || colaborador.email.split('@')[0];

                return `
                    <div class="flex items-center justify-between p-3 transition-all duration-200 border rounded-xl bg-gradient-to-r from-zinc-50 to-zinc-100 dark:from-zinc-800 dark:to-zinc-700 border-zinc-200 dark:border-zinc-600 hover:shadow-md">
                        <div class="flex items-center gap-3">
                            <div class="relative">
                                <div class="w-10 h-10 bg-gradient-to-br from-${avatarColor}-400 to-${avatarColor}-600 rounded-xl flex items-center justify-center text-white text-sm font-bold shadow-lg">
                                    ${inicial}
                                </div>
                                <div class="absolute -bottom-1 -right-1 w-5 h-5 bg-${status.color}-500 rounded-full flex items-center justify-center text-xs text-white font-bold border-2 border-white dark:border-zinc-800">
                                    ${status.icon}
                                </div>
                            </div>
                            <div class="flex-1">
                                <div class="flex items-center gap-2 mb-1">
                                    <h5 class="text-sm font-bold text-zinc-900 dark:text-zinc-100">${nombreMostrar}</h5>
                                    <span class="px-2 py-0.5 text-xs font-medium bg-${status.color}-100 dark:bg-${status.color}-900/30 text-${status.color}-800 dark:text-${status.color}-300 rounded-full">
                                        ${status.text}
                                    </span>
                                </div>
                                <p class="text-xs truncate text-zinc-600 dark:text-zinc-400">${colaborador.email}</p>
                                ${isPendiente ? '<p class="mt-1 text-xs text-amber-600 dark:text-amber-400">⏰ Esperando aceptación</p>' : ''}
                            </div>
                        </div>
                        <button onclick="eliminarColaborador(${proyectoId}, ${colaborador.id})"
                                class="flex items-center justify-center w-8 h-8 text-red-500 transition-colors rounded-lg hover:text-red-700 hover:bg-red-100 dark:hover:bg-red-900/30"
                                title="Eliminar colaborador">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                            </svg>
                        </button>
                    </div>
                `;
            }).join('');

        } else {
            countBadge.textContent = 'Sin colaboradores';
            container.innerHTML = `
                <div class="flex flex-col items-center justify-center p-8 text-center border-2 border-dashed bg-gradient-to-br from-zinc-50 to-zinc-100 dark:from-zinc-800 dark:to-zinc-700 rounded-xl border-zinc-300 dark:border-zinc-600">
                    <div class="flex items-center justify-center w-12 h-12 mb-3 rounded-full bg-zinc-200 dark:bg-zinc-600">
                        <svg class="w-6 h-6 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
                        </svg>
                    </div>
                    <h6 class="mb-1 text-sm font-semibold text-zinc-600 dark:text-zinc-400">Sin colaboradores</h6>
                    <p class="text-xs text-zinc-500 dark:text-zinc-500">Invita a tu primer colaborador usando el formulario</p>
                </div>
            `;
        }
    })
    .catch(() => {
        countBadge.textContent = 'Error';
        container.innerHTML = `
            <div class="flex items-center justify-center p-6 text-center border border-red-200 bg-red-50 dark:bg-red-900/20 rounded-xl dark:border-red-800">
                <p class="flex items-center gap-2 text-sm text-red-600 dark:text-red-400">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.966-.833-2.732 0L3.732 16c-.77.833.192 2.5 1.732 2.5z"></path>
                    </svg>
                    Error al cargar colaboradores
                </p>
            </div>
        `;
    });
}

// Variables para tiempo real (declaradas una sola vez)
let colaboradoresInterval;
let modalAbierto = false;

// Función mejorada para mostrar modal con tiempo real
function mostrarModalCompartir(proyectoId, nombreProyecto) {
    proyectoACompartir = proyectoId;
    modalAbierto = true;

    document.getElementById('modalCompartir').classList.remove('hidden');
    document.getElementById('modalCompartir').classList.add('flex');

    // Cargar colaboradores inicial
    cargarColaboradores(proyectoId);

    // Actualización en tiempo real cada 5 segundos
    colaboradoresInterval = setInterval(() => {
        if (modalAbierto) {
            cargarColaboradores(proyectoId);
        }
    }, 5000);

    // Focus en email input
    setTimeout(() => {
        document.getElementById('emailInvitado')?.focus();
    }, 200);
}

// Función mejorada para cerrar modal
function cerrarModalCompartir() {
    modalAbierto = false;

    // Limpiar interval
    if (colaboradoresInterval) {
        clearInterval(colaboradoresInterval);
        colaboradoresInterval = null;
    }

    document.getElementById('modalCompartir').classList.add('hidden');
    document.getElementById('modalCompartir').classList.remove('flex');
    document.getElementById('formCompartir').reset();
    proyectoACompartir = null;

    // Resetear botón
    const submitBtn = document.getElementById('submitBtn');
    const submitText = document.getElementById('submitText');
    if (submitBtn && submitText) {
        submitBtn.disabled = false;
        submitText.innerHTML = `
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path>
            </svg>
            <span>Enviar Invitación</span>
        `;
    }
}

// Función mejorada para eliminar colaborador - Usar modal en lugar de confirm
function eliminarColaborador(proyectoId, colaboradorId) {
    // Obtener información del colaborador para mostrar en el modal
    fetch(`/diagramador/${proyectoId}/colaboradores`, {
        headers: { 'X-CSRF-TOKEN': '{{ csrf_token() }}' }
    })
    .then(response => response.json())
    .then(data => {
        if (data.success && data.colaboradores) {
            const colaborador = data.colaboradores.find(c => c.id === colaboradorId);
            const nombreColaborador = colaborador ? (colaborador.name || colaborador.email.split('@')[0]) : 'Usuario';

            // Mostrar modal de confirmación
            mostrarModalEliminarColaborador(proyectoId, colaboradorId, nombreColaborador);
        }
    })
    .catch(() => {
        // Si falla, usar nombre genérico
        mostrarModalEliminarColaborador(proyectoId, colaboradorId, 'Usuario');
    });
}

// Manejo mejorado del formulario con mejor UX
document.getElementById('formCompartir').addEventListener('submit', function(e) {
    e.preventDefault();

    const emailInvitado = document.getElementById('emailInvitado').value.trim();
    const submitBtn = document.getElementById('submitBtn');
    const submitText = document.getElementById('submitText');

    if (!emailInvitado) {
        mostrarToast('⚠️ Ingresa un email válido', 'error');
        document.getElementById('emailInvitado').focus();
        return;
    }

    // Validación básica de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailInvitado)) {
        mostrarToast('⚠️ Formato de email inválido', 'error');
        document.getElementById('emailInvitado').focus();
        return;
    }

    // Estado de carga
    submitBtn.disabled = true;

    // Cambiar solo el contenido del span, mantener la estructura
    const btnIcon = submitBtn.querySelector('svg');
    const btnText = submitBtn.querySelector('#submitText');

    // Guardar el SVG original
    const originalIcon = btnIcon.outerHTML;

    // Mostrar spinner
    btnIcon.outerHTML = `
        <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
    `;
    btnText.textContent = 'Enviando...';

    fetch('/diagramador/compartir', {
        method: 'POST',
        headers: {
            'X-CSRF-TOKEN': '{{ csrf_token() }}',
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            proyecto_id: proyectoACompartir,
            email_invitado: emailInvitado
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            mostrarToast('🎉 Invitación enviada correctamente', 'success');
            document.getElementById('emailInvitado').value = '';

            // Recargar colaboradores inmediatamente para mostrar estado "pendiente"
            setTimeout(() => {
                cargarColaboradores(proyectoACompartir);
            }, 1000);

            // Focus de vuelta en el input para más invitaciones
            setTimeout(() => {
                document.getElementById('emailInvitado')?.focus();
            }, 1500);
        } else {
            mostrarToast('⚠️ ' + (data.message || 'Error al enviar la invitación'), 'error');
        }
    })
    .catch(() => {
        mostrarToast('😓 Error de conexión. Inténtalo nuevamente', 'error');
    })
    .finally(() => {
        submitBtn.disabled = false;

        // Restaurar el botón al estado original
        const currentIcon = submitBtn.querySelector('svg');
        const currentText = submitBtn.querySelector('#submitText');

        // Restaurar icono original
        currentIcon.outerHTML = originalIcon;

        // Restaurar texto original
        currentText.textContent = 'Enviar Invitación';
    });
});

// Función para descargar diagramas
function descargarDiagrama(proyectoId, tipo) {
    mostrarToast(`Generando diagrama ${tipo}...`, 'info');

    fetch(`/diagramador/descargar/${proyectoId}/${tipo}`, {
        method: 'GET',
        headers: {
            'X-CSRF-TOKEN': '{{ csrf_token() }}'
        }
    })
    .then(response => {
        if (response.ok) {
            return response.blob();
        }
        throw new Error('Error al generar el diagrama');
    })
    .then(blob => {
        // Crear enlace de descarga
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `diagrama_${tipo}_${proyectoId}.png`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        mostrarToast(`Diagrama ${tipo} descargado`, 'success');
    })
    .catch(error => {
        mostrarToast('Error al descargar el diagrama', 'error');
        console.error('Error:', error);
    });
}

// Función para mostrar toast
function mostrarToast(mensaje, tipo = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');

    // Configurar colores según el tipo
    if (tipo === 'error') {
        toast.className = 'fixed z-50 flex items-center gap-3 px-4 py-3 text-white transition-all duration-300 transform bg-red-600 rounded-lg shadow-lg top-4 right-4 translate-x-full opacity-0';
    } else if (tipo === 'info') {
        toast.className = 'fixed z-50 flex items-center gap-3 px-4 py-3 text-white transition-all duration-300 transform bg-blue-600 rounded-lg shadow-lg top-4 right-4 translate-x-full opacity-0';
    } else {
        toast.className = 'fixed z-50 flex items-center gap-3 px-4 py-3 text-white transition-all duration-300 transform bg-green-600 rounded-lg shadow-lg top-4 right-4 translate-x-full opacity-0';
    }

    toastMessage.textContent = mensaje;

    // Mostrar toast
    setTimeout(() => {
        toast.classList.remove('translate-x-full', 'opacity-0');
    }, 100);

    // Ocultar toast después de 3 segundos
    setTimeout(() => {
        toast.classList.add('translate-x-full', 'opacity-0');
    }, 3000);
}
</script>

<style>
.bg-grid-pattern {
    background-image:
        linear-gradient(rgba(0,0,0,.05) 1px, transparent 1px),
        linear-gradient(90deg, rgba(0,0,0,.05) 1px, transparent 1px);
    background-size: 20px 20px;
}

/* Scrollbar personalizado para el modal */
.custom-scrollbar {
    scrollbar-width: thin;
    scrollbar-color: rgb(156 163 175) transparent;
}

.custom-scrollbar::-webkit-scrollbar {
    width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background-color: rgb(156 163 175);
    border-radius: 20px;
    border: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background-color: rgb(107 114 128);
}

/* Mejores estilos para modo claro */
body.light .custom-scrollbar::-webkit-scrollbar-thumb {
    background-color: rgb(209 213 219);
}

body.light .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background-color: rgb(156 163 175);
}

/* ========== ESTILOS ESPECÍFICOS PARA MODALES EN MODO CLARO ========== */

/* Modal Overlay - Modo Claro */
body.light #modalCompartir {
    background: rgba(0, 0, 0, 0.4) !important;
}

/* Modal Content - Modo Claro */
body.light #modalCompartir > div {
    background: #ffffff !important;
    border: 1px solid #e5e7eb !important;
    color: #1f2937 !important;
}

/* Modal Header - Modo Claro */
body.light #modalCompartir .border-zinc-200 {
    border-color: #e5e7eb !important;
}

body.light #modalCompartir h3 {
    color: #111827 !important;
}

body.light #modalCompartir button svg {
    color: #6b7280 !important;
}

body.light #modalCompartir button:hover svg {
    color: #374151 !important;
}

/* Sección de colaboradores - Modo Claro */
body.light #modalCompartir .section-title {
    color: #111827 !important;
}

body.light #modalCompartir .count-badge {
    background: #f3f4f6 !important;
    color: #1f2937 !important;
    border: 1px solid #d1d5db !important;
}

/* Lista de colaboradores - Modo Claro */
body.light #colaboradoresContainer > div {
    background: #f9fafb !important;
    border: 1px solid #e5e7eb !important;
}

body.light #colaboradoresContainer .text-zinc-800 {
    color: #111827 !important;
}

body.light #colaboradoresContainer .text-zinc-600 {
    color: #4b5563 !important;
}

/* Estados de colaboradores - Modo Claro */
body.light #colaboradoresContainer .bg-green-100 {
    background: #dcfce7 !important;
    color: #16a34a !important;
}

body.light #colaboradoresContainer .bg-yellow-100 {
    background: #fef3c7 !important;
    color: #d97706 !important;
}

body.light #colaboradoresContainer .bg-red-100 {
    background: #fee2e2 !important;
    color: #dc2626 !important;
}

/* Separador - Modo Claro */
body.light #modalCompartir .separator-gradient {
    border-color: #e5e7eb !important;
}

body.light #modalCompartir .separator-badge {
    background: #ffffff !important;
    color: #6b7280 !important;
}

/* Sección "Invitar Colaborador" - Modo Claro */
body.light #modalCompartir .relative .absolute {
    border-color: #e5e7eb !important;
}

body.light #modalCompartir .relative .flex.justify-center span {
    background: #ffffff !important;
    color: #4b5563 !important;
    font-weight: 600 !important;
    padding: 0 1rem !important;
}

body.light #modalCompartir .premium-separator .separator-badge {
    background: #ffffff !important;
    color: #6b7280 !important;
}

/* Texto "Invitar Colaborador" específico */
body.light #modalCompartir .separator-badge .add-icon {
    color: #6b7280 !important;
}

body.light #modalCompartir .separator-badge {
    background: #ffffff !important;
    color: #6b7280 !important;
    border: 1px solid #e5e7eb !important;
}

/* Línea divisoria */
body.light #modalCompartir .separator-gradient {
    border-top: 1px solid #e5e7eb !important;
}

/* Específico para el div del separador */
body.light #modalCompartir .premium-separator {
    border-color: #e5e7eb !important;
}

body.light #modalCompartir .premium-separator .separator-badge {
    background: #ffffff !important;
    color: #6b7280 !important;
    font-weight: 600 !important;
}

/* Formulario - Modo Claro */
body.light #modalCompartir .form-label {
    color: #111827 !important;
}

body.light #modalCompartir label {
    color: #111827 !important;
    font-weight: 600 !important;
}

body.light #modalCompartir .space-y-2 label {
    color: #111827 !important;
}

body.light #modalCompartir input[type="email"] {
    background: #ffffff !important;
    border: 2px solid #d1d5db !important;
    color: #111827 !important;
}

body.light #modalCompartir input[type="email"]:focus {
    border-color: #3b82f6 !important;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1) !important;
    background: #ffffff !important;
    outline: none !important;
}

body.light #modalCompartir input[type="email"]::placeholder {
    color: #9ca3af !important;
}

body.light #modalCompartir .premium-input {
    background: #ffffff !important;
    border: 2px solid #d1d5db !important;
    color: #111827 !important;
}

body.light #modalCompartir .premium-input:focus {
    border-color: #3b82f6 !important;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1) !important;
    outline: none !important;
}

body.light #modalCompartir .premium-input::placeholder {
    color: #9ca3af !important;
}

body.light #modalCompartir .form-hint {
    color: #6b7280 !important;
}

body.light #modalCompartir .text-sm.text-zinc-500 {
    color: #6b7280 !important;
}

/* Botones del formulario - Modo Claro */
body.light #modalCompartir .flex.gap-3 button:first-child {
    background: #f9fafb !important;
    border: 1px solid #d1d5db !important;
    color: #374151 !important;
}

body.light #modalCompartir .flex.gap-3 button:first-child:hover {
    background: #f3f4f6 !important;
    border-color: #9ca3af !important;
}

body.light #modalCompartir .flex.gap-3 button:last-child {
    background: linear-gradient(to right, #3b82f6, #1d4ed8) !important;
    color: #ffffff !important;
    border: none !important;
}

body.light #modalCompartir .flex.gap-3 button:last-child:hover {
    background: linear-gradient(to right, #2563eb, #1e40af) !important;
}

body.light #modalCompartir .flex.gap-3 button svg {
    color: inherit !important;
}

/* Botón específico "Enviar Invitación" */
body.light #modalCompartir button[id="submitBtn"] {
    background: linear-gradient(to right, #3b82f6, #1d4ed8) !important;
    color: #ffffff !important;
    border: none !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 0.5rem !important;
}

body.light #modalCompartir button[id="submitBtn"]:hover:not(:disabled) {
    background: linear-gradient(to right, #2563eb, #1e40af) !important;
}

body.light #modalCompartir button[id="submitBtn"]:disabled {
    opacity: 0.7 !important;
    cursor: not-allowed !important;
}

body.light #modalCompartir button[id="submitBtn"] svg {
    color: #ffffff !important;
    flex-shrink: 0 !important;
}

body.light #modalCompartir button[id="submitBtn"] span {
    color: #ffffff !important;
}

/* Asegurar que todos los elementos del formulario sean visibles */
body.light #modalCompartir form {
    color: #111827 !important;
}

body.light #modalCompartir form * {
    color: inherit;
}

/* Texto del hint */
body.light #modalCompartir form p {
    color: #6b7280 !important;
}

/* Botones - Modo Claro */
body.light #modalCompartir .cancel-btn {
    background: #f9fafb !important;
    border: 1px solid #d1d5db !important;
    color: #374151 !important;
}

body.light #modalCompartir .cancel-btn:hover {
    background: #f3f4f6 !important;
    border-color: #9ca3af !important;
}

body.light #modalCompartir .submit-btn {
    background: linear-gradient(to right, #3b82f6, #1d4ed8) !important;
    color: #ffffff !important;
}

body.light #modalCompartir .submit-btn:hover {
    background: linear-gradient(to right, #2563eb, #1e40af) !important;
}

/* Toast específico para modo claro */
body.light #toast {
    color: #ffffff !important;
}

/* Modal Eliminar - Modo Claro */
body.light #modalEliminar {
    background: rgba(0, 0, 0, 0.4) !important;
}

body.light #modalEliminar > div {
    background: #ffffff !important;
    color: #1f2937 !important;
}

body.light #modalEliminar h3 {
    color: #111827 !important;
}

body.light #modalEliminar p {
    color: #4b5563 !important;
}

body.light #modalEliminar strong {
    color: #111827 !important;
}

/* Modal Eliminar Colaborador - Modo Claro */
body.light #modalEliminarColaborador {
    background: rgba(0, 0, 0, 0.4) !important;
}

body.light #modalEliminarColaborador > div {
    background: #ffffff !important;
    color: #1f2937 !important;
}

body.light #modalEliminarColaborador h3 {
    color: #111827 !important;
}

body.light #modalEliminarColaborador p {
    color: #4b5563 !important;
}

body.light #modalEliminarColaborador strong {
    color: #111827 !important;
}

/* Forzar estilos en estados loading */
body.light #colaboradoresContainer .loading-skeleton {
    background: #f3f4f6 !important;
}

body.light #colaboradoresContainer .bg-red-50 {
    background: #fef2f2 !important;
}

body.light #colaboradoresContainer .text-red-600 {
    color: #dc2626 !important;
}

/* Avatar colores para modo claro */
body.light #colaboradoresContainer .bg-blue-500,
body.light #colaboradoresContainer [class*="bg-blue-"],
body.light #colaboradoresContainer .from-blue-400 {
    background: #3b82f6 !important;
}

body.light #colaboradoresContainer .bg-purple-500,
body.light #colaboradoresContainer [class*="bg-purple-"],
body.light #colaboradoresContainer .from-purple-400 {
    background: #8b5cf6 !important;
}

body.light #colaboradoresContainer .bg-green-500,
body.light #colaboradoresContainer [class*="bg-green-"],
body.light #colaboradoresContainer .from-green-400 {
    background: #10b981 !important;
}

body.light #colaboradoresContainer .bg-orange-500,
body.light #colaboradoresContainer [class*="bg-orange-"],
body.light #colaboradoresContainer .from-orange-400 {
    background: #f97316 !important;
}

body.light #colaboradoresContainer .bg-pink-500,
body.light #colaboradoresContainer [class*="bg-pink-"],
body.light #colaboradoresContainer .from-pink-400 {
    background: #ec4899 !important;
}

/* Asegurar que el texto del avatar sea blanco */
body.light #colaboradoresContainer .bg-gradient-to-br {
    color: #ffffff !important;
}

body.light #colaboradoresContainer .text-white {
    color: #ffffff !important;
}

/* Avatar específico para colaboradores */
body.light #colaboradoresContainer .w-10.h-10 {
    color: #ffffff !important;
    font-weight: bold !important;
}

/* Forzar gradientes de avatar */
body.light #colaboradoresContainer .bg-gradient-to-br {
    background: inherit !important;
}

/* Estados específicos de avatares */
body.light #colaboradoresContainer .to-blue-600 {
    background: linear-gradient(to bottom right, #60a5fa, #2563eb) !important;
}

body.light #colaboradoresContainer .to-purple-600 {
    background: linear-gradient(to bottom right, #a78bfa, #7c3aed) !important;
}

body.light #colaboradoresContainer .to-green-600 {
    background: linear-gradient(to bottom right, #34d399, #059669) !important;
}

body.light #colaboradoresContainer .to-orange-600 {
    background: linear-gradient(to bottom right, #fb923c, #ea580c) !important;
}

body.light #colaboradoresContainer .to-pink-600 {
    background: linear-gradient(to bottom right, #f472b6, #db2777) !important;
}

/* ========== ANIMACIONES PARA ELIMINACIÓN DE CARDS ========== */

/* Animación de salida para cards de proyectos */
.proyecto-eliminando {
    animation: slideOutAndFade 0.5s ease-out forwards;
    pointer-events: none;
}

@keyframes slideOutAndFade {
    0% {
        transform: scale(1);
        opacity: 1;
    }
    50% {
        transform: scale(0.95);
        opacity: 0.7;
    }
    100% {
        transform: scale(0.8);
        opacity: 0;
        height: 0;
        margin: 0;
        padding: 0;
    }
}

/* Animación de entrada suave para estado vacío */
.estado-vacio {
    animation: fadeInUp 0.6s ease-out;
}

@keyframes fadeInUp {
    0% {
        opacity: 0;
        transform: translateY(30px);
    }
    100% {
        opacity: 1;
        transform: translateY(0);
    }
}

/* Mejora de transiciones para el grid */
.grid.gap-6 {
    transition: all 0.3s ease-out;
}

/* Efecto hover mejorado para cards */
.group:hover {
    transform: translateY(-2px) scale(1.02);
}

/* Transición suave para el contador */
.flex.items-center.gap-2.text-sm span {
    transition: all 0.3s ease;
}
</style>
@endsection
