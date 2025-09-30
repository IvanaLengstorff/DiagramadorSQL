@extends('panel')

@if (isset($proyecto))
    <script>
        window.proyectoData = {
            id: {{ $proyecto->id }},
            nombre: "{{ $proyecto->nombre }}",
            sql: @json(
                $proyecto->tablas->map(function ($tabla) {
                        if (!empty($tabla->sql_descripcion)) {
                            return $tabla->sql_descripcion;
                        }
                        $sql = "CREATE TABLE {$tabla->nombre} (\n";
                        $atributos = [];
                        foreach ($tabla->atributos as $attr) {
                            $nullable = $attr->nullable ? '' : ' NOT NULL';
                            $atributos[] = "    {$attr->nombre} {$attr->tipo_dato}{$nullable}";
                        }
                        $sql .= implode(",\n", $atributos);
                        $sql .= "\n);";
                        return $sql;
                    })->filter()->implode("\n\n")),
            isEditing: true,
            userId: {{ auth()->id() }},
            ownerId: {{ $proyecto->users_id ?? 'null' }},
            isOwner: {{ auth()->id() == ($proyecto->users_id ?? 'null') ? 'true' : 'false' }}
        };
        console.log('🔍 SQL cargado para proyecto:', window.proyectoData.sql.length, 'caracteres');
        console.log('📋 SQL Preview:', window.proyectoData.sql.substring(0, 200) + '...');
    </script>
@else
    <script>
        window.proyectoData = {
            id: null,
            nombre: "",
            sql: "",
            isEditing: false,
            userId: {{ auth()->id() }},
            ownerId: null,
            isOwner: false
        };
    </script>
@endif

<meta name="csrf-token" content="{{ csrf_token() }}">

