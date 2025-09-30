@extends('panel')

@section('panza')
<div class="space-y-10">
    {{-- Encabezado con título similar al dashboard --}}
    <div class="flex items-center justify-between">
        <h2 class="text-xl font-semibold tracking-tight card-diagrama-titulo text-zinc-900 dark:text-zinc-100">
            Proyectos Compartidos
        </h2>
        <div class="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
            </svg>
            Colabora y gestiona tus invitaciones
        </div>
    </div>

    {{-- Invitaciones Pendientes Section --}}
    @if(count($invitacionesPendientes) > 0)
    <div class="space-y-6">
        <div class="flex items-center gap-3">
            <div class="flex-shrink-0">
                <div class="flex items-center justify-center w-8 h-8 rounded-lg shadow-lg bg-gradient-to-r from-yellow-400 to-orange-500">
                    <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                </div>
            </div>
            <div>
                <h3 class="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Invitaciones Pendientes</h3>
                <p class="text-sm text-zinc-600 dark:text-zinc-400"><span id="contador-invitaciones">{{ count($invitacionesPendientes) }} invitación(es)</span> esperando tu respuesta</p>
            </div>
        </div>

        <div class="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            @foreach($invitacionesPendientes as $invitacion)
            <div id="invitacion-card-{{ $invitacion->id }}" class="relative p-0 overflow-hidden transition-all duration-300 border shadow-lg group rounded-3xl border-zinc-200 bg-gradient-to-br from-yellow-50 via-orange-50 to-amber-50 dark:from-yellow-900/20 dark:via-orange-900/20 dark:to-amber-900/20 hover:shadow-2xl hover:scale-105 dark:border-zinc-700">
                {{-- Header del proyecto con fondo visual --}}
                <div class="relative w-full h-32 overflow-hidden">
                    {{-- Patrón de diagrama simulado para invitaciones --}}
                    <div class="absolute inset-0 bg-gradient-to-br from-yellow-400/20 via-orange-400/20 to-amber-400/20"></div>
                    <div class="absolute inset-0 bg-grid-pattern opacity-10"></div>

                    {{-- Indicadores simulados de tablas --}}
                    <div class="absolute w-6 h-8 border rounded top-4 left-4 bg-yellow-500/30 border-yellow-500/50"></div>
                    <div class="absolute w-8 h-5 border rounded top-4 right-4 bg-orange-500/30 border-orange-500/50"></div>
                    <div class="absolute w-5 h-6 border rounded bottom-4 left-6 bg-amber-500/30 border-amber-500/50"></div>

                    {{-- Badge de invitación --}}
                    <div class="absolute top-3 right-3">
                        <span class="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-white rounded-full bg-gradient-to-r from-yellow-500 to-orange-500">
                            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                            </svg>
                            Pendiente
                        </span>
                    </div>

                    {{-- Badge del creador --}}
                    <div class="absolute bottom-3 left-3">
                        <div class="flex items-center justify-center w-8 h-8 text-xs font-bold text-white rounded-full shadow-lg bg-gradient-to-r from-yellow-500 to-orange-500">
                            {{ substr($invitacion->proyectos->users->name, 0, 1) }}
                        </div>
                    </div>
                </div>

                {{-- Contenido de la invitación --}}
                <div class="relative p-4 bg-gradient-to-r from-yellow-500/10 to-orange-500/10">
                    <div class="flex items-start justify-between mb-2">
                        <div class="flex-1 min-w-0">
                            <h4 class="text-base font-bold truncate text-zinc-800 dark:text-zinc-100">{{ $invitacion->proyectos->nombre }}</h4>
                            <div class="flex items-center mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                                <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                                </svg>
                                <span>{{ $invitacion->proyectos->users->name }}</span>
                            </div>
                        </div>
                    </div>

                    {{-- Info adicional --}}
                    <div class="mb-4 space-y-1 text-xs text-zinc-600 dark:text-zinc-400">
                        <div class="flex items-center">
                            <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3a4 4 0 118 0v4m-4 12v-4M8 21h8a2 2 0 002-2v-7a2 2 0 00-2-2H8a2 2 0 00-2 2v7a2 2 0 002 2z"></path>
                            </svg>
                            <span>{{ $invitacion->fecha_envio->format('d/m/Y') }}</span>
                        </div>
                        <div class="flex items-center justify-between">
                            <div class="flex items-center">
                                <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 7a2 2 0 012-2h10a2 2 0 012 2v2M7 7h10"></path>
                                </svg>
                                <span>{{ count($invitacion->proyectos->tablas) }} tabla(s)</span>
                            </div>
                            <div class="flex items-center">
                                <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                                </svg>
                                <span>{{ $invitacion->proyectos->tablas->sum(function($tabla) { return count($tabla->atributos); }) }} atributos</span>
                            </div>
                        </div>
                    </div>

                    {{-- Botones de acción mejorados --}}
                    <div class="flex gap-2">
                        <button onclick="aceptarInvitacion({{ $invitacion->id }})"
                                class="flex items-center justify-center flex-1 gap-1 px-3 py-2 text-xs font-medium text-white transition-all bg-green-500 border border-green-600 rounded-lg shadow-sm hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-400">
                            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                            </svg>
                            Aceptar
                        </button>
                        <button onclick="rechazarInvitacion({{ $invitacion->id }})"
                                class="flex items-center justify-center flex-1 gap-1 px-3 py-2 text-xs font-medium text-white transition-all bg-red-500 border border-red-600 rounded-lg shadow-sm hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-400">
                            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                            </svg>
                            Rechazar
                        </button>
                    </div>
                </div>
            </div>
            @endforeach
        </div>
    </div>
    @endif

    {{-- Proyectos Compartidos Aceptados --}}
    @if(count($proyectosCompartidos) > 0)
    <div class="space-y-6">
        <div class="flex items-center gap-3">
            <div class="flex-shrink-0">
                <div class="flex items-center justify-center w-8 h-8 rounded-lg shadow-lg bg-gradient-to-r from-blue-500 to-indigo-600">
                    <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
                    </svg>
                </div>
            </div>
            <div>
                <h3 class="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Proyectos Colaborativos</h3>
                <p class="text-sm text-zinc-600 dark:text-zinc-400"><span id="contador-compartidos">{{ count($proyectosCompartidos) }} proyecto(s)</span> donde colaboras activamente</p>
            </div>
        </div>

        <div class="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            @foreach($proyectosCompartidos as $proyecto)
            <div id="compartido-card-{{ $proyecto->id }}" class="relative p-0 overflow-hidden transition-all duration-300 border shadow-lg group rounded-3xl border-zinc-200 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-blue-900/20 dark:via-indigo-900/20 dark:to-purple-900/20 hover:shadow-2xl hover:scale-105 dark:border-zinc-700">
                {{-- Header del proyecto clickeable con diseño mejorado --}}
                <div class="relative w-full h-32 overflow-hidden cursor-pointer" onclick="window.location.href='{{ route('diagramador.create.edit', $proyecto->id) }}'">
                    {{-- Patrón de diagrama simulado --}}
                    <div class="absolute inset-0 bg-gradient-to-br from-blue-400/20 via-indigo-400/20 to-purple-400/20"></div>
                    <div class="absolute inset-0 bg-grid-pattern opacity-10"></div>

                    {{-- Indicadores simulados de tablas --}}
                    <div class="absolute w-8 h-6 border rounded top-4 left-4 bg-blue-500/30 border-blue-500/50"></div>
                    <div class="absolute w-6 h-8 border rounded top-4 right-4 bg-indigo-500/30 border-indigo-500/50"></div>
                    <div class="absolute w-10 h-5 border rounded bottom-4 left-6 bg-purple-500/30 border-purple-500/50"></div>

                    {{-- Indicador de estado activo --}}
                    <div class="absolute flex items-center gap-1 top-3 right-3">
                        <div class="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                        <span class="px-2 py-1 text-xs font-medium text-white rounded-full bg-green-500/80">Activo</span>
                    </div>

                    {{-- Badge de colaborador --}}
                    <div class="absolute bottom-3 left-3" onclick="event.stopPropagation()">
                        <span class="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-white rounded-full bg-gradient-to-r from-blue-500 to-indigo-600">
                            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
                            </svg>
                            Colaborador
                        </span>
                    </div>
                </div>

                {{-- Contenido de la tarjeta --}}
                <div class="flex flex-col gap-2 px-4 py-4">
                    <h4 class="text-base font-bold truncate text-zinc-800 dark:text-zinc-100">{{ $proyecto->nombre }}</h4>

                    <p class="flex items-center gap-1 text-xs text-zinc-600 dark:text-zinc-400">
                        <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                        </svg>
                        Creado por: {{ $proyecto->users->name }}
                    </p>

                    {{-- Estadísticas del proyecto --}}
                    <div class="flex items-center justify-between mb-4 text-xs text-zinc-600 dark:text-zinc-400">
                        <div class="flex items-center gap-1">
                            <div class="text-base font-bold text-blue-500">{{ count($proyecto->tablas) }}</div>
                            <span>tabla(s)</span>
                        </div>
                        <div class="flex items-center gap-1">
                            <div class="text-base font-bold text-purple-500">{{ $proyecto->tablas->sum(function($tabla) { return count($tabla->atributos); }) }}</div>
                            <span>atributo(s)</span>
                        </div>
                    </div>

                    {{-- Botones de acción estilo dashboard --}}
                    <div class="flex flex-col gap-2">
                        <a href="{{ route('diagramador.create.edit', $proyecto->id) }}"
                           class="flex items-center justify-center gap-1 px-4 py-2 text-xs font-medium text-white transition-all bg-blue-500 border border-blue-600 rounded-lg shadow-sm hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-400">
                            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                            </svg>
                            Colaborar
                        </a>

                        <div class="flex gap-1">
                            <button onclick="salirDelProyecto({{ $proyecto->id }}, '{{ addslashes($proyecto->nombre) }}')"
                                    class="flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-medium text-white transition-all bg-red-500 border border-red-600 rounded-md shadow-sm hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-400 flex-1">
                                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
                                </svg>
                                Salir
                            </button>
                            {{-- <a href="{{ route('diagramador.project.sql', $proyecto->id) }}"
                               class="flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-medium text-white transition-all bg-green-500 border border-green-600 rounded-md shadow-sm hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-400 flex-1">
                                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 16v-8m0 8l-4-4m4 4l4-4M4 20h16" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                                </svg>
                                SQL
                            </a> --}}
                        </div>
                    </div>
                </div>
            </div>
            @endforeach
        </div>
    </div>
    @endif

    {{-- Estado vacío cuando no hay invitaciones ni proyectos --}}
    @if(count($invitacionesPendientes) === 0 && count($proyectosCompartidos) === 0)
    <div class="py-20 text-center">
        <div class="mb-8">
            <div class="flex items-center justify-center w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-r from-zinc-200 to-zinc-300 dark:from-zinc-700 dark:to-zinc-800">
                <svg class="w-12 h-12 text-zinc-500 dark:text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
                </svg>
            </div>
            <h3 class="mb-2 text-xl font-semibold text-zinc-700 dark:text-zinc-300">¡Aún no tienes colaboraciones!</h3>
            <p class="max-w-md mx-auto text-zinc-500 dark:text-zinc-400">Cuando alguien te invite a colaborar en un proyecto, aparecerá aquí para que puedas aceptar o rechazar la invitación.</p>
        </div>
    </div>
    @endif