<style>
    #line-nums::-webkit-scrollbar {
        display: none;
    }

    #line-nums {
        -ms-overflow-style: none;
        /* IE/Edge */
        scrollbar-width: none;
        /* Firefox */
    }

    /* ===== ESTILOS GLOBALES PARA FORMULARIOS DUAL THEME ===== */

    /* Inputs, Selects y Textareas globales - Modo Oscuro por defecto */
    input[type="text"],
    input[type="number"],
    input[type="email"],
    input[type="password"],
    select,
    textarea {
        background-color: #3f3f46 !important;
        border: 1px solid #52525b !important;
        color: #ffffff !important;
        transition: all 0.2s ease;
        padding: 8px 12px;
        border-radius: 6px;
        font-size: 14px;
        font-weight: 400;
    }

    input[type="text"]:focus,
    input[type="number"]:focus,
    input[type="email"]:focus,
    input[type="password"]:focus,
    select:focus,
    textarea:focus {
        border-color: #8b5cf6 !important;
        outline: none !important;
        box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1) !important;
        background-color: #3f3f46 !important;
        color: #ffffff !important;
    }

    /* Modo Claro para formularios - Más específico */
    body.light input[type="text"],
    body.light input[type="number"],
    body.light input[type="email"],
    body.light input[type="password"],
    body.light select,
    body.light textarea {
        background-color: #ffffff !important;
        border: 1px solid #cbd5e1 !important;
        color: #1e293b !important;
        font-weight: 500;
    }

    body.light input[type="text"]:focus,
    body.light input[type="number"]:focus,
    body.light input[type="email"]:focus,
    body.light input[type="password"]:focus,
    body.light select:focus,
    body.light textarea:focus {
        border-color: #8b5cf6 !important;
        box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1) !important;
        background-color: #ffffff !important;
        color: #1e293b !important;
    }

    /* Opciones de Select - Más específico */
    select option {
        background-color: #3f3f46 !important;
        color: #ffffff !important;
        padding: 8px;
        font-weight: 400;
    }

    body.light select option {
        background-color: #ffffff !important;
        color: #1e293b !important;
        font-weight: 500;
    }

    /* Select específico para Safari y otros navegadores */
    body.light select {
        -webkit-appearance: none;
        -moz-appearance: none;
        appearance: none;
        background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
        background-position: right 8px center;
        background-repeat: no-repeat;
        background-size: 16px 12px;
        padding-right: 32px;
    }

    select {
        -webkit-appearance: none;
        -moz-appearance: none;
        appearance: none;
        background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%239ca3af' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
        background-position: right 8px center;
        background-repeat: no-repeat;
        background-size: 16px 12px;
        padding-right: 32px;
    }

    /* Checkboxes y Radio buttons */
    input[type="checkbox"],
    input[type="radio"] {
        accent-color: #8b5cf6;
        background-color: #3f3f46;
        border: 1px solid #52525b;
        width: 16px;
        height: 16px;
    }

    body.light input[type="checkbox"],
    body.light input[type="radio"] {
        background-color: #ffffff;
        border: 1px solid #cbd5e1;
        accent-color: #8b5cf6;
    }

    /* Labels globales - Más específico */
    label {
        color: #ffffff !important;
        font-weight: 500;
        transition: color 0.2s ease;
        font-size: 14px;
    }

    body.light label {
        color: #1e293b !important;
        font-weight: 600;
    }

    /* Texto general en modales */
    .modal-tabla-content *:not(input):not(select):not(textarea):not(button),
    .modal-relacion-content *:not(input):not(select):not(textarea):not(button) {
        color: #ffffff;
    }

    body.light .modal-tabla-content *:not(input):not(select):not(textarea):not(button),
    body.light .modal-relacion-content *:not(input):not(select):not(textarea):not(button) {
        color: #1e293b;
    }

    /* Forzar color de texto para elementos específicos */
    .modal-tabla-content .text-gray-300,
    .modal-tabla-content .text-gray-400,
    .modal-tabla-content .text-zinc-400,
    .modal-relacion-content .text-gray-300,
    .modal-relacion-content .text-gray-400,
    .modal-relacion-content .text-zinc-400 {
        color: #d1d5db !important;
    }

    body.light .modal-tabla-content .text-gray-300,
    body.light .modal-tabla-content .text-gray-400,
    body.light .modal-tabla-content .text-zinc-400,
    body.light .modal-relacion-content .text-gray-300,
    body.light .modal-relacion-content .text-gray-400,
    body.light .modal-relacion-content .text-zinc-400 {
        color: #64748b !important;
    }

    /* Secciones informativas específicas */
    .modal-relacion-content .bg-zinc-700,
    .modal-relacion-content .bg-zinc-600 {
        background-color: #3f3f46 !important;
        border: 1px solid #52525b;
    }

    body.light .modal-relacion-content .bg-zinc-700,
    body.light .modal-relacion-content .bg-zinc-600 {
        background-color: #f1f5f9 !important;
        border: 1px solid #cbd5e1;
    }

    /* Títulos de características con colores específicos */
    .modal-relacion-content .text-purple-400,
    .modal-relacion-content .text-green-400,
    .modal-relacion-content .text-blue-400 {
        font-weight: 600;
    }

    body.light .modal-relacion-content .text-purple-400 {
        color: #7c3aed !important;
    }

    body.light .modal-relacion-content .text-green-400 {
        color: #059669 !important;
    }

    body.light .modal-relacion-content .text-blue-400 {
        color: #2563eb !important;
    }

    /* Listas de características */
    .modal-relacion-content ul li {
        color: #d1d5db !important;
    }

    body.light .modal-relacion-content ul li {
        color: #374151 !important;
    }

    .modal-relacion-content ul li strong {
        color: #ffffff !important;
    }

    body.light .modal-relacion-content ul li strong {
        color: #1e293b !important;
    }

    /* Títulos de sección específicos */
    .modal-relacion-content h5 {
        color: #ffffff !important;
    }

    body.light .modal-relacion-content h5 {
        color: #1e293b !important;
    }

    /* ===== BADGES Y ETIQUETAS EN TIPOS DE RELACIÓN ===== */

    /* Badges de cardinalidad (1:N, 1:1, 0:N) */
    .modal-relacion-content .bg-yellow-600 {
        background-color: #d97706 !important;
        /* amber-600 más visible */
        color: #ffffff !important;
        font-weight: 600;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
    }

    body.light .modal-relacion-content .bg-yellow-600 {
        background-color: #f59e0b !important;
        /* amber-500 */
        color: #1f2937 !important;
        /* gray-800 */
        font-weight: 700;
        border: 1px solid #d97706;
    }

    /* Badge de Especialización (Herencia) */
    .modal-relacion-content .bg-white {
        background-color: #e5e7eb !important;
        /* gray-200 */
        color: #1f2937 !important;
        /* gray-800 */
        font-weight: 600;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
        border: 1px solid #d1d5db;
    }

    body.light .modal-relacion-content .bg-white {
        background-color: #374151 !important;
        /* gray-700 */
        color: #ffffff !important;
        font-weight: 700;
        border: 1px solid #1f2937;
    }

    /* Badges de Composición (NOT NULL + PK) */
    .modal-relacion-content .bg-green-600 {
        background-color: #059669 !important;
        /* emerald-600 */
        color: #ffffff !important;
        font-weight: 600;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
    }

    body.light .modal-relacion-content .bg-green-600 {
        background-color: #047857 !important;
        /* emerald-700 */
        color: #ffffff !important;
        font-weight: 700;
    }

    /* Badges de Agregación (NULLABLE + PK) */
    .modal-relacion-content .bg-green-400 {
        background-color: #22c55e !important;
        /* green-500 */
        color: #1f2937 !important;
        /* gray-800 */
        font-weight: 600;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
        border: 1px solid #16a34a;
    }

    body.light .modal-relacion-content .bg-green-400 {
        background-color: #16a34a !important;
        /* green-600 */
        color: #ffffff !important;
        font-weight: 700;
    }

    .modal-relacion-content .text-green-900 {
        color: #1f2937 !important;
        /* gray-800 más legible */
    }

    body.light .modal-relacion-content .text-green-900 {
        color: #ffffff !important;
    }

    /* ===== ICONOS DE TIPOS DE RELACIÓN ===== */

    /* Icono de Herencia - fondo blanco en modo oscuro */
    .modal-relacion-content .bg-white.rounded svg {
        color: #1f2937 !important;
        /* gray-800 */
    }

    /* Icono de Herencia - fondo gris oscuro en modo claro con flecha blanca */
    body.light .modal-relacion-content .bg-white.rounded {
        background-color: #374151 !important;
        /* gray-700 */
        border: 2px solid #1f2937;
    }

    body.light .modal-relacion-content .bg-white.rounded svg {
        color: #ffffff !important;
        /* Flecha blanca en modo claro */
    }

    /* Iconos con mejor contraste */
    .modal-relacion-content .bg-green-500 svg,
    .modal-relacion-content .bg-green-400 svg {
        filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.3));
    }

    body.light .modal-relacion-content .bg-green-400 {
        border-color: #16a34a !important;
    }

    body.light .modal-relacion-content .text-green-900 {
        color: #ffffff !important;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
    }

    /* ===== MEJORAR CONTRASTE GENERAL DE BADGES ===== */

    .modal-relacion-content span[class*="px-2 py-1"] {
        text-shadow: none;
        letter-spacing: 0.025em;
        font-size: 11px;
        line-height: 1.2;
        padding: 4px 8px !important;
        border-radius: 4px !important;
    }

    body.light .modal-relacion-content span[class*="px-2 py-1"] {
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
    }

    /* Placeholder text - Más específico */
    input::placeholder,
    textarea::placeholder {
        color: #9ca3af !important;
        opacity: 0.7;
    }

    body.light input::placeholder,
    body.light textarea::placeholder {
        color: #64748b !important;
        opacity: 0.8;
    }

    /* Estilos específicos para modales */
    .modal-tabla-content input,
    .modal-tabla-content select,
    .modal-tabla-content textarea,
    .modal-relacion-content input,
    .modal-relacion-content select,
    .modal-relacion-content textarea {
        background-color: #3f3f46 !important;
        border: 1px solid #52525b !important;
        color: #ffffff !important;
        font-weight: 400;
    }

    body.light .modal-tabla-content input,
    body.light .modal-tabla-content select,
    body.light .modal-tabla-content textarea,
    body.light .modal-relacion-content input,
    body.light .modal-relacion-content select,
    body.light .modal-relacion-content textarea {
        background-color: #ffffff !important;
        border: 1px solid #cbd5e1 !important;
        color: #1e293b !important;
        font-weight: 500;
    }

    /* ===== ESTILOS PARA BARRA DE HERRAMIENTAS ADAPTABLE A TEMAS ===== */

    /* Contenedor principal de la toolbar */
    .toolbar-container {
        transition: all 0.2s ease;
    }

    /* Modo Oscuro (por defecto) */
    .toolbar-container {
        background-color: #27272a !important;
        /* zinc-800 */
        border: 1px solid transparent;
    }

    /* Modo Claro */
    body.light .toolbar-container {
        background-color: #f1f5f9 !important;
        /* slate-100 */
        border: 1px solid #e2e8f0 !important;
        /* slate-200 */
        box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
    }

    /* Botones principales - mantienen sus colores originales en ambos modos */
    .toolbar-container button {
        transition: all 0.2s ease;
        font-weight: 500;
    }

    /* Indicador de estado */
    #estado-guardado {
        transition: all 0.2s ease;
    }

    /* Modo Oscuro - Indicador */
    #estado-guardado {
        background-color: #3f3f46 !important;
        /* zinc-700 */
        color: #d1d5db !important;
        /* gray-300 */
    }

    #estado-guardado #indicador-estado {
        background-color: #9ca3af !important;
        /* gray-400 */
    }

    #estado-guardado #texto-estado {
        color: #d1d5db !important;
        /* gray-300 */
    }

    /* Modo Claro - Indicador */
    body.light #estado-guardado {
        background-color: #e2e8f0 !important;
        /* slate-200 */
        color: #334155 !important;
        /* slate-700 */
        border: 1px solid #cbd5e1 !important;
        /* slate-300 */
    }

    body.light #estado-guardado #indicador-estado {
        background-color: #64748b !important;
        /* slate-500 */
    }

    body.light #estado-guardado #texto-estado {
        color: #334155 !important;
        /* slate-700 */
    }

    /* Nombre del proyecto editable */
    #nombre-proyecto-display {
        transition: all 0.2s ease;
    }

    /* Modo Oscuro - Nombre proyecto */
    #nombre-proyecto-display {
        background-color: #3f3f46 !important;
        /* zinc-700 */
        color: #ffffff !important;
    }

    #nombre-proyecto-display:hover {
        background-color: #52525b !important;
        /* zinc-600 */
    }

    #nombre-proyecto-display #nombre-proyecto-texto {
        color: #ffffff !important;
    }

    /* Modo Claro - Nombre proyecto */
    body.light #nombre-proyecto-display {
        background-color: #e2e8f0 !important;
        /* slate-200 */
        color: #1e293b !important;
        /* slate-800 */
        border: 1px solid #cbd5e1 !important;
        /* slate-300 */
    }

    body.light #nombre-proyecto-display:hover {
        background-color: #cbd5e1 !important;
        /* slate-300 */
    }

    body.light #nombre-proyecto-display #nombre-proyecto-texto {
        color: #1e293b !important;
        /* slate-800 */
    }

    /* SVG icons - se adaptan al color del texto */
    .toolbar-container svg {
        transition: color 0.2s ease;
    }

    /* Asegurar que los botones principales mantengan sus colores */
    .toolbar-container button.bg-emerald-600,
    .toolbar-container button.bg-blue-600,
    .toolbar-container button.bg-purple-600,
    .toolbar-container button.bg-amber-600,
    .toolbar-container button.bg-teal-600 {
        color: white !important;
    }

    .toolbar-container button.bg-emerald-600 svg,
    .toolbar-container button.bg-blue-600 svg,
    .toolbar-container button.bg-purple-600 svg,
    .toolbar-container button.bg-amber-600 svg,
    .toolbar-container button.bg-teal-600 svg {
        color: white !important;
        stroke: white !important;
    }

    /* Estados hover de botones principales */
    .toolbar-container button.bg-emerald-600:hover {
        background-color: #059669 !important;
        /* emerald-700 */
    }

    .toolbar-container button.bg-blue-600:hover {
        background-color: #1d4ed8 !important;
        /* blue-700 */
    }

    .toolbar-container button.bg-purple-600:hover {
        background-color: #7c3aed !important;
        /* purple-700 */
    }

    .toolbar-container button.bg-amber-600:hover {
        background-color: #d97706 !important;
        /* amber-700 */
    }

    .toolbar-container button.bg-teal-600:hover {
        background-color: #0f766e !important;
        /* teal-700 */
    }

    /* ===== ESTILOS PARA PANEL DE COLABORADORES ADAPTABLE A TEMAS ===== */

    /* Contenedor principal del panel */
    .collaborators-panel {
        transition: background-color 0.2s ease, border-color 0.2s ease;
    }

    /* Modo Oscuro - Panel principal */
    .collaborators-panel {
        background-color: #27272a !important;
        /* zinc-800 */
        border: 1px solid #3f3f46;
        /* zinc-700 */
    }

    /* Modo Claro - Panel principal */
    body.light .collaborators-panel {
        background-color: #ffffff !important;
        border: 1px solid #e2e8f0 !important;
        /* slate-200 */
        box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
    }

    /* Botón de toggle optimizado */
    .collaborators-toggle-btn {
        transition: background-color 0.15s ease, color 0.15s ease;
    }

    .collaborators-toggle-btn:hover {
        background-color: rgba(255, 255, 255, 0.1);
    }

    body.light .collaborators-toggle-btn:hover {
        background-color: rgba(0, 0, 0, 0.05);
    }

    /* Cards de colaboradores optimizadas */
    .collaborator-card {
        transition: background-color 0.15s ease, transform 0.15s ease;
        position: relative;
    }

    /* Modo Oscuro - Cards */
    .collaborator-card {
        background-color: #3f3f46 !important;
        /* zinc-700 */
        border: 1px solid #52525b;
        /* zinc-600 */
    }

    /* Modo Claro - Cards */
    body.light .collaborator-card {
        background-color: #f8fafc !important;
        /* slate-50 */
        border: 1px solid #cbd5e1 !important;
        /* slate-300 */
        box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.08);
    }

    body.light .collaborator-card:hover {
        background-color: #f1f5f9 !important;
        /* slate-100 */
        transform: translateY(-1px);
    }

    /* Hover effects optimizados */
    .collaborator-card:hover {
        background-color: #52525b !important;
        /* zinc-600 */
        transform: translateY(-1px);
    }

    /* Avatar optimizado */
    .avatar {
        transition: transform 0.15s ease;
        position: relative;
    }

    .avatar:hover {
        transform: scale(1.05);
    }

    /* Indicadores de estado optimizados */
    .status-indicator {
        transition: transform 0.15s ease;
        position: relative;
    }

    /* Badges optimizados */
    .user-badge,
    .owner-badge {
        text-shadow: none;
        font-weight: 500;
    }

    /* Estado de actividad optimizado */
    .activity-status {
        display: flex;
        align-items: center;
        gap: 4px;
    }

    /* Contador de colaboradores - sin animaciones */
    .collaborators-panel h3 span:last-child {
        font-weight: 600;
    }

    /* Toggle icon optimizado */
    #colaboradores-toggle-icon {
        transition: transform 0.2s ease;
    }

    /* Cuando la lista está colapsada */
    #colaboradores-list.collapsed+#colaboradores-toggle-icon,
    #colaboradores-list[style*="display: none"]~button #colaboradores-toggle-icon {
        transform: rotate(-90deg);
    }

    /* Modo claro - textos mejorados para visibilidad */
    body.light .collaborators-panel h3 {
        color: #0f172a !important;
        /* slate-900 */
    }

    body.light .collaborator-card .font-semibold {
        color: #0f172a !important;
        /* slate-900 */
    }

    body.light .collaborator-card .text-zinc-400 {
        color: #475569 !important;
        /* slate-600 */
    }

    /* Mejorar contraste de badges en modo claro */
    body.light .user-badge {
        background-color: #1e40af !important;
        /* blue-800 */
        color: #ffffff !important;
    }

    body.light .owner-badge {
        background: linear-gradient(to right, #d97706, #ea580c) !important;
        /* amber-600 to orange-600 */
        color: #ffffff !important;
    }

    /* Optimizar colores de estado de actividad para mejor visibilidad */
    body.light .text-green-500 {
        color: #16a34a !important;
        /* green-600 */
    }

    body.light .text-red-500 {
        color: #dc2626 !important;
        /* red-600 */
    }

    /* Mejorar visibilidad de indicadores de estado */
    body.light .bg-green-500 {
        background-color: #22c55e !important;
        /* green-500 mantener */
    }

    body.light .bg-gray-400 {
        background-color: #6b7280 !important;
        /* gray-500 más visible */
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
        .collaborators-panel {
            padding: 1rem;
        }

        .collaborator-card {
            padding: 0.75rem;
        }

        .collaborator-card .avatar {
            width: 2rem;
            height: 2rem;
        }

        .collaborator-card .flex-1 {
            margin-left: 0.5rem;
        }

        .user-badge,
        .owner-badge {
            font-size: 0.625rem;
            padding: 0.25rem 0.5rem;
        }
    }

    /* Smooth scroll para la lista de colaboradores */
    #colaboradores-list {
        transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        overflow: hidden;
    }

    /* Efectos de pulso mejorados para indicadores */
    @keyframes pulse-glow {

        0%,
        100% {
            box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7);
        }

        50% {
            box-shadow: 0 0 0 4px rgba(34, 197, 94, 0);
        }
    }

    .status-indicator.animate-pulse {
        animation: pulse-glow 2s infinite, pulse 2s infinite;
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
        .toolbar-container {
            padding: 1rem;
            gap: 0.5rem;
        }

        .toolbar-container button {
            padding: 0.5rem 0.75rem;
            font-size: 0.875rem;
        }

        .toolbar-container button svg {
            width: 1rem;
            height: 1rem;
        }
    }

    /* ===== CONTADOR DE COLABORADORES - CSS PERSONALIZADO ===== */
    .collaborators-count {
        margin-left: 0.25rem;
        padding: 0.125rem 0.5rem;
        font-size: 0.75rem;
        line-height: 1rem;
        border-radius: 9999px;
        transition: all 0.2s ease;
        font-weight: 600;
        display: inline-block;
    }

    /* Modo Oscuro - Contador */
    .collaborators-count {
        background-color: #52525b !important;
        /* zinc-600 */
        color: #e4e4e7 !important;
        /* zinc-200 */
    }

    /* Modo Claro - Contador */
    body.light .collaborators-count {
        background-color: #cbd5e1 !important;
        /* slate-300 */
        color: #374151 !important;
        /* gray-700 */
    }

    /* ===== BOTÓN TOGGLE COLABORADORES - CSS PERSONALIZADO ===== */
    .collaborators-toggle {
        padding: 0.5rem;
        border-radius: 0.5rem;
        transition: all 0.15s ease;
        cursor: pointer;
        border: none;
        outline: none;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    /* Modo Oscuro - Toggle */
    .collaborators-toggle {
        color: #9ca3af !important;
        /* zinc-400 */
        background-color: transparent;
    }

    .collaborators-toggle:hover {
        color: #ffffff !important;
        background-color: #3f3f46 !important;
        /* zinc-700 */
        transform: scale(1.05);
    }

    /* Modo Claro - Toggle */
    body.light .collaborators-toggle {
        color: #64748b !important;
        /* slate-500 */
    }

    body.light .collaborators-toggle:hover {
        color: #1e293b !important;
        /* slate-800 */
        background-color: #e2e8f0 !important;
        /* slate-200 */
    }

    /* SVG del toggle */
    .collaborators-toggle svg {
        width: 1.25rem;
        height: 1.25rem;
        transition: transform 0.2s ease;
    }

    /* ===== EDITOR SQL - CSS PERSONALIZADO ===== */

    /* Contenedor principal del editor */
    .sql-editor-container {
        display: flex;
        flex-direction: column;
        width: 100%;
        overflow: hidden;
        border-radius: 0.5rem;
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
        transition: all 0.2s ease;
    }

    /* Modo Oscuro - Contenedor */
    .sql-editor-container {
        background-color: #18181b !important;
        /* zinc-900 */
        color: #ffffff;
    }

    /* Modo Claro - Contenedor */
    body.light .sql-editor-container {
        background-color: #ffffff !important;
        color: #1f2937 !important;
        /* gray-800 */
        border: 1px solid #e5e7eb !important;
        /* gray-200 */
    }

    /* Header del editor */
    .sql-editor-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0.5rem 1rem;
        transition: background-color 0.2s ease;
    }

    /* Modo Oscuro - Header */
    .sql-editor-header {
        background-color: #27272a !important;
        /* zinc-800 */
    }

    /* Modo Claro - Header */
    body.light .sql-editor-header {
        background-color: #f9fafb !important;
        /* gray-50 */
        border-bottom: 1px solid #e5e7eb !important;
        /* gray-200 */
    }

    /* Título del editor */
    .sql-editor-title {
        font-weight: 600;
        transition: color 0.2s ease;
    }

    /* Modo Oscuro - Título */
    .sql-editor-title {
        color: #ffffff !important;
    }

    /* Modo Claro - Título */
    body.light .sql-editor-title {
        color: #111827 !important;
        /* gray-900 */
    }

    /* Info del cursor */
    .sql-editor-info {
        display: flex;
        gap: 1rem;
        font-size: 0.875rem;
        opacity: 0.8;
        transition: color 0.2s ease;
    }

    /* Modo Oscuro - Info */
    .sql-editor-info {
        color: #d1d5db !important;
        /* gray-300 */
    }

    /* Modo Claro - Info */
    body.light .sql-editor-info {
        color: #6b7280 !important;
        /* gray-500 */
    }

    /* Área principal del editor */
    .sql-editor-main {
        display: flex;
        overflow: hidden;
        border-radius: 0 0 0.5rem 0.5rem;
        height: 22.5rem;
        /* h-90 equivalente */
        transition: background-color 0.2s ease;
    }

    /* Modo Oscuro - Área principal */
    .sql-editor-main {
        background-color: #18181b !important;
        /* zinc-900 */
    }

    /* Modo Claro - Área principal */
    body.light .sql-editor-main {
        background-color: #ffffff !important;
    }

    /* Números de línea */
    .sql-line-numbers {
        width: 3rem;
        padding: 0.25rem;
        overflow-y: scroll;
        font-family: ui-monospace, SFMono-Regular, "SF Mono", Consolas, "Liberation Mono", Menlo, monospace;
        font-size: 0.875rem;
        text-align: right;
        white-space: pre;
        user-select: none;
        line-height: 1.25rem;
        transition: all 0.2s ease;
    }

    /* Modo Oscuro - Números de línea */
    .sql-line-numbers {
        background-color: #27272a !important;
        /* zinc-800 */
        color: #9ca3af !important;
        /* zinc-400 */
    }

    /* Modo Claro - Números de línea */
    body.light .sql-line-numbers {
        background-color: #f3f4f6 !important;
        /* gray-100 */
        color: #6b7280 !important;
        /* gray-500 */
        border-right: 1px solid #e5e7eb !important;
        /* gray-200 */
    }

    /* Ocultar scrollbar de números de línea */
    .sql-line-numbers::-webkit-scrollbar {
        display: none;
    }

    .sql-line-numbers {
        -ms-overflow-style: none;
        scrollbar-width: none;
    }

    /* Textarea principal */
    .sql-textarea {
        flex: 1;
        padding: 0.25rem;
        overflow-y: auto;
        font-family: ui-monospace, SFMono-Regular, "SF Mono", Consolas, "Liberation Mono", Menlo, monospace;
        font-size: 0.875rem;
        resize: none;
        border: none;
        outline: none;
        line-height: 1.25rem;
        transition: all 0.2s ease;
    }

    /* Modo Oscuro - Textarea */
    .sql-textarea {
        background-color: #18181b !important;
        /* zinc-900 */
        color: #ffffff !important;
    }

    .sql-textarea::placeholder {
        color: #6b7280 !important;
        /* gray-500 */
    }

    /* Modo Claro - Textarea */
    body.light .sql-textarea {
        background-color: #ffffff !important;
        color: #1f2937 !important;
        /* gray-800 */
    }

    body.light .sql-textarea::placeholder {
        color: #9ca3af !important;
        /* gray-400 */
    }

    /* Focus states */
    .sql-textarea:focus {
        outline: none;
        box-shadow: none;
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
        .sql-editor-container {
            width: 100%;
        }

        .sql-editor-header {
            padding: 0.5rem;
        }

        .sql-editor-info {
            font-size: 0.75rem;
            gap: 0.5rem;
        }

        .sql-line-numbers {
            width: 2.5rem;
            font-size: 0.75rem;
        }

        .sql-textarea {
            font-size: 0.75rem;
        }
    }

    /* ===== PANEL DE DISEÑO CONCEPTUAL - CSS PERSONALIZADO ===== */

    /* Contenedor principal del panel GoJS */
    .conceptual-design-panel {
        display: flex;
        flex-direction: column;
        width: 100%;
        border-radius: 0.5rem;
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
        transition: all 0.2s ease;
    }

    /* Modo Oscuro - Contenedor */
    .conceptual-design-panel {
        background-color: #18181b !important;
        /* zinc-900 */
        color: #ffffff;
    }

    /* Modo Claro - Contenedor */
    body.light .conceptual-design-panel {
        background-color: #ffffff !important;
        color: #1f2937 !important;
        /* gray-800 */
        border: 1px solid #e5e7eb !important;
        /* gray-200 */
    }

    /* Header del panel */
    .conceptual-design-header {
        padding: 0.5rem 1rem;
        transition: background-color 0.2s ease, color 0.2s ease;
        border-radius: 0.5rem 0.5rem 0 0;
    }

    /* Modo Oscuro - Header */
    .conceptual-design-header {
        background-color: #27272a !important;
        /* zinc-800 */
        color: #ffffff !important;
    }

    /* Modo Claro - Header */
    body.light .conceptual-design-header {
        background-color: #f9fafb !important;
        /* gray-50 */
        color: #111827 !important;
        /* gray-900 */
        border-bottom: 1px solid #e5e7eb !important;
        /* gray-200 */
    }

    /* Título del panel */
    .conceptual-design-title {
        font-weight: 600;
        transition: color 0.2s ease;
    }

    /* Modo Oscuro - Título */
    .conceptual-design-title {
        color: #ffffff !important;
    }

    /* Modo Claro - Título */
    body.light .conceptual-design-title {
        color: #111827 !important;
        /* gray-900 */
    }

    /* Área del diagrama GoJS */
    .conceptual-diagram-area {
        width: 100%;
        overflow: auto;
        height: 22.5rem;
        /* h-90 equivalente */
        border-radius: 0 0 0.5rem 0.5rem;
        transition: background-color 0.2s ease;
    }

    /* Modo Oscuro - Área del diagrama */
    .conceptual-diagram-area {
        background-color: #18181b !important;
        /* zinc-900 */
    }

    /* Modo Claro - Área del diagrama */
    body.light .conceptual-diagram-area {
        background-color: #f8fafc !important;
        /* slate-50 */
        border: 1px solid #e5e7eb;
        /* gray-200 */
        border-top: none;
    }

    /* Scrollbar personalizada para el área del diagrama */
    .conceptual-diagram-area::-webkit-scrollbar {
        width: 8px;
        height: 8px;
    }

    .conceptual-diagram-area::-webkit-scrollbar-track {
        background-color: transparent;
    }

    .conceptual-diagram-area::-webkit-scrollbar-thumb {
        background-color: #6b7280;
        border-radius: 4px;
        transition: background-color 0.2s ease;
    }

    .conceptual-diagram-area::-webkit-scrollbar-thumb:hover {
        background-color: #4b5563;
    }

    /* Modo claro - Scrollbar */
    body.light .conceptual-diagram-area::-webkit-scrollbar-thumb {
        background-color: #d1d5db;
    }

    body.light .conceptual-diagram-area::-webkit-scrollbar-thumb:hover {
        background-color: #9ca3af;
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
        .conceptual-design-panel {
            width: 100%;
        }

        .conceptual-design-header {
            padding: 0.5rem;
        }

        .conceptual-design-title {
            font-size: 0.875rem;
        }

        .conceptual-diagram-area {
            height: 20rem;
            /* Altura reducida en móviles */
        }
    }

    /* Estilos adicionales para mejorar la integración con GoJS */
    .conceptual-diagram-area canvas {
        transition: opacity 0.2s ease;
    }

    /* Asegurar que el fondo del canvas se adapte al tema */
    body.light .conceptual-diagram-area {
        /* GoJS usará el color de fondo del contenedor */
    }
</style>


@section('panza')
    <!-- Barra de herramientas -->
    <div
        class="flex flex-wrap items-center gap-3 p-4 mb-4 transition-colors rounded-lg toolbar-container bg-zinc-800 light:bg-slate-100 light:border light:border-slate-200 light:shadow-sm">
        <button
            class="flex items-center gap-2 px-4 py-2 text-white transition-colors rounded-lg bg-emerald-600 hover:bg-emerald-700 light:bg-emerald-600 light:hover:bg-emerald-700 light:text-white">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
            </svg>
            Agregar Tabla
        </button>

        <!-- Botón Invitar (solo visible para dueño del proyecto existente) -->
        <button id="btn-invitar"
            class="flex items-center gap-2 px-4 py-2 text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700 light:bg-blue-600 light:hover:bg-blue-700 light:text-white"
            style="{{ isset($proyecto) ? (auth()->id() == $proyecto->users_id ? '' : 'pointer-events: none; opacity: 0.5;') : '' }}">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
            </svg>
            Invitar
        </button>

        <button
            class="flex items-center gap-2 px-4 py-2 text-white transition-colors bg-purple-600 rounded-lg hover:bg-purple-700 light:bg-purple-600 light:hover:bg-purple-700 light:text-white">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1">
                </path>
            </svg>
            Agregar Relación
        </button>
        {{-- <button id="btn-ia-consultorio"
            class="flex items-center gap-2 px-4 py-2 text-white transition-colors rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 light:from-purple-500 light:to-pink-500 light:hover:from-purple-600 light:hover:to-pink-600 light:text-white">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z">
                </path>
            </svg>
            IA Consultorio
        </button> --}}


        <button id="btn-ia-consultorio"
            class="flex items-center gap-2 px-4 py-2 text-white transition-colors rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 light:from-purple-500 light:to-pink-500 light:hover:from-purple-600 light:hover:to-pink-600 light:text-white"
            style="{{ isset($proyecto) ? (auth()->id() == $proyecto->users_id ? '' : 'pointer-events: none; opacity: 0.5;') : '' }}">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z">
                </path>
            </svg>
            Consultar IA
        </button>

        <!-- Botón Exportar -->
        <button id="btn-exportar"
            class="flex items-center gap-2 px-4 py-2 text-white transition-colors bg-teal-600 rounded-lg hover:bg-teal-700 light:bg-teal-600 light:hover:bg-teal-700 light:text-white">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z">
                </path>
            </svg>
            Exportar
        </button>

        <!-- Botón Guardar (solo visible al crear proyecto nuevo) -->
        <button id="btn-guardar"
            class="flex items-center gap-2 px-4 py-2 text-white transition-colors rounded-lg bg-amber-600 hover:bg-amber-700 light:bg-amber-600 light:hover:bg-amber-700 light:text-white"
            style="{{ isset($proyecto) ? 'display: none;' : '' }}">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3-3m0 0l-3 3m3-3v12"></path>
            </svg>
            <span id="btn-guardar-texto">Guardar Proyecto</span>
        </button>

        <!-- Indicador de estado de autoguardado -->
        <div id="estado-guardado"
            class="flex items-center gap-2 px-3 py-2 text-sm text-gray-300 transition-colors rounded bg-zinc-700 light:bg-slate-200 light:text-slate-700 light:border light:border-slate-300">
            <div id="indicador-estado" class="w-2 h-2 bg-gray-400 rounded-full light:bg-slate-500"></div>
            <span id="texto-estado"
                class="text-gray-300 light:text-slate-700">{{ isset($proyecto) ? 'Autoguardado activo' : 'Sin cambios' }}</span>
        </div>

        <!-- Nombre del proyecto editable (visible cuando hay proyecto) -->
        <div id="nombre-proyecto-display"
            class="flex items-center gap-2 px-3 py-2 text-sm text-white transition-colors rounded cursor-pointer bg-zinc-700 hover:bg-zinc-600 light:bg-slate-200 light:hover:bg-slate-300 light:text-slate-800 light:border light:border-slate-300"
            style="{{ isset($proyecto) ? '' : 'display: none;' }}" onclick="editarNombreProyecto()"
            title="Haz clic para editar el nombre">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z">
                </path>
            </svg>
            <span id="nombre-proyecto-texto" class="text-white light:text-slate-800">{{ $proyecto->nombre ?? '' }}</span>
            <svg class="w-3 h-3 ml-1 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z">
                </path>
            </svg>
        </div>
    </div>

    @if (isset($proyecto) && $colaboradores->count() > 0)
        <!-- Panel de Colaboradores -->
        <div class="mb-4">
            <div
                class="p-4 transition-colors rounded-lg collaborators-panel bg-zinc-800 light:bg-slate-100 light:border light:border-slate-200 light:shadow-sm">
                <div class="flex items-center justify-between mb-3">
                    <h3 class="flex items-center gap-2 font-semibold text-white transition-colors light:text-slate-800">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z">
                            </path>
                        </svg>
                        <span>Colaboradores</span>
                        <span class="collaborators-count">{{ $colaboradores->count() }}</span>
                    </h3>
                    <button onclick="toggleColaboradores()" class="collaborators-toggle"
                        title="Expandir/Contraer colaboradores">
                        <svg id="colaboradores-toggle-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7">
                            </path>
                        </svg>
                    </button>
                </div>

                <div id="colaboradores-list" class="space-y-3">
                    @foreach ($colaboradores as $colaborador)
                        <div
                            class="collaborator-card flex items-center justify-between p-4 rounded-xl transition-colors duration-200
                            bg-zinc-700
                            light:bg-white light:border light:border-slate-200 light:shadow-sm
                            {{ $colaborador->id === auth()->id() ? 'ring-2 ring-blue-500 light:ring-blue-400 shadow-blue-500/20' : '' }}">

                            <div class="flex items-center gap-4">
                                <!-- Avatar mejorado -->
                                <div class="relative">
                                    <div class="avatar w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold
                                        shadow-lg border-2
                                        {{ $colaborador->is_owner ? 'bg-gradient-to-br from-yellow-500 via-green-500 to-red-500 border-yellow-400/30' : 'bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-500 border-blue-400/30' }}"
                                        style="text-shadow: 1px 1px 2px rgba(0,0,0,0.5);">
                                        {{ substr($colaborador->name, 0, 1) }}
                                    </div>

                                    <!-- Indicador de estado mejorado -->
                                    <div class="absolute -bottom-0.5 -right-0.5 z-10">
                                        @if ($colaborador->id === auth()->id())
                                            <div class="w-4 h-4 bg-green-400 border-2 border-white rounded-full shadow-md status-indicator animate-pulse"
                                                title="Tú (conectado)">
                                                <div
                                                    class="absolute inset-0 bg-green-400 rounded-full opacity-75 animate-ping">
                                                </div>
                                            </div>
                                        @elseif($colaborador->is_active ?? false)
                                            <div class="w-4 h-4 bg-green-400 border-2 border-white rounded-full shadow-md status-indicator animate-pulse"
                                                title="Conectado">
                                                <div
                                                    class="absolute inset-0 bg-green-400 rounded-full opacity-75 animate-ping">
                                                </div>
                                            </div>
                                        @else
                                            <div class="w-4 h-4 bg-red-400 border-2 border-white rounded-full shadow-md status-indicator"
                                                title="Desconectado"></div>
                                        @endif
                                    </div>
                                </div>

                                <!-- Información del colaborador -->
                                <div class="flex-1">
                                    <div class="flex items-center gap-2 mb-1">
                                        <span
                                            class="font-semibold text-zinc-400 light:text-slate-600">{{ $colaborador->name }}</span>

                                        @if ($colaborador->id === auth()->id())
                                            <span
                                                class="user-badge px-2 py-0.5 text-xs font-medium rounded-full transition-colors
                                                text-white bg-blue-600 light:bg-blue-500">Tú</span>
                                        @endif

                                        @if ($colaborador->is_owner)
                                            <span
                                                class="owner-badge px-2 py-0.5 text-xs font-medium rounded-full transition-colors
                                                text-white bg-gradient-to-r from-yellow-600 to-orange-600 shadow-md
                                                light:from-yellow-500 light:to-orange-500">
                                                <svg class="inline w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                                    <path
                                                        d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                                </svg>
                                                Propietario
                                            </span>
                                        @endif
                                    </div>

                                    <div class="mb-1 text-sm transition-colors text-zinc-400 light:text-slate-600">
                                        {{ $colaborador->is_owner ? 'Creador del proyecto' : 'Colaborador' }}
                                        <span class="font-medium">{{ $colaborador->joined_at->diffForHumans() }}</span>
                                    </div>

                                    @if ($colaborador->id !== auth()->id())
                                        <div
                                            class="activity-status text-xs font-medium transition-colors
                                            {{ $colaborador->is_active ?? false ? 'text-green-500 light:text-green-700' : 'text-red-500 light:text-red-700' }}">
                                            @if ($colaborador->is_active ?? false)
                                                En línea
                                            @else
                                                {{ $colaborador->last_activity ?? 'Sin actividad reciente' }}
                                            @endif
                                        </div>
                                    @endif
                                </div>
                            </div>

                            <!-- Indicador de estado lateral -->
                            <div class="flex items-center">
                                @if ($colaborador->id === auth()->id())
                                    <div class="w-3 h-3 bg-green-500 rounded-full" title="Tu sesión activa"></div>
                                @else
                                    <div class="w-3 h-3 rounded-full
                                        {{ $colaborador->is_active ?? false ? 'bg-green-500' : 'bg-gray-400' }}"
                                        title="{{ $colaborador->is_active ?? false ? 'En línea' : 'Desconectado' }}">
                                    </div>
                                @endif
                            </div>
                        </div>
                    @endforeach
                </div>
            </div>
        </div>
    @endif

    <div class="flex flex-col p-4 space-y-4 md:flex-row md:space-y-0 md:space-x-4">
        <!-- Editor SQL -->
        <div class="sql-editor-container md:w-1/2">
            <div class="sql-editor-header">
                <h3 class="sql-editor-title">Editor SQL</h3>
                <div class="sql-editor-info">
                    <span id="cursor-pos">Línea 1, Col 1</span>
                    <span id="char-count">0 caracteres</span>
                </div>
            </div>

            <div class="sql-editor-main">
                <!-- Números de línea -->
                <div id="line-nums" class="sql-line-numbers">
                </div>

                <!-- Área de texto -->
                <textarea id="sql-editor" class="sql-textarea" placeholder="-- Escribe tu Codigo SQL aquí..."></textarea>
            </div>
        </div>

        <!-- Panel Diseño Conceptual (GoJS) -->
        <div class="conceptual-design-panel md:w-1/2">
            <div class="conceptual-design-header">
                <h3 class="conceptual-design-title">Panel de Diseño Conceptual</h3>
            </div>
            <div id="myDiagramDiv" class="conceptual-diagram-area"></div>
        </div>

    </div>
    <meta name="user-name" content="{{ Auth::user()->name }}">
    <script>
        window.usuario = {
            name: '{{ Auth::user()->name }}',
            email: '{{ Auth::user()->email }}'
        };
    </script>
    <!-- Incluir GoJS -->
    <script src="https://unpkg.com/gojs/release/go.js"></script>

    <!-- JSZip para generación de archivos ZIP -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"></script>

    {{-- Script De Codigo SQL A Diseno Conceptual --}}
    <script src="{{ asset('js/script_sql_diseño_conceptual.js') }}"></script>

    {{-- Script De Editor SQL --}}
    <script src="{{ asset('js/editorSQL.js') }}"></script>

    {{-- Script para Modal de Agregar Tabla --}}

    <script src="{{ asset('js/modal_agregar_tabla.js') }}"></script>


    {{-- Script para Modal de Agregar Relación --}}
    <script src="{{ asset('js/modal_relaciones.js') }}"></script>

    {{-- Script para Modal de IA Consultorio --}}
    <script src="{{ asset('js/modal_ia_consultorio.js') }}"></script>

    {{-- Script para Parsear SQL y Guardar Proyecto --}}
    <script src="{{ asset('js/parsearSQL_guardar_proyecto.js') }}"></script>

    {{-- Script para Modal de Guardar Proyecto --}}
    <script src="{{ asset('js/modal_guardar_proyecto.js') }}"></script>

    {{-- Script para Sincronización Automática con Base de Datos --}}
    <script src="{{ asset('js/sincronizacionBD.js') }}"></script>

    {{-- Script para Modal de Invitaciones --}}
    <script src="{{ asset('js/modal_invitaciones.js') }}"></script>

    <!-- Script para seccion_colaboradores_create -->
    <script src="{{ asset('js/seccion_colaboradores_create.js') }}"></script>

    {{-- Script para sistema de colaboración en tiempo real --}}
    <script src="{{ asset('js/script_sistema_colaboracion_tiempoReal.js') }}"></script>

    {{-- Script para Modal de Exportación --}}
    <script src="{{ asset('js/modal_exportacion.js') }}"></script>

    {{-- Scripts para Exportación --}}
    <script src="{{ asset('js/export/png.js') }}"></script>
    <script src="{{ asset('js/export/sql.js') }}"></script>
    <script src="{{ asset('js/export/spring_boot.js') }}"></script>
    <script src="{{ asset('js/export/export_manager.js') }}"></script>
@endsection