</div>

{{-- Toast Container - posicionado debajo del subtítulo --}}
<div id="toast-container" class="fixed z-50 space-y-2 top-20 right-4"></div>

<!-- Modal de confirmación para salir del proyecto - Estilo Premium -->
<div id="salirProyectoModal" class="fixed inset-0 z-50 hidden">
    <!-- Overlay con blur -->
    <div class="absolute inset-0 transition-all duration-300 backdrop-blur-sm bg-black/50"></div>

    <!-- Modal content -->
    <div class="flex items-center justify-center min-h-screen px-4" onclick="event.stopPropagation()">
        <div class="relative w-full max-w-md p-0 overflow-hidden transition-all duration-300 transform scale-95 bg-white shadow-2xl opacity-0 modal-content dark:bg-zinc-900 rounded-3xl ring-1 ring-zinc-200 dark:ring-zinc-700">
            <!-- Header con gradiente -->
            <div class="relative px-6 py-6 text-center bg-gradient-to-br from-red-500 via-pink-500 to-rose-500">
                <!-- Patrón de fondo sutil -->
                <div class="absolute inset-0 bg-grid-pattern opacity-10"></div>

                <!-- Icono de advertencia elegante -->
                <div class="relative flex items-center justify-center w-16 h-16 mx-auto mb-4 bg-white/20 backdrop-blur-sm rounded-2xl">
                    <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
                    </svg>
                </div>

                <!-- Título elegante -->
                <h3 class="mb-2 text-xl font-bold text-white">
                    ¿Salir del proyecto?
                </h3>
                <p class="text-sm text-white/90">
                    Esta acción no se puede deshacer
                </p>
            </div>

            <!-- Contenido del mensaje -->
            <div class="px-6 py-6">
                <p class="text-sm leading-relaxed text-center text-zinc-600 dark:text-zinc-400" id="salirProyectoMensaje">
                    ¿Estás seguro de que deseas salir del proyecto? Ya no podrás colaborar en este proyecto a menos que te inviten nuevamente.
                </p>
            </div>

            <!-- Botones con mejor diseño -->
            <div class="flex gap-3 px-6 pb-6">
                <button onclick="cerrarModalSalir()"
                        class="flex-1 px-4 py-3 text-sm font-medium transition-all duration-200 border rounded-xl text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 border-zinc-300 dark:border-zinc-600 hover:bg-zinc-200 dark:hover:bg-zinc-700 focus:outline-none focus:ring-2 focus:ring-zinc-500 hover:scale-105">
                    <span class="flex items-center justify-center gap-2">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                        Cancelar
                    </span>
                </button>
                <button onclick="confirmarSalirProyecto()"
                        class="flex-1 px-4 py-3 text-sm font-medium text-white transition-all duration-200 border border-red-600 shadow-lg rounded-xl bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 focus:outline-none focus:ring-2 focus:ring-red-500 hover:scale-105">
                    <span class="flex items-center justify-center gap-2">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
                        </svg>
                        Salir del Proyecto
                    </span>
                </button>
            </div>
        </div>
    </div>
</div>

<style>
.bg-grid-pattern {
    background-image:
        linear-gradient(rgba(0, 0, 0, 0.1) 1px, transparent 1px),
        linear-gradient(90deg, rgba(0, 0, 0, 0.1) 1px, transparent 1px);
    background-size: 20px 20px;
}

/* Animaciones para eliminación de cards */
@keyframes slideOutAndFade {
    0% {
        transform: translateX(0) scale(1);
        opacity: 1;
    }
    50% {
        transform: translateX(-20px) scale(0.95);
        opacity: 0.7;
    }
    100% {
        transform: translateX(-100px) scale(0.8);
        opacity: 0;
    }
}

@keyframes fadeInUp {
    from {
        opacity: 0;
        transform: translateY(20px) scale(0.9);
    }
    to {
        opacity: 1;
        transform: translateY(0) scale(1);
    }
}

@keyframes nuevaCardPulse {
    0%, 100% {
        box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.5);
        transform: scale(1);
    }
    50% {
        box-shadow: 0 0 0 8px rgba(59, 130, 246, 0);
        transform: scale(1.02);
    }
}

.eliminar-card {
    animation: slideOutAndFade 0.5s ease-in-out forwards;
}

.fade-in-up {
    animation: fadeInUp 0.3s ease-out forwards;
}

.nuevo-compartido {
    animation: nuevaCardPulse 2s ease-in-out;
}

/* Asegurar que las cards nuevas se mantengan visibles */
[id^="compartido-card-"] {
    position: relative;
    z-index: 1;
}

[id^="compartido-card-"].nuevo-compartido {
    z-index: 2;
}

/* Animaciones para modal premium */
#salirProyectoModal:not(.hidden) .modal-content {
    animation: modalEnter 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}

@keyframes modalEnter {
    0% {
        opacity: 0;
        transform: scale(0.9) translateY(-20px);
    }
    100% {
        opacity: 1;
        transform: scale(1) translateY(0);
    }
}

/* Estado vacío animado */
.estado-vacio {
    animation: fadeInUp 0.5s ease-out forwards;
}

/* Animación para nuevas invitaciones */
.nueva-invitacion {
    animation: nuevaInvitacionPulse 2s ease-in-out infinite;
}

@keyframes nuevaInvitacionPulse {
    0%, 100% {
        box-shadow: 0 0 0 0 rgba(234, 179, 8, 0.4);
    }
    50% {
        box-shadow: 0 0 0 8px rgba(234, 179, 8, 0);
    }
}
</style>

<script>
// Variables globales
let proyectoIdParaSalir = null;
let verificandoInvitaciones = false;
let ultimasInvitacionesIds = new Set(); // Para trackear IDs ya procesadas
let invitacionesYaNotificadas = new Set(); // Para evitar notificaciones repetidas

// ============================================
// FUNCIONES PARA ACTUALIZAR CONTADORES
// ============================================

// Función para recalcular contadores basándose en el DOM real
function recalcularContadores() {
    // console.log('🔄 Recalculando contadores basándose en DOM real...');

    // Contar cards de invitaciones visibles (excluyendo las que se están eliminando)
    const invitacionCards = document.querySelectorAll('[id^="invitacion-card-"]:not(.eliminar-card)');
    const compartidoCards = document.querySelectorAll('[id^="compartido-card-"]:not(.eliminar-card)');

    // console.log('📊 Cards reales encontradas: Invitaciones:', invitacionCards.length, 'Compartidos:', compartidoCards.length);

    // Actualizar contador de invitaciones
    const contadorInvitaciones = document.getElementById('contador-invitaciones');
    if (contadorInvitaciones) {
        const textoAnterior = contadorInvitaciones.textContent;
        contadorInvitaciones.textContent = `${invitacionCards.length} invitación(es)`;
        // console.log('🔢 Contador invitaciones:', textoAnterior, '→', contadorInvitaciones.textContent);
    }

    // Actualizar contador de proyectos compartidos
    const contadorCompartidos = document.getElementById('contador-compartidos');
    if (contadorCompartidos) {
        const textoAnterior = contadorCompartidos.textContent;
        contadorCompartidos.textContent = `${compartidoCards.length} proyecto(s)`;
        // console.log('🔢 Contador compartidos:', textoAnterior, '→', contadorCompartidos.textContent);
    }

    return {
        invitaciones: invitacionCards.length,
        compartidos: compartidoCards.length
    };
}

// Función para actualizar contador de invitaciones
function actualizarContadorInvitaciones(cambio) {
    // console.log('🔢 Actualizando contador invitaciones con cambio:', cambio);
    const contador = document.getElementById('contador-invitaciones');
    if (contador) {
        const textoActual = contador.textContent || contador.innerText;
        const match = textoActual.match(/(\d+)\s*invitaci/);

        if (match && match[1]) {
            const numeroActual = parseInt(match[1]);
            const nuevoNumero = Math.max(0, numeroActual + cambio);
            const textoAnterior = contador.textContent;
            contador.textContent = `${nuevoNumero} invitación(es)`;
            // console.log('📈 Invitaciones:', textoAnterior, '→', contador.textContent);

            // Verificar que coincide con DOM real después de un delay
            setTimeout(() => {
                const cardReales = document.querySelectorAll('[id^="invitacion-card-"]:not(.eliminar-card)').length;
                if (cardReales !== nuevoNumero) {
                    console.warn('⚠️ Discrepancia detectada en invitaciones. Recalculando...');
                    recalcularContadores();
                }
            }, 100);
        } else {
            contador.textContent = `0 invitación(es)`;
            // console.log('🔄 Contador invitaciones reseteado a 0');
        }
    }
}

// Función para actualizar contador de proyectos compartidos
function actualizarContadorCompartidos(cambio) {
    // console.log('🔢 Actualizando contador compartidos con cambio:', cambio);
    const contador = document.getElementById('contador-compartidos');
    if (contador) {
        const textoActual = contador.textContent || contador.innerText;
        const match = textoActual.match(/(\d+)\s*proyecto/);

        if (match && match[1]) {
            const numeroActual = parseInt(match[1]);
            const nuevoNumero = Math.max(0, numeroActual + cambio);
            const textoAnterior = contador.textContent;
            contador.textContent = `${nuevoNumero} proyecto(s)`;
            // console.log('📈 Compartidos:', textoAnterior, '→', contador.textContent);

            // Verificar que coincide con DOM real después de un delay
            setTimeout(() => {
                const cardReales = document.querySelectorAll('[id^="compartido-card-"]:not(.eliminar-card)').length;
                if (cardReales !== nuevoNumero) {
                    console.warn('⚠️ Discrepancia detectada en compartidos. Recalculando...');
                    recalcularContadores();
                }
            }, 100);
        } else {
            contador.textContent = `0 proyecto(s)`;
            // console.log('🔄 Contador compartidos reseteado a 0');
        }
    }
}

// ============================================
// FUNCIONES PARA AGREGAR CARDS DINÁMICAMENTE
// ============================================

// Función para crear y agregar una nueva card de proyecto compartido
function agregarCardCompartido(proyecto) {
    // console.log('Agregando card para proyecto compartido:', proyecto);

    // Verificar si la card ya existe
    const cardExistente = document.getElementById(`compartido-card-${proyecto.id}`);
    if (cardExistente) {
        // console.log('Card de proyecto compartido ya existe, cancelando');
        return;
    }

    // Buscar el grid de proyectos compartidos de forma más específica
    let gridCompartidos = null;

    // Buscar por el h3 de "Proyectos Colaborativos"
    const titulos = document.querySelectorAll('h3');
    for (let titulo of titulos) {
        if (titulo.textContent.includes('Proyectos Colaborativos')) {
            const seccionCompartidos = titulo.closest('.space-y-6');
            if (seccionCompartidos) {
                gridCompartidos = seccionCompartidos.querySelector('.grid');
                break;
            }
        }
    }

    // Fallback: buscar por contador-compartidos
    if (!gridCompartidos) {
        const contador = document.getElementById('contador-compartidos');
        if (contador) {
            const seccionCompartidos = contador.closest('.space-y-6');
            if (seccionCompartidos) {
                gridCompartidos = seccionCompartidos.querySelector('.grid');
            }
        }
    }

    // console.log('Grid compartidos encontrado:', gridCompartidos);

    // Si no existe el grid, crear la sección completa
    if (!gridCompartidos) {
        // console.log('Creando nueva sección de proyectos compartidos');
        const container = document.querySelector('.space-y-10');
        if (container) {
            // Crear la sección completa de proyectos compartidos
            const seccionCompartidos = `
                <div class="space-y-6">
                    <div class="flex items-center gap-3">
                        <div class="flex-shrink-0">
                            <div class="flex items-center justify-center w-8 h-8 rounded-lg shadow-lg bg-gradient-to-r from-blue-500 to-indigo-600">
                                <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 7a2 2 0 012-2h10a2 2 0 012 2v2M7 7h10"></path>
                                </svg>
                            </div>
                        </div>
                        <div>
                            <h3 class="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Proyectos Colaborativos</h3>
                            <p class="text-sm text-zinc-600 dark:text-zinc-400"><span id="contador-compartidos">1 proyecto(s)</span> en los que colaboras</p>
                        </div>
                    </div>

                    <div class="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    </div>
                </div>
            `;

            // Insertar antes del estado vacío o al final
            const estadoVacio = container.querySelector('.py-20.text-center');
            if (estadoVacio) {
                estadoVacio.insertAdjacentHTML('beforebegin', seccionCompartidos);
            } else {
                container.insertAdjacentHTML('beforeend', seccionCompartidos);
            }

            // Actualizar referencia al grid usando el mismo método
            const contador = document.getElementById('contador-compartidos');
            if (contador) {
                const seccionCompartidos = contador.closest('.space-y-6');
                if (seccionCompartidos) {
                    gridCompartidos = seccionCompartidos.querySelector('.grid');
                }
            }
            // console.log('Nueva sección de compartidos creada, grid:', gridCompartidos);
        }
    }

    // Crear el HTML de la nueva card de proyecto compartido
    const cardHTML = `
        <div id="compartido-card-${proyecto.id}" class="relative p-0 overflow-hidden transition-all duration-300 scale-95 border shadow-lg opacity-0 group rounded-3xl border-zinc-200 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-blue-900/20 dark:via-indigo-900/20 dark:to-purple-900/20 hover:shadow-2xl hover:scale-105 dark:border-zinc-700 nuevo-compartido">
            <!-- Header del proyecto clickeable -->
            <div class="relative w-full h-32 overflow-hidden cursor-pointer" onclick="window.location.href='/diagramador/create/${proyecto.id}'">
                <div class="absolute inset-0 bg-gradient-to-br from-blue-400/20 via-indigo-400/20 to-purple-400/20"></div>
                <div class="absolute inset-0 bg-grid-pattern opacity-10"></div>

                <!-- Indicadores simulados de tablas -->
                <div class="absolute w-8 h-6 border rounded top-4 left-4 bg-blue-500/30 border-blue-500/50"></div>
                <div class="absolute w-6 h-8 border rounded top-4 right-4 bg-indigo-500/30 border-indigo-500/50"></div>
                <div class="absolute w-10 h-5 border rounded bottom-4 left-6 bg-purple-500/30 border-purple-500/50"></div>

                <!-- Indicador de estado activo -->
                <div class="absolute flex items-center gap-1 top-3 right-3">
                    <div class="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span class="px-2 py-1 text-xs font-medium text-white rounded-full bg-green-500/80">Activo</span>
                </div>

                <!-- Badge de colaborador -->
                <div class="absolute bottom-3 left-3" onclick="event.stopPropagation()">
                    <span class="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-gradient-to-r from-blue-500 to-indigo-600">
                        <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
                        </svg>
                        Colaborador
                    </span>
                </div>
            </div>

            <!-- Contenido de la tarjeta -->
            <div class="flex flex-col gap-2 px-4 py-4">
                <h4 class="text-base font-bold truncate text-zinc-800 dark:text-zinc-100">${proyecto.nombre}</h4>

                <p class="flex items-center gap-1 text-xs text-zinc-600 dark:text-zinc-400">
                    <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                    </svg>
                    Creado por: ${proyecto.usuario_propietario || 'Usuario'}
                </p>

                <!-- Estadísticas del proyecto -->
                <div class="flex items-center justify-between mb-4 text-xs text-zinc-600 dark:text-zinc-400">
                    <div class="flex items-center gap-1">
                        <div class="text-base font-bold text-blue-500">${proyecto.total_tablas || 0}</div>
                        <span>tabla(s)</span>
                    </div>
                    <div class="flex items-center gap-1">
                        <div class="text-base font-bold text-purple-500">${proyecto.total_atributos || 0}</div>
                        <span>atributo(s)</span>
                    </div>
                </div>

                <!-- Botones de acción -->
                <div class="flex flex-col gap-2">
                    <a href="/diagramador/create/${proyecto.id}"
                       class="flex items-center justify-center gap-1 px-4 py-2 text-xs font-medium text-white transition-all bg-blue-500 border border-blue-600 rounded-lg shadow-sm hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-400">
                        <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                        </svg>
                        Colaborar
                    </a>

                    <div class="flex gap-1">
                        <button onclick="salirDelProyecto(${proyecto.id}, '${proyecto.nombre}')"
                                class="flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-medium text-white transition-all bg-red-500 border border-red-600 rounded-md shadow-sm hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-400 flex-1">
                            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
                            </svg>
                            Salir
                        </button>
                        <a href="/diagramador/project/${proyecto.id}/sql"
                           class="flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-medium text-white transition-all bg-green-500 border border-green-600 rounded-md shadow-sm hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-400 flex-1">
                            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path d="M12 16v-8m0 8l-4-4m4 4l4-4M4 20h16" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                            </svg>
                            SQL
                        </a>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Agregar la nueva card al grid
    if (gridCompartidos) {
        // console.log('🎯 Insertando card de proyecto compartido en el grid');
        // console.log('📋 Grid de destino:', gridCompartidos);

        gridCompartidos.insertAdjacentHTML('beforeend', cardHTML);
        // console.log('✅ HTML insertado correctamente');

        // Verificar que se insertó
        const cardRecienInsertada = document.getElementById(`compartido-card-${proyecto.id}`);
        // console.log('🔍 Card recién insertada encontrada:', cardRecienInsertada);

        if (cardRecienInsertada) {
            // console.log('📐 Estilos de la card:', {
            //     display: cardRecienInsertada.style.display,
            //     visibility: cardRecienInsertada.style.visibility,
            //     opacity: getComputedStyle(cardRecienInsertada).opacity,
            //     position: getComputedStyle(cardRecienInsertada).position
            // });
        }

        // Actualizar contador
        actualizarContadorCompartidos(1);

        // Animar la entrada de la nueva card
        setTimeout(() => {
            const nuevaCard = document.getElementById(`compartido-card-${proyecto.id}`);
            // console.log('🎨 Animando card compartida:', nuevaCard);
            if (nuevaCard) {
                // Remover clases de animación inicial
                nuevaCard.classList.remove('opacity-0', 'scale-95');
                nuevaCard.classList.add('opacity-100', 'scale-100');

                // Agregar clase de highlight temporal sin afectar la estabilidad
                nuevaCard.classList.add('ring-2', 'ring-blue-400', 'ring-opacity-50');

                // Forzar que la card permanezca visible
                nuevaCard.style.display = 'block';
                nuevaCard.style.visibility = 'visible';

                setTimeout(() => {
                    nuevaCard.classList.remove('ring-2', 'ring-blue-400', 'ring-opacity-50', 'nuevo-compartido');
                    // console.log('✅ Card de proyecto compartido completamente estabilizada');
                }, 3000);
                // console.log('✅ Card de proyecto compartido animada exitosamente');
            } else {
                console.error('❌ No se encontró la card recién creada para animar');
            }
        }, 100);

        // Asegurar que el estado vacío no interfiera
        const estadoVacio = document.querySelector('.py-20.text-center');
        if (estadoVacio) {
            estadoVacio.style.display = 'none';
            // console.log('🙈 Estado vacío ocultado');
        }
    } else {
        console.error('No se pudo encontrar el grid de proyectos compartidos');
    }
}

// Función para crear y agregar una nueva card de invitación
function agregarCardInvitacion(invitacion) {
    // console.log('Agregando card para invitación:', invitacion);

    // Verificar si la invitación ya existe
    const cardExistente = document.getElementById(`invitacion-card-${invitacion.id}`);
    if (cardExistente) {
        // console.log('Card ya existe, cancelando');
        return; // Ya existe, no agregar
    }

    // Crear el HTML de la nueva card
    const cardHTML = `
        <div id="invitacion-card-${invitacion.id}" class="relative p-0 overflow-hidden transition-all duration-300 scale-95 border shadow-lg opacity-0 group rounded-3xl border-zinc-200 bg-gradient-to-br from-yellow-50 via-orange-50 to-amber-50 dark:from-yellow-900/20 dark:via-orange-900/20 dark:to-amber-900/20 hover:shadow-2xl hover:scale-105 dark:border-zinc-700 nueva-invitacion">
            <!-- Header del proyecto con fondo visual -->
            <div class="relative w-full h-32 overflow-hidden">
                <!-- Patrón de diagrama simulado para invitaciones -->
                <div class="absolute inset-0 bg-gradient-to-br from-yellow-400/20 via-orange-400/20 to-amber-400/20"></div>
                <div class="absolute inset-0 bg-grid-pattern opacity-10"></div>

                <!-- Indicadores simulados de tablas -->
                <div class="absolute w-6 h-8 border rounded top-4 left-4 bg-yellow-500/30 border-yellow-500/50"></div>
                <div class="absolute w-8 h-5 border rounded top-4 right-4 bg-orange-500/30 border-orange-500/50"></div>
                <div class="absolute w-5 h-6 border rounded bottom-4 left-6 bg-amber-500/30 border-amber-500/50"></div>

                <!-- Badge de invitación -->
                <div class="absolute top-3 right-3">
                    <span class="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-white rounded-full bg-gradient-to-r from-yellow-500 to-orange-500">
                        <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                        Pendiente
                    </span>
                </div>

                <!-- Badge del creador -->
                <div class="absolute bottom-3 left-3">
                    <div class="flex items-center justify-center w-8 h-8 text-xs font-bold text-white rounded-full shadow-lg bg-gradient-to-r from-yellow-500 to-orange-500">
                        ${invitacion.proyectos.users.name.charAt(0).toUpperCase()}
                    </div>
                </div>
            </div>

            <!-- Contenido de la invitación -->
            <div class="relative p-4 bg-gradient-to-r from-yellow-500/10 to-orange-500/10">
                <div class="flex items-start justify-between mb-2">
                    <div class="flex-1 min-w-0">
                        <h4 class="text-base font-bold truncate text-zinc-800 dark:text-zinc-100">${invitacion.proyectos.nombre}</h4>
                        <div class="flex items-center mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                            <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                            </svg>
                            <span>${invitacion.proyectos.users.name}</span>
                        </div>
                    </div>
                </div>

                <!-- Info adicional -->
                <div class="mb-4 space-y-1 text-xs text-zinc-600 dark:text-zinc-400">
                    <div class="flex items-center">
                        <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3a4 4 0 118 0v4m-4 12v-4M8 21h8a2 2 0 002-2v-7a2 2 0 00-2-2H8a2 2 0 00-2 2v7a2 2 0 002 2z"></path>
                        </svg>
                        <span>Nueva invitación</span>
                    </div>
                    <div class="flex items-center justify-between">
                        <div class="flex items-center">
                            <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 7a2 2 0 012-2h10a2 2 0 012 2v2M7 7h10"></path>
                            </svg>
                            <span>${invitacion.proyectos.tablas ? invitacion.proyectos.tablas.length : 0} tabla(s)</span>
                        </div>
                        <div class="flex items-center">
                            <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                            </svg>
                            <span>${invitacion.proyectos.tablas ? invitacion.proyectos.tablas.reduce((total, tabla) => total + (tabla.atributos ? tabla.atributos.length : 0), 0) : 0} atributos</span>
                        </div>
                    </div>
                </div>

                <!-- Botones de acción mejorados -->
                <div class="flex gap-2">
                    <button onclick="aceptarInvitacion(${invitacion.id})"
                            class="flex items-center justify-center flex-1 gap-1 px-3 py-2 text-xs font-medium text-white transition-all bg-green-500 border border-green-600 rounded-lg shadow-sm hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-400">
                        <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                        </svg>
                        Aceptar
                    </button>
                    <button onclick="rechazarInvitacion(${invitacion.id})"
                            class="flex items-center justify-center flex-1 gap-1 px-3 py-2 text-xs font-medium text-white transition-all bg-red-500 border border-red-600 rounded-lg shadow-sm hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-400">
                        <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                        Rechazar
                    </button>
                </div>
            </div>
        </div>
    `;

    // Buscar el container de invitaciones con un selector más específico
    let gridInvitaciones = document.querySelector('.space-y-6 .grid');
    // console.log('Grid invitaciones encontrado:', gridInvitaciones);

    // Si no encuentra, buscar cualquier grid en la sección de invitaciones
    if (!gridInvitaciones) {
        const seccionInvitaciones = document.querySelector('.space-y-6');
        if (seccionInvitaciones) {
            gridInvitaciones = seccionInvitaciones.querySelector('.grid');
        }
        // console.log('Grid alternativo encontrado:', gridInvitaciones);
    }

    // Si no existe el grid de invitaciones, crearlo
    if (!gridInvitaciones) {
        // console.log('Creando nueva sección de invitaciones');
        const estadoVacio = document.querySelector('.py-20.text-center');
        if (estadoVacio) {
            estadoVacio.remove(); // Eliminar estado vacío
            // console.log('Estado vacío eliminado');
        }

        const container = document.querySelector('.space-y-10');
        if (container) {
            // Crear la sección completa de invitaciones pendientes
            const seccionInvitaciones = `
                <div class="space-y-6">
                    <div class="flex items-center gap-3">
                        <div class="flex-shrink-0">
                            <div class="flex items-center justify-center w-8 h-8 rounded-lg shadow-lg bg-gradient-to-r from-yellow-400 to-orange-500">
                                <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                </svg>
                            </div>
                        </div>
                        <div>
                            <h3 class="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Invitaciones Pendientes</h3>
                            <p class="text-sm text-zinc-600 dark:text-zinc-400"><span id="contador-invitaciones">1 invitación(es)</span> esperando tu respuesta</p>
                        </div>
                    </div>

                    <div class="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    </div>
                </div>
            `;

            // Buscar donde insertar (después del toast container)
            const toastContainer = document.getElementById('toast-container');
            if (toastContainer) {
                toastContainer.insertAdjacentHTML('afterend', seccionInvitaciones);
            } else {
                // Fallback: insertar después del encabezado principal
                const encabezado = container.firstElementChild;
                encabezado.insertAdjacentHTML('afterend', seccionInvitaciones);
            }

            // Actualizar referencia al grid
            gridInvitaciones = document.querySelector('.space-y-6 .grid');
            // console.log('Nueva sección creada, grid:', gridInvitaciones);
        }
    } else {
        // Si existe, mostrar la sección si estaba oculta
        const seccionCompleta = gridInvitaciones.closest('.space-y-6');
        if (seccionCompleta && seccionCompleta.style.display === 'none') {
            seccionCompleta.style.display = '';
            // console.log('Sección de invitaciones mostrada');
        }
    }

    // Agregar la nueva card al grid
    if (gridInvitaciones) {
        // console.log('Insertando card en el grid');
        gridInvitaciones.insertAdjacentHTML('beforeend', cardHTML);

        // Actualizar contador
        actualizarContadorInvitaciones(1);

        // Animar la entrada de la nueva card
        setTimeout(() => {
            const nuevaCard = document.getElementById(`invitacion-card-${invitacion.id}`);
            // console.log('Animando card:', nuevaCard);
            if (nuevaCard) {
                nuevaCard.classList.remove('opacity-0', 'scale-95');
                nuevaCard.classList.add('opacity-100', 'scale-100');

                // Agregar clase de highlight temporal
                nuevaCard.classList.add('ring-2', 'ring-yellow-400', 'ring-opacity-50');
                setTimeout(() => {
                    nuevaCard.classList.remove('ring-2', 'ring-yellow-400', 'ring-opacity-50', 'nueva-invitacion');
                }, 3000);
                // console.log('Card animada exitosamente');
            }
        }, 100);
    } else {
        console.error('No se pudo encontrar el grid de invitaciones');
    }
}

// ============================================
// FUNCIONES PARA ELIMINAR CARDS DINÁMICAMENTE
// ============================================

// Función para eliminar card de invitación con animación
function eliminarCardInvitacion(invitacionId) {
    // console.log('🗑️ Eliminando card de invitación:', invitacionId);
    const card = document.getElementById(`invitacion-card-${invitacionId}`);

    if (card) {
        // console.log('📍 Card encontrada, iniciando animación de eliminación');
        // Agregar clase de animación de salida
        card.classList.add('opacity-0', 'scale-95', 'translate-y-2');

        // Actualizar contador INMEDIATAMENTE
        actualizarContadorInvitaciones(-1);

        // Remover después de la animación
        setTimeout(() => {
            card.remove();
            // console.log('✅ Card de invitación eliminada del DOM');

            // Verificar estado después de un pequeño delay y recalcular
            setTimeout(() => {
                verificarEstadoVacioInvitaciones();
                // Recalcular contadores para asegurar precisión
                recalcularContadores();
            }, 100);
        }, 300);
    } else {
        console.warn('⚠️ No se encontró la card de invitación a eliminar');
    }
}

// Función para eliminar card de proyecto compartido con animación
function eliminarCardCompartido(proyectoId) {
    const card = document.getElementById(`compartido-card-${proyectoId}`);
    if (card) {
        // Agregar clase de animación
        card.classList.add('eliminar-card');

        // Actualizar contador
        actualizarContadorCompartidos(-1);

        // Eliminar del DOM después de la animación y recalcular
        setTimeout(() => {
            card.remove();
            verificarEstadoVacioCompartidos();
            // Recalcular contadores para asegurar precisión
            recalcularContadores();
        }, 500);
    }
}

// ============================================
// FUNCIONES PARA VERIFICAR ESTADO VACÍO
// ============================================

// Verificar estado vacío de invitaciones
function verificarEstadoVacioInvitaciones() {
    // console.log('🔍 Verificando estado vacío de invitaciones...');

    // Buscar específicamente el grid de invitaciones
    const tituloInvitaciones = Array.from(document.querySelectorAll('h3')).find(h3 =>
        h3.textContent.includes('Invitaciones Pendientes')
    );

    if (tituloInvitaciones) {
        const sectionInvitaciones = tituloInvitaciones.closest('.space-y-6');
        if (sectionInvitaciones) {
            const invitacionCards = sectionInvitaciones.querySelectorAll('[id^="invitacion-card-"]');
            // console.log('📊 Cards de invitaciones encontradas:', invitacionCards.length);

            if (invitacionCards.length === 0) {
                // console.log('🚫 Ocultando sección de invitaciones pendientes (sin cards)');
                sectionInvitaciones.style.display = 'none';
            } else {
                // console.log('👁️ Mostrando sección de invitaciones pendientes (con cards)');
                sectionInvitaciones.style.display = '';
            }
        }
    }
}

// Verificar estado vacío de proyectos compartidos
function verificarEstadoVacioCompartidos() {
    // console.log('🔍 Verificando estado vacío de proyectos compartidos...');

    // Buscar específicamente el grid de proyectos compartidos
    const tituloCompartidos = Array.from(document.querySelectorAll('h3')).find(h3 =>
        h3.textContent.includes('Proyectos Colaborativos')
    );

    if (tituloCompartidos) {
        const sectionCompartidos = tituloCompartidos.closest('.space-y-6');
        if (sectionCompartidos) {
            const compartidoCards = sectionCompartidos.querySelectorAll('[id^="compartido-card-"]');
            // console.log('📊 Cards de proyectos compartidos encontradas:', compartidoCards.length);

            if (compartidoCards.length === 0) {
                // console.log('🚫 Ocultando sección de proyectos compartidos (sin cards)');
                sectionCompartidos.style.display = 'none';
            } else {
                // console.log('👁️ Mostrando sección de proyectos compartidos (con cards)');
                sectionCompartidos.style.display = '';
            }
        }
    }
}

// Verificar si mostrar estado completamente vacío
function verificarEstadoCompletoVacio() {
    const invitacionCards = document.querySelectorAll('[id^="invitacion-card-"]');
    const compartidoCards = document.querySelectorAll('[id^="compartido-card-"]');

    if (invitacionCards.length === 0 && compartidoCards.length === 0) {
        // Mostrar estado vacío completo si no existe
        const estadoVacio = document.querySelector('.py-20.text-center');
        if (!estadoVacio) {
            const container = document.querySelector('.space-y-10');
            if (container) {
                const estadoVacioHTML = `
                    <div class="py-20 text-center estado-vacio">
                        <div class="mb-8">
                            <div class="flex items-center justify-center w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-r from-zinc-200 to-zinc-300 dark:from-zinc-700 dark:to-zinc-800">
                                <svg class="w-12 h-12 text-zinc-500 dark:text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
                                </svg>
                            </div>
                            <h3 class="mb-2 text-xl font-semibold text-zinc-700 dark:text-zinc-300">¡Aún no tienes colaboraciones!</h3>
                            <p class="max-w-md mx-auto text-zinc-500 dark:text-zinc-400">Cuando alguien te invite a colaborar en un proyecto, aparecerá aquí para que puedas aceptar o rechazar la invitación.</p>
                        </div>
                    </div>
                `;
                container.innerHTML += estadoVacioHTML;
            }
        }
    }
}

// ============================================
// FUNCIONES DE INVITACIONES
// ============================================

// Función para aceptar invitación
async function aceptarInvitacion(invitacionId) {
    try {
        showLoadingToast('Aceptando invitación...');

        const response = await fetch(`/diagramador/invitaciones/${invitacionId}/aceptar`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content')
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (data.success) {
            cerrarToastsLoading(); // Cerrar toasts de loading
            showSuccessToast('¡Invitación aceptada correctamente!');

            // Eliminar de los sets de tracking
            ultimasInvitacionesIds.delete(invitacionId);
            invitacionesYaNotificadas.delete(invitacionId);

            // Eliminar card de invitación dinámicamente
            eliminarCardInvitacion(invitacionId);

            // ✨ CREAR NUEVA CARD DE PROYECTO COMPARTIDO
            if (data.proyecto) {
                // console.log('📦 Datos del proyecto recibidos del servidor:', data.proyecto);
                // console.log('🎯 Iniciando creación de card de proyecto compartido...');

                // Pequeño delay para asegurar que la eliminación se complete
                setTimeout(() => {
                    agregarCardCompartido(data.proyecto);
                    // console.log('✅ Función agregarCardCompartido ejecutada');

                    // Verificar estados después de que todo esté listo
                    setTimeout(() => {
                        verificarEstadoVacioInvitaciones();
                        verificarEstadoVacioCompartidos();
                    }, 200);
                }, 100);
            } else {
                console.warn('⚠️ No se recibieron datos del proyecto del servidor');
            }

            // Verificar estado completamente vacío después de todo y recalcular
            setTimeout(() => {
                // console.log('🔍 Estado final - verificando después de 800ms...');
                const invitacionesFinal = document.querySelectorAll('[id^="invitacion-card-"]');
                const compartidosFinal = document.querySelectorAll('[id^="compartido-card-"]');
                // console.log('📈 Estado final: Invitaciones:', invitacionesFinal.length, 'Compartidos:', compartidosFinal.length);
                verificarEstadoCompletoVacio();
                // Recalculación final para asegurar precisión total
                const estadoFinal = recalcularContadores();
                // console.log('🎯 Contadores finales sincronizados:', estadoFinal);
            }, 900);

        } else {
            cerrarToastsLoading();
            showErrorToast(data.message || 'Error al aceptar la invitación');
        }
    } catch (error) {
        console.error('Error completo:', error);
        showErrorToast('Error de conexión. Intenta nuevamente.');
    }
}

// Función para rechazar invitación
async function rechazarInvitacion(invitacionId) {
    try {
        showLoadingToast('Rechazando invitación...');

        const response = await fetch(`/diagramador/invitaciones/${invitacionId}/rechazar`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content')
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (data.success) {
            cerrarToastsLoading(); // Cerrar toasts de loading
            showSuccessToast('Invitación rechazada correctamente');

            // Eliminar de los sets de tracking
            ultimasInvitacionesIds.delete(invitacionId);
            invitacionesYaNotificadas.delete(invitacionId);

            // Eliminar card de invitación dinámicamente
            eliminarCardInvitacion(invitacionId);

            // console.log('✅ Invitación rechazada - ID:', invitacionId);

            // Verificar estado vacío y recalcular después de un delay
            setTimeout(() => {
                verificarEstadoCompletoVacio();
                recalcularContadores(); // Asegurar contadores precisos
            }, 700);

        } else {
            cerrarToastsLoading();
            showErrorToast(data.message || 'Error al rechazar la invitación');
        }
    } catch (error) {
        console.error('Error completo:', error);
        showErrorToast('Error de conexión. Intenta nuevamente.');
    }
}

// ============================================
// FUNCIONES DEL MODAL PREMIUM
// ============================================

// Función para mostrar el modal de salir del proyecto
function salirDelProyecto(proyectoId, nombreProyecto) {
    // console.log('salirDelProyecto llamada con:', { proyectoId, nombreProyecto });

    if (!proyectoId || proyectoId === 'null' || proyectoId === null) {
        console.error('ID de proyecto inválido:', proyectoId);
        showErrorToast('Error: ID de proyecto inválido');
        return;
    }

    proyectoIdParaSalir = proyectoId;
    document.getElementById('salirProyectoMensaje').textContent =
        `¿Estás seguro de que deseas salir del proyecto "${nombreProyecto}"? Ya no podrás colaborar en este proyecto a menos que te inviten nuevamente.`;

    const modal = document.getElementById('salirProyectoModal');
    modal.classList.remove('hidden');

    // Agregar event listener para cerrar al hacer clic fuera del modal
    setTimeout(() => {
        modal.addEventListener('click', (e) => {
            if (e.target.id === 'salirProyectoModal') {
                cerrarModalSalir();
            }
        });
    }, 100);
}

// Función para cerrar el modal con animación
function cerrarModalSalir() {
    const modal = document.getElementById('salirProyectoModal');
    const modalContent = modal.querySelector('.modal-content');

    // Animación de salida
    modalContent.style.animation = 'none';
    modalContent.style.transform = 'scale(0.9)';
    modalContent.style.opacity = '0';

    setTimeout(() => {
        modal.classList.add('hidden');
        proyectoIdParaSalir = null;

        // Resetear estilos para próxima apertura
        modalContent.style.transform = '';
        modalContent.style.opacity = '';
    }, 200);
}

// Función para confirmar salir del proyecto
async function confirmarSalirProyecto() {
    // console.log('confirmarSalirProyecto llamada con proyectoIdParaSalir:', proyectoIdParaSalir);

    if (!proyectoIdParaSalir) {
        console.error('No hay ID de proyecto para salir');
        showErrorToast('Error: No se pudo identificar el proyecto');
        return;
    }

    // Guardar el ID antes de cerrar el modal
    const proyectoIdTemp = proyectoIdParaSalir;

    try {
        showLoadingToast('Saliendo del proyecto...');
        cerrarModalSalir();

        const url = `/diagramador/proyectos/${proyectoIdTemp}/salir`;
        // console.log('Enviando petición a:', url);

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content')
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (data.success) {
            cerrarToastsLoading(); // Cerrar toasts de loading
            showSuccessToast('Has salido del proyecto exitosamente');

            // Eliminar card de proyecto compartido dinámicamente
            eliminarCardCompartido(proyectoIdTemp);

            // Verificar estado vacío después de un delay
            setTimeout(() => {
                verificarEstadoCompletoVacio();
            }, 600);

        } else {
            cerrarToastsLoading();
            showErrorToast(data.message || 'Error al salir del proyecto');
        }
    } catch (error) {
        console.error('Error completo:', error);
        showErrorToast('Error de conexión. Intenta nuevamente.');
    }
}

// ============================================
// SISTEMA DE NOTIFICACIONES EN TIEMPO REAL
// ============================================

// Función para verificar proyectos compartidos eliminados
async function verificarProyectosEliminados() {
    if (verificandoInvitaciones) return; // Usar la misma variable para evitar múltiples verificaciones

    try {
        // console.log('🔍 Verificando proyectos compartidos eliminados...');

        const response = await fetch('/diagramador/proyectos/verificar-acceso', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content')
            }
        });

        if (response.ok) {
            const data = await response.json();

            if (data.success) {
                const proyectosActualesIds = new Set(data.proyectos_compartidos.map(p => p.id));
                // console.log('📈 Proyectos actuales del servidor:', proyectosActualesIds);

                // Verificar qué cards existen en el DOM
                const cardsCompartidas = document.querySelectorAll('[id^="compartido-card-"]');
                // console.log('📊 Cards en DOM:', cardsCompartidas.length);

                cardsCompartidas.forEach(card => {
                    const cardId = parseInt(card.id.replace('compartido-card-', ''));

                    // Si la card existe en el DOM pero no en los datos del servidor
                    if (!proyectosActualesIds.has(cardId)) {
                        // console.log('🚨 Proyecto eliminado detectado - ID:', cardId);

                        // Buscar el nombre del proyecto desde el DOM para la notificación
                        const nombreProyecto = card.querySelector('h4')?.textContent || 'Proyecto';

                        // Mostrar notificación específica
                        showErrorToast(`🚫 Has sido eliminado como colaborador de "${nombreProyecto}"`);

                        // Eliminar la card con animación
                        eliminarCardCompartido(cardId);

                        // console.log('✅ Card de proyecto eliminada automáticamente:', nombreProyecto);
                    }
                });
            }
        } else {
            console.warn('⚠️ Error al verificar proyectos:', response.status);
        }
    } catch (error) {
        console.error('❌ Error al verificar proyectos eliminados:', error);
    }
}

// Función para verificar nuevas invitaciones
async function verificarNuevasInvitaciones() {
    if (verificandoInvitaciones) return;

    try {
        verificandoInvitaciones = true;

        const response = await fetch('/diagramador/invitaciones/verificar', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content')
            }
        });

        if (response.ok) {
            const data = await response.json();

            if (data.nuevas_invitaciones && data.nuevas_invitaciones.length > 0) {
                let invitacionesReales = [];

                // Obtener IDs actuales en el DOM para sincronizar
                const invitacionesEnDOM = new Set();
                document.querySelectorAll('[id^="invitacion-card-"]').forEach(card => {
                    const id = parseInt(card.id.replace('invitacion-card-', ''));
                    invitacionesEnDOM.add(id);
                });

                // Procesar cada invitación y verificar si es realmente nueva
                data.nuevas_invitaciones.forEach(invitacion => {
                    const invitacionId = parseInt(invitacion.id);

                    // Solo agregar si NO está en el DOM y NO está en nuestro tracking
                    if (!invitacionesEnDOM.has(invitacionId) && !ultimasInvitacionesIds.has(invitacionId)) {
                        // Es una invitación nueva
                        ultimasInvitacionesIds.add(invitacionId);
                        invitacionesReales.push(invitacion);

                        // Agregar la card dinámicamente
                        agregarCardInvitacion(invitacion);

                        // Mostrar notificación solo una vez por invitación
                        if (!invitacionesYaNotificadas.has(invitacionId)) {
                            invitacionesYaNotificadas.add(invitacionId);
                            showSuccessToast(`📩 Nueva invitación de ${invitacion.proyectos.users.name} para "${invitacion.proyectos.nombre}"`);
                        }
                    }
                });

                // Limpiar IDs que ya no existen en el servidor
                const idsDelServidor = new Set(data.nuevas_invitaciones.map(inv => parseInt(inv.id)));

                // Eliminar de nuestro tracking los IDs que ya no están en el servidor
                ultimasInvitacionesIds.forEach(id => {
                    if (!idsDelServidor.has(id)) {
                        ultimasInvitacionesIds.delete(id);
                        invitacionesYaNotificadas.delete(id);
                    }
                });

                // Log para debugging
                // console.log(`Invitaciones procesadas: ${invitacionesReales.length} nuevas de ${data.nuevas_invitaciones.length} total`);
                // console.log(`IDs en tracking:`, Array.from(ultimasInvitacionesIds));
                // console.log(`IDs en DOM:`, Array.from(invitacionesEnDOM));
            } else {
                // Si no hay invitaciones en el servidor, limpiar todo
                if (data.nuevas_invitaciones && data.nuevas_invitaciones.length === 0) {
                    ultimasInvitacionesIds.clear();
                    invitacionesYaNotificadas.clear();
                }
            }
        }
    } catch (error) {
        console.error('Error al verificar invitaciones:', error);
    } finally {
        verificandoInvitaciones = false;
    }
}

// Inicializar verificación de invitaciones y proyectos eliminados cada 3-5 segundos (aleatorio para evitar sobrecarga)
function inicializarVerificacionInvitaciones() {
    const verificar = () => {
        verificarNuevasInvitaciones();

        // También verificar proyectos eliminados
        setTimeout(() => {
            verificarProyectosEliminados();
        }, 1000); // Verificar 1 segundo después de las invitaciones

        // Programar la siguiente verificación entre 3-5 segundos
        const tiempoEspera = Math.random() * 2000 + 3000; // 3000-5000ms
        setTimeout(verificar, tiempoEspera);
    };

    // Inicializar las IDs existentes al cargar la página
    const invitacionesExistentes = document.querySelectorAll('[id^="invitacion-card-"]');
    // console.log(`Inicializando con ${invitacionesExistentes.length} invitaciones existentes`);

    invitacionesExistentes.forEach(card => {
        const id = parseInt(card.id.replace('invitacion-card-', ''));
        ultimasInvitacionesIds.add(id);
        invitacionesYaNotificadas.add(id);
        // console.log(`ID registrado: ${id}`);
    });

    // console.log(`Sets inicializados - Tracking: ${ultimasInvitacionesIds.size} IDs, Notificadas: ${invitacionesYaNotificadas.size} IDs`);

    // Iniciar verificaciones después de 5 segundos
    setTimeout(verificar, 5000);
}

// Función para limpiar manualmente el tracking (útil para debugging)
function limpiarTrackingInvitaciones() {
    ultimasInvitacionesIds.clear();
    invitacionesYaNotificadas.clear();
    // console.log('Sets de tracking limpiados');
}

// ============================================
// SISTEMA DE NOTIFICACIONES TOAST PREMIUM
// ============================================

// Función base para mostrar toast
function showToast(message, type, duration = 4000) {
    const toast = document.createElement('div');

    const configs = {
        success: {
            bg: 'bg-gradient-to-r from-green-500 to-emerald-600 dark:from-green-600 dark:to-emerald-700',
            icon: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>'
        },
        error: {
            bg: 'bg-gradient-to-r from-red-500 to-pink-600 dark:from-red-600 dark:to-pink-700',
            icon: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>'
        },
        loading: {
            bg: 'bg-gradient-to-r from-blue-500 to-indigo-600 dark:from-blue-600 dark:to-indigo-700',
            icon: '<svg class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>'
        }
    };

    const config = configs[type] || configs.loading;

    toast.innerHTML = `
        <div class="${config.bg} text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center transform transition-all duration-300 translate-x-full backdrop-blur-sm ring-1 ring-white/20">
            <div class="flex-shrink-0 p-1 mr-3 rounded-lg bg-white/20">${config.icon}</div>
            <div class="flex-grow text-sm font-medium">${message}</div>
            <button onclick="this.parentElement.parentElement.remove()" class="p-2 ml-3 transition-all duration-200 rounded-lg hover:bg-white/20 hover:scale-110">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
        </div>
    `;

    document.getElementById('toast-container').appendChild(toast);

    // Animación de entrada
    setTimeout(() => {
        toast.firstElementChild.classList.remove('translate-x-full');
    }, 100);

    // Auto remove
    if (duration > 0) {
        setTimeout(() => {
            if (toast.parentElement) {
                toast.firstElementChild.classList.add('translate-x-full');
                setTimeout(() => toast.remove(), 300);
            }
        }, duration);
    }

    return toast;
}

function showSuccessToast(message) {
    return showToast(message, 'success');
}

function showErrorToast(message) {
    return showToast(message, 'error');
}

function showLoadingToast(message) {
    return showToast(message, 'loading', 0);
}

// Función para cerrar toasts de loading
function cerrarToastsLoading() {
    const toastsContainer = document.getElementById('toast-container');
    if (toastsContainer) {
        const loadingToasts = toastsContainer.querySelectorAll('[class*="bg-gradient-to-r from-blue-500"]');
        loadingToasts.forEach(toast => {
            const parentDiv = toast.parentElement;
            if (parentDiv) {
                toast.classList.add('translate-x-full');
                setTimeout(() => parentDiv.remove(), 300);
            }
        });
    }
}

// ============================================
// INICIALIZACIÓN
// ============================================

// Ejecutar verificación inicial al cargar la página
document.addEventListener('DOMContentLoaded', function() {
    // console.log('🚀 Vista compartidos cargada - Sistema dinámico activo');

    // Recalcular contadores al cargar para asegurar sincronización inicial
    setTimeout(() => {
        // console.log('🔧 Sincronización inicial de contadores...');
        const estadoInicial = recalcularContadores();
        // console.log('📊 Estado inicial sincronizado:', estadoInicial);
    }, 500);

    // Inicializar sistema de verificación con intervalos aleatorios
    inicializarVerificacionInvitaciones();

    // Sincronización periódica de contadores cada 10 segundos
    setInterval(() => {
        // console.log('🔄 Sincronización periódica de contadores...');
        recalcularContadores();
    }, 10000);

    // console.log('✅ Sistema de contadores inteligentes activado');
    // console.log('📡 Sistema de detección de eliminación de colaboradores activo');
});
</script>
@endsection
