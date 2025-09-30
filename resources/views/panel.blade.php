<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Diagramador de Clases</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        (function() {
            function configureTailwind() {
                if (typeof tailwind !== 'undefined') {
                    tailwind.config = {
                        darkMode: 'class',
                        theme: {
                            extend: {
                                colors: {
                                    primary: '#6366f1',
                                },
                            }
                        }
                    }
                } else {
                    setTimeout(configureTailwind, 100);
                }
            }
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', configureTailwind);
            } else {
                configureTailwind();
            }
        })();
    </script>
    <style>
        /* Cards y miniaturas modo claro */
        body.light .card-diagrama {
            background: #fff !important;
            border-color: #e5e7eb !important;
        }
        /* Removido el estilo conflictivo de card-diagrama-titulo */
        body.light .card-diagrama-fecha {
            color: #1f2937 !important;
        }
        body.light .card-diagrama-thumb {
            background: #f3f4f6 !important;
        }
        /* Selección personalizada para modo claro */
        body.light ::selection {
            background: #dbeafe; /* azul muy suave */
            color: #232946; /* texto oscuro */
        }
        body.light .content-box ::selection {
            background: #ffffff;
            color: #232946;
        }
        body.light .sidebar ::selection {
            background: #e0e7ef;
            color: #232946;
        }
        :root {
            --sidebar-width: 250px;
            --transition: 0.2s ease;
            --transition-fast: 0.15s ease;
            --color-light-bg: #ffffff;
            --color-light-bg-alt: #fafafa;
            --color-light-text: #1f2937;
            --color-light-border: #e5e7eb;
            --color-light-hover: #f0f4ff;
            --color-dark-bg: #0f0f0f;
            --color-dark-bg-alt: #1a1a1a;
            --color-dark-text: #e5e5e5;
            --color-accent: #6366f1;
            --color-accent-bg: #e0e7ff;
            --color-accent-glow: rgba(99, 102, 241, 0.2);
        }

        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
            font-family: 'Segoe UI', system-ui, sans-serif;
        }

        body {
            min-height: 100vh;
            transition: background var(--transition), color var(--transition);
            display: flex;
        }

        body.light {
            background: linear-gradient(135deg, var(--color-light-bg), var(--color-light-bg-alt) 80%);
            color: var(--color-light-text);
        }

        body.dark {
            background: linear-gradient(135deg, var(--color-dark-bg), var(--color-dark-bg-alt) 80%);
            color: var(--color-dark-text);
        }

        .sidebar {
            width: var(--sidebar-width);
            background: var(--color-dark-bg);
            color: var(--color-dark-text);
            display: flex;
            flex-direction: column;
            padding: 2rem 1.5rem 1.5rem 1.5rem;
            transition: transform var(--transition), background var(--transition), color var(--transition);
            box-shadow: 2px 0 16px 0 rgba(0, 0, 0, 0.08);
            position: relative;
            z-index: 1000;
            min-height: 100vh;
        }

        body.light .sidebar {
            background: var(--color-light-bg);
            color: var(--color-light-text);
            border-right: 1px solid var(--color-light-border);
            box-shadow: 2px 0 16px rgba(99, 102, 241, 0.08);
        }

        .logo {
            font-weight: bold;
            font-size: 1.3rem;
            margin-bottom: 2.5rem;
            display: flex;
            align-items: center;
            gap: 12px;
            letter-spacing: 1px;
            transition: transform var(--transition-fast);
            cursor: default;
            user-select: none;
        }

        .logo:hover {
            transform: translateY(-1px);
        }

        .logo svg {
            transition: transform var(--transition-fast);
        }

        .nav {
            display: flex;
            flex-direction: column;
            gap: 0.5rem;
        }

        .nav a {
            display: flex;
            align-items: center;
            gap: 12px;
            text-decoration: none;
            color: inherit;
            padding: 0.85rem 1rem;
            border-radius: 10px;
            font-size: 1.05rem;
            font-weight: 500;
            transition: all var(--transition-fast);
            position: relative;
            border-left: 3px solid transparent;
        }

        .nav-text {
            display: flex;
            flex-direction: column;
            gap: 2px;
            line-height: 1.2;
        }

        .nav-text span {
            font-weight: 500;
            font-size: 0.95rem;
        }

        .nav-subtitle {
            opacity: 0.7;
            font-size: 0.75rem;
            font-weight: 400;
            margin-top: 1px;
        }

        .nav a.active {
            background: var(--color-accent-bg);
            color: var(--color-accent);
            box-shadow: 0 2px 8px rgba(99, 102, 241, 0.1);
            border-left-color: var(--color-accent);
            font-weight: 600;
        }

        .nav a.active .nav-text span {
            font-weight: 600;
        }

        .nav a.active .nav-subtitle {
            opacity: 0.9;
            color: var(--color-accent);
        }

        .nav a:hover:not(.active) {
            background: rgba(99, 102, 241, 0.05);
            color: var(--color-accent);
            transform: translateX(2px);
        }

        body.light .nav a {
            color: var(--color-light-text);
        }

        body.light .nav a.active {
            background: rgba(99, 102, 241, 0.08);
            color: var(--color-accent);
            box-shadow: 0 2px 8px 0 rgba(99, 102, 241, 0.12);
            border-left-color: var(--color-accent);
        }

        body.light .nav a.active .nav-subtitle {
            color: var(--color-accent);
            opacity: 0.9;
        }

        body.light .nav a:hover:not(.active) {
            background: rgba(99, 102, 241, 0.05);
            color: var(--color-accent);
        }

        body.dark .nav a {
            color: var(--color-dark-text);
        }

        body.dark .nav a.active {
            background: rgba(99, 102, 241, 0.15);
            color: #fff;
            border-left-color: #fff;
        }

        body.dark .nav a.active .nav-subtitle {
            color: #fff;
            opacity: 0.8;
        }

        body.dark .nav a:hover:not(.active) {
            background: rgba(99, 102, 241, 0.08);
            color: #fff;
        }        .nav-separator {
            margin: 1.5rem 0 1rem 0;
            border-bottom: 1px solid var(--color-light-border);
        }

        body.dark .nav-separator {
            border-bottom: 1px solid #23232a;
        }

        .content {
            flex: 1;
            padding: 2.5rem 2rem;
            min-width: 0;
        }

        .content-box {
            border-radius: 14px;
            min-height: 400px;
            border: 1px solid rgba(99, 102, 241, 0.08);
            background: rgba(99, 102, 241, 0.03);
            backdrop-filter: blur(8px);
            box-shadow: 0 2px 16px 0 rgba(99, 102, 241, 0.04);
            transition: background var(--transition), border var(--transition);
            padding: 2rem;
        }

        body.light .content-box {
            background: var(--color-light-bg-alt);
            border: 1px solid var(--color-light-border);
            box-shadow: 0 2px 16px 0 rgba(99, 102, 241, 0.03);
        }

        /* Asegurar visibilidad de botones y elementos en modo claro */
        body.light button {
            opacity: 1 !important;
            visibility: visible !important;
        }

        body.light .text-white {
            color: white !important;
        }

        /* Estilos específicos para modo claro */
        body.light * {
            visibility: visible !important;
        }

        body.light .bg-gradient-to-r {
            opacity: 1 !important;
        }

        /* Asegurar que todos los elementos svg sean visibles */
        body.light svg {
            opacity: 1 !important;
        }

        /* Forzar visibilidad de elementos con gradientes */
        body.light [class*="bg-gradient"] {
            opacity: 1 !important;
            visibility: visible !important;
        }

        .header {
            display: none;
            justify-content: space-between;
            align-items: center;
            padding: 1rem 1.5rem;
            background: var(--color-dark-bg);
            color: var(--color-dark-text);
            box-shadow: 0 2px 8px 0 rgba(0, 0, 0, 0.04);
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            z-index: 1100;
        }

        body.light .header {
            background: var(--color-light-bg);
            color: var(--color-light-text);
            border-bottom: 1px solid var(--color-light-border);
        }

        .menu-btn {
            background: none;
            border: none;
            color: inherit;
            font-size: 1.7rem;
            cursor: pointer;
        }

        .theme-selector {
            display: flex;
            gap: 0.5rem;
            margin: 1rem 0 0.5rem 0;
            justify-content: center;
        }

        .theme-btn {
            padding: 0.5rem 1rem;
            border-radius: 8px;
            border: 1px solid var(--color-light-border);
            background: var(--color-light-bg-alt);
            cursor: pointer;
            font-size: 1rem;
            transition: all var(--transition-fast);
        }

        .theme-btn.selected,
        .theme-btn:hover {
            background: var(--color-accent-bg);
            color: var(--color-accent);
            border-color: var(--color-accent);
            transform: translateY(-1px);
        }

        body.dark .theme-btn {
            background: #23232a;
            border-color: #333;
            color: #e5e5e5;
        }

        body.dark .theme-btn.selected,
        body.dark .theme-btn:hover {
            background: #6366f1;
            color: #fff;
            border-color: #6366f1;
        }

        /* Responsividad */
        @media (max-width: 768px) {
            body {
                flex-direction: column;
            }

            .sidebar {
                position: fixed;
                top: 0;
                left: 0;
                height: 100vh;
                transform: translateX(-100%);
                z-index: 1100;
                box-shadow: 4px 0 32px rgba(0, 0, 0, 0.2);
                width: 280px;
                max-width: 85vw;
                padding: 1rem 1rem 1rem 1rem;
                animation: none;
                overflow-y: auto;
            }

            .sidebar.show {
                transform: translateX(0);
                animation: slideInLeft 0.3s ease-out;
            }

            .header {
                display: flex;
                height: 60px;
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                z-index: 1000;
                padding: 1rem 1.5rem;
                background: var(--color-dark-bg);
                border-bottom: 1px solid rgba(255, 255, 255, 0.1);
            }

            body.light .header {
                background: var(--color-light-bg);
                border-bottom: 1px solid var(--color-light-border);
            }

            .content {
                padding: 0.5rem;
                margin-top: 60px;
                height: calc(100vh - 60px);
                display: flex;
                flex-direction: column;
                overflow: hidden;
            }

            .breadcrumb-container {
                margin-bottom: 0.5rem;
                padding: 0 0.5rem;
                flex-shrink: 0;
            }

            .breadcrumb {
                font-size: 0.75rem;
                padding: 0.4rem 0.6rem;
                margin: 0;
            }

            .content-box {
                padding: 0.75rem;
                flex: 1;
                margin: 0 0.5rem 0.5rem 0.5rem;
                overflow: hidden;
            }

            /* Mejorar legibilidad del menu button */
            .menu-btn {
                font-size: 1.5rem;
                padding: 0.25rem;
                border-radius: 4px;
                transition: background var(--transition-fast);
            }

            .menu-btn:hover {
                background: rgba(255, 255, 255, 0.1);
            }

            body.light .menu-btn:hover {
                background: rgba(0, 0, 0, 0.05);
            }

            /* Overlay para cerrar sidebar */
            .sidebar.show::before {
                content: '';
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.5);
                z-index: -1;
                animation: fadeIn 0.3s ease-out;
            }
        }

        @media (min-width: 769px) {
            .header {
                display: none !important;
            }

            .sidebar {
                transform: none !important;
                position: relative;
            }
        }

        .scroll-container {
            max-height: calc(100vh - 100px);
            /* ajusta si necesitas más espacio visible */
            overflow-y: auto;
            padding-right: 1rem;
            scroll-behavior: smooth;
        }

        @media (max-width: 768px) {
            .scroll-container {
                height: 100%;
                overflow-y: auto;
                padding-right: 0.25rem;
                flex: 1;
            }
        }

        /* Barras de scroll optimizadas */
        .scroll-container::-webkit-scrollbar {
            width: 8px;
        }

        .scroll-container::-webkit-scrollbar-track {
            background: transparent;
        }

        .scroll-container::-webkit-scrollbar-thumb {
            background: rgba(99, 102, 241, 0.4);
            border-radius: 4px;
            transition: background var(--transition-fast);
        }

        .scroll-container::-webkit-scrollbar-thumb:hover {
            background: rgba(99, 102, 241, 0.6);
        }

        /* Animaciones y efectos de entrada */
        @keyframes slideInLeft {
            from {
                transform: translateX(-100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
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

        @keyframes fadeInUp {
            from {
                transform: translateY(20px);
                opacity: 0;
            }
            to {
                transform: translateY(0);
                opacity: 1;
            }
        }

        @keyframes glow {
            0%, 100% {
                box-shadow: 0 0 5px var(--color-accent-glow);
            }
            50% {
                box-shadow: 0 0 20px var(--color-accent-glow), 0 0 30px var(--color-accent-glow);
            }
        }

        /* Aplicar animaciones de entrada */
        .sidebar {
            animation: slideInLeft 0.6s ease-out;
        }

        .content {
            animation: slideInRight 0.6s ease-out 0.1s both;
        }

        .nav a {
            animation: fadeInUp 0.4s ease-out var(--delay, 0s) both;
        }

        .nav a:nth-child(1) { --delay: 0.1s; }
        .nav a:nth-child(2) { --delay: 0.2s; }
        .nav a:nth-child(3) { --delay: 0.3s; }
        .nav a:nth-child(4) { --delay: 0.4s; }

        /* Efecto de enfoque mejorado */
        .theme-btn:focus,
        .nav a:focus {
            outline: none;
            box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.3);
            animation: glow 2s infinite;
        }

        /* Efectos de micro-interacciones */
        .sidebar, .content-box {
            will-change: transform;
        }

        .nav a, .theme-btn {
            will-change: transform, box-shadow;
        }

        .sidebar {
            width: var(--sidebar-width);
            background: var(--color-dark-bg);
            color: var(--color-dark-text);
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            padding: 2rem 1.5rem 1.5rem 1.5rem;
            transition: transform var(--transition-fast);
            box-shadow: 2px 0 16px rgba(0, 0, 0, 0.1);
            position: relative;
            z-index: 1000;
            min-height: 100vh;
        }

        .content {
            flex: 1;
            padding: 2.5rem 2rem;
            min-width: 0;
            height: 100vh;
            max-height: 100vh;
            display: flex;
            flex-direction: column;
            overflow: hidden;
        }

        .breadcrumb-container {
            margin-bottom: 1rem;
            padding: 0 0.5rem;
            flex-shrink: 0;
        }

        .breadcrumb {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 0.9rem;
            font-weight: 500;
            padding: 0.75rem 1rem;
            border-radius: 10px;
            border-left: 3px solid var(--color-accent);
            transition: background var(--transition-fast);
        }

        body.light .breadcrumb {
            background: rgba(99, 102, 241, 0.06);
            color: var(--color-accent);
            border-left-color: var(--color-accent);
        }

        body.dark .breadcrumb {
            background: rgba(99, 102, 241, 0.1);
            color: #fff;
            border-left-color: #fff;
        }

        .breadcrumb svg {
            flex-shrink: 0;
            opacity: 0.8;
        }

        .content-box {
            border-radius: 14px;
            border: 1px solid rgba(99, 102, 241, 0.08);
            background: rgba(255, 255, 255, 0.02);
            box-shadow: 0 4px 16px rgba(99, 102, 241, 0.04);
            transition: border var(--transition-fast);
            padding: 2rem;
            flex: 1;
            display: flex;
            flex-direction: column;
            overflow: hidden;
            min-height: 0;
        }

        body.light .content-box {
            background: var(--color-light-bg-alt);
            border: 1px solid var(--color-light-border);
            box-shadow: 0 4px 16px rgba(99, 102, 241, 0.03);
        }

        /* Forzar propagación del tema al contenido del yield */
        body.light .scroll-inner,
        body.light .scroll-inner * {
            color: var(--color-light-text);
        }

        body.dark .scroll-inner,
        body.dark .scroll-inner * {
            color: var(--color-dark-text);
        }

        /* Asegurar que los elementos del contenido respondan al tema */
        body.light .scroll-inner .card,
        body.light .scroll-inner .card-diagrama,
        body.light .scroll-inner [class*="card"] {
            background: var(--color-light-bg) !important;
            color: var(--color-light-text) !important;
            border-color: var(--color-light-border) !important;
        }

        body.dark .scroll-inner .card,
        body.dark .scroll-inner .card-diagrama,
        body.dark .scroll-inner [class*="card"] {
            background: var(--color-dark-bg-alt) !important;
            color: var(--color-dark-text) !important;
            border-color: rgba(255, 255, 255, 0.1) !important;
        }

        /* Forzar estilos de texto para el contenido */
        body.light .scroll-inner h1,
        body.light .scroll-inner h2,
        body.light .scroll-inner h3,
        body.light .scroll-inner h4,
        body.light .scroll-inner h5,
        body.light .scroll-inner h6 {
            color: var(--color-light-text) !important;
        }

        body.dark .scroll-inner h1,
        body.dark .scroll-inner h2,
        body.dark .scroll-inner h3,
        body.dark .scroll-inner h4,
        body.dark .scroll-inner h5,
        body.dark .scroll-inner h6 {
            color: var(--color-dark-text) !important;
        }

        /* Asegurar que los botones mantengan sus colores */
        body.light .scroll-inner .btn,
        body.light .scroll-inner button,
        body.light .scroll-inner [class*="btn"],
        body.light .scroll-inner [class*="button"] {
            opacity: 1 !important;
            visibility: visible !important;
        }

        body.dark .scroll-inner .btn,
        body.dark .scroll-inner button,
        body.dark .scroll-inner [class*="btn"],
        body.dark .scroll-inner [class*="button"] {
            opacity: 1 !important;
            visibility: visible !important;
        }

        /* Forzar estilos específicos para botones con text-white */
        body.light .scroll-inner .text-white,
        body.light .scroll-inner button.text-white,
        body.light .scroll-inner [class*="text-white"] {
            color: white !important;
        }

        body.dark .scroll-inner .text-white,
        body.dark .scroll-inner button.text-white,
        body.dark .scroll-inner [class*="text-white"] {
            color: white !important;
        }

        /* Preservar gradientes de fondo en botones */
        body.light .scroll-inner .bg-gradient-to-r,
        body.light .scroll-inner [class*="bg-gradient"],
        body.light .scroll-inner button[class*="bg-gradient"] {
            opacity: 1 !important;
            visibility: visible !important;
        }

        body.dark .scroll-inner .bg-gradient-to-r,
        body.dark .scroll-inner [class*="bg-gradient"],
        body.dark .scroll-inner button[class*="bg-gradient"] {
            opacity: 1 !important;
            visibility: visible !important;
        }

        /* Específicamente para botones azules con gradiente */
        body.light .scroll-inner button.from-blue-600,
        body.light .scroll-inner button[class*="from-blue-"],
        body.light .scroll-inner .from-blue-600,
        body.light .scroll-inner [class*="from-blue-"] {
            color: white !important;
            opacity: 1 !important;
        }

        body.dark .scroll-inner button.from-blue-600,
        body.dark .scroll-inner button[class*="from-blue-"],
        body.dark .scroll-inner .from-blue-600,
        body.dark .scroll-inner [class*="from-blue-"] {
            color: white !important;
            opacity: 1 !important;
        }

        /* Preservar SVG icons en botones */
        body.light .scroll-inner button svg,
        body.light .scroll-inner .text-white svg,
        body.light .scroll-inner [class*="bg-gradient"] svg {
            color: currentColor !important;
            stroke: currentColor !important;
            opacity: 1 !important;
        }

        body.dark .scroll-inner button svg,
        body.dark .scroll-inner .text-white svg,
        body.dark .scroll-inner [class*="bg-gradient"] svg {
            color: currentColor !important;
            stroke: currentColor !important;
            opacity: 1 !important;
        }

        /* Sincronización de text-black y text-white con temas */
        /* Modo claro: text-black mantiene negro, text-white mantiene blanco */
        body.light .scroll-inner .text-black,
        body.light .scroll-inner [class*="text-black"] {
            color: #000000 !important;
        }

        body.light .scroll-inner .text-white,
        body.light .scroll-inner [class*="text-white"] {
            color: #ffffff !important;
        }

        /* Modo oscuro: text-black se vuelve blanco, text-white mantiene blanco */
        body.dark .scroll-inner .text-black,
        body.dark .scroll-inner [class*="text-black"] {
            color: #ffffff !important;
        }

        body.dark .scroll-inner .text-white,
        body.dark .scroll-inner [class*="text-white"] {
            color: #ffffff !important;
        }

        /* Casos especiales: text-black en elementos específicos */
        body.light .scroll-inner h1.text-black,
        body.light .scroll-inner h2.text-black,
        body.light .scroll-inner h3.text-black,
        body.light .scroll-inner h4.text-black,
        body.light .scroll-inner p.text-black,
        body.light .scroll-inner span.text-black,
        body.light .scroll-inner div.text-black {
            color: #000000 !important;
        }

        body.dark .scroll-inner h1.text-black,
        body.dark .scroll-inner h2.text-black,
        body.dark .scroll-inner h3.text-black,
        body.dark .scroll-inner h4.text-black,
        body.dark .scroll-inner p.text-black,
        body.dark .scroll-inner span.text-black,
        body.dark .scroll-inner div.text-black {
            color: #ffffff !important;
        }

        /* SVG icons con text-black y text-white */
        body.light .scroll-inner .text-black svg,
        body.light .scroll-inner [class*="text-black"] svg {
            color: #000000 !important;
            stroke: #000000 !important;
        }

        body.dark .scroll-inner .text-black svg,
        body.dark .scroll-inner [class*="text-black"] svg {
            color: #ffffff !important;
            stroke: #ffffff !important;
        }

        body.light .scroll-inner .text-white svg,
        body.light .scroll-inner [class*="text-white"] svg {
            color: #ffffff !important;
            stroke: #ffffff !important;
        }

        body.dark .scroll-inner .text-white svg,
        body.dark .scroll-inner [class*="text-white"] svg {
            color: #ffffff !important;
            stroke: #ffffff !important;
        }

        /* ================================
           SISTEMA DE BOTONES PERSONALIZADOS
           ================================ */

        /* Botón base - siempre funcional */
        .btn-base {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 0.5rem;
            padding: 0.75rem 1.5rem;
            border-radius: 0.5rem;
            font-weight: 500;
            font-size: 0.875rem;
            line-height: 1.25rem;
            border: 1px solid transparent;
            cursor: pointer;
            transition: all 0.2s ease;
            text-decoration: none;
            user-select: none;
        }

        .btn-base:focus {
            outline: none;
            box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.3);
        }

        /* Botón Primario Azul - siempre visible */
        .btn-primary {
            background: linear-gradient(135deg, #3b82f6, #6366f1);
            color: #ffffff !important;
            box-shadow: 0 4px 14px 0 rgba(59, 130, 246, 0.3);
        }

        .btn-primary:hover {
            background: linear-gradient(135deg, #2563eb, #5b21b6);
            transform: translateY(-1px);
            box-shadow: 0 6px 20px 0 rgba(59, 130, 246, 0.4);
        }

        .btn-primary svg {
            color: #ffffff !important;
            stroke: #ffffff !important;
        }

        /* Botón Secundario - se adapta al tema */
        .btn-secondary {
            border: 1px solid;
            background: transparent;
            transition: all 0.2s ease;
        }

        body.light .btn-secondary {
            border-color: #d1d5db;
            color: #374151 !important;
            background: #ffffff;
        }

        body.light .btn-secondary:hover {
            border-color: #6366f1;
            color: #6366f1 !important;
            background: #f8fafc;
        }

        body.dark .btn-secondary {
            border-color: #4b5563;
            color: #e5e7eb !important;
            background: #1f2937;
        }

        body.dark .btn-secondary:hover {
            border-color: #6366f1;
            color: #ffffff !important;
            background: #374151;
        }

        body.light .btn-secondary svg {
            color: #374151 !important;
            stroke: #374151 !important;
        }

        body.dark .btn-secondary svg {
            color: #e5e7eb !important;
            stroke: #e5e7eb !important;
        }

        /* Botón Verde - Éxito */
        .btn-success {
            background: linear-gradient(135deg, #10b981, #059669);
            color: #ffffff !important;
            box-shadow: 0 4px 14px 0 rgba(16, 185, 129, 0.3);
        }

        .btn-success:hover {
            background: linear-gradient(135deg, #059669, #047857);
            transform: translateY(-1px);
            box-shadow: 0 6px 20px 0 rgba(16, 185, 129, 0.4);
        }

        .btn-success svg {
            color: #ffffff !important;
            stroke: #ffffff !important;
        }

        /* Botón Rojo - Peligro */
        .btn-danger {
            background: linear-gradient(135deg, #ef4444, #dc2626);
            color: #ffffff !important;
            box-shadow: 0 4px 14px 0 rgba(239, 68, 68, 0.3);
        }

        .btn-danger:hover {
            background: linear-gradient(135deg, #dc2626, #b91c1c);
            transform: translateY(-1px);
            box-shadow: 0 6px 20px 0 rgba(239, 68, 68, 0.4);
        }

        .btn-danger svg {
            color: #ffffff !important;
            stroke: #ffffff !important;
        }

        /* Botón Amarillo - Advertencia */
        .btn-warning {
            background: linear-gradient(135deg, #f59e0b, #d97706);
            color: #ffffff !important;
            box-shadow: 0 4px 14px 0 rgba(245, 158, 11, 0.3);
        }

        .btn-warning:hover {
            background: linear-gradient(135deg, #d97706, #b45309);
            transform: translateY(-1px);
            box-shadow: 0 6px 20px 0 rgba(245, 158, 11, 0.4);
        }

        .btn-warning svg {
            color: #ffffff !important;
            stroke: #ffffff !important;
        }

        /* Variantes de tamaño */
        .btn-sm {
            padding: 0.5rem 1rem;
            font-size: 0.75rem;
            border-radius: 0.375rem;
        }

        .btn-lg {
            padding: 1rem 2rem;
            font-size: 1rem;
            border-radius: 0.75rem;
        }

        .btn-xl {
            padding: 1.25rem 2.5rem;
            font-size: 1.125rem;
            border-radius: 1rem;
        }

        /* Variante redondeada completa */
        .btn-rounded {
            border-radius: 9999px;
        }

        /* Botón de solo ícono */
        .btn-icon {
            padding: 0.75rem;
            min-width: auto;
        }

        .btn-icon svg {
            margin: 0;
        }

        /* Botón de ancho completo */
        .btn-full {
            width: 100%;
            justify-content: center;
        }

        /* Estados deshabilitados */
        .btn-base:disabled {
            opacity: 0.5;
            cursor: not-allowed;
            transform: none !important;
            box-shadow: none !important;
        }

        .btn-base:disabled:hover {
            transform: none !important;
            box-shadow: none !important;
        }

        /* Asegurar que funcionen dentro del contenido */
        .scroll-inner .btn-base,
        .scroll-inner [class*="btn-"] {
            opacity: 1 !important;
            visibility: visible !important;
        }

        .scroll-container {
            flex: 1;
            overflow-y: auto;
            scroll-behavior: smooth;
            padding-right: 0.5rem;
            min-height: 0;
            max-height: 100%;
        }

        /* Espaciado interior optimizado */
        .scroll-inner {
            padding-bottom: 1rem;
        }

        @media (max-width: 768px) {
            .scroll-inner {
                padding-bottom: 0.5rem;
            }
        }

        /* Animaciones optimizadas y ligeras */
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }

        /* Solo animar la carga inicial sin sobrecargar */
        .sidebar,
        .content {
            animation: fadeIn 0.3s ease-out;
        }

        /* Optimización de rendimiento */
        .nav a,
        .theme-btn,
        .logo {
            will-change: transform;
        }

        /* Eliminar will-change después de las transiciones */
        .nav a:not(:hover):not(:focus),
        .theme-btn:not(:hover):not(:focus),
        .logo:not(:hover) {
            will-change: auto;
        }        .scroll-container::-webkit-scrollbar {
            width: 8px;
        }

        .scroll-container::-webkit-scrollbar-track {
            background: transparent;
        }

        .scroll-container::-webkit-scrollbar-thumb {
            background-color: rgba(99, 102, 241, 0.4);
            border-radius: 4px;
        }

        .scroll-container::-webkit-scrollbar-thumb:hover {
            background-color: rgba(99, 102, 241, 0.7);
        }
    </style>
</head>

<body>
    <aside class="sidebar" id="sidebar">
        <div>
            <div class="logo">
                <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
                    <rect x="2" y="2" width="20" height="20" rx="5" fill="#6366f1" />
                    <path d="M7 17L17 7M7 7h10v10" stroke="#fff" stroke-width="2" stroke-linecap="round"
                        stroke-linejoin="round" />
                </svg>
                Diagramador
            </div>
            <div class="theme-selector">
                <button type="button" class="theme-btn" data-mode="light" title="Claro">☀️</button>
                <button type="button" class="theme-btn" data-mode="dark" title="Oscuro">🌙</button>
                <button type="button" class="theme-btn" data-mode="system" title="Sistema">💻</button>
            </div>
            <nav class="nav">
                @php
                    // Detectar si estamos en la ruta de edición y si el usuario es dueño o colaborador
                    $isEditRoute = Request::routeIs('diagramador.create.edit');
                    $isOwner = false;
                    $isCollaborator = false;

                    if ($isEditRoute && Request::route('id')) {
                        $proyectoId = Request::route('id');

                        // Verificar si es dueño del proyecto
                        $proyecto = App\Models\Proyectos::where('id', $proyectoId)
                            ->where('users_id', Auth::id())
                            ->first();

                        if ($proyecto) {
                            $isOwner = true;
                        } else {
                            // Verificar si es colaborador
                            $colaborador = App\Models\Invitacions::where('proyectos_id', $proyectoId)
                                ->where('users_id', Auth::id())
                                ->where('estado', true)
                                ->first();

                            if ($colaborador) {
                                $isCollaborator = true;
                            }
                        }
                    }

                    // Determinar qué opción debe estar activa
                    $dashboardActive = Request::routeIs('dashboard') || ($isEditRoute && $isOwner);
                    $compartidosActive = Request::routeIs('diagramador.compartidos') || ($isEditRoute && $isCollaborator);
                @endphp

                <a href="{{ route('dashboard') }}" class="{{ $dashboardActive ? 'active' : '' }}">
                    <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
                        <path d="M3 12L12 3l9 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                        <path d="M9 21V12h6v9" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                    </svg>
                    <div class="nav-text">
                        <span>Mis Proyectos</span>
                        <small class="nav-subtitle">Dashboard principal</small>
                    </div>
                </a>
                <a href="{{ route('diagramador.compartidos') }}" class="{{ $compartidosActive ? 'active' : '' }}">
                    <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
                        <path d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    <div class="nav-text">
                        <span>Compartidos</span>
                        <small class="nav-subtitle">Proyectos colaborativos</small>
                    </div>
                </a>
                <a href="{{ route('diagramador.create') }}" class="{{ Request::routeIs('diagramador.create') && !Request::routeIs('diagramador.create.edit') ? 'active' : '' }}">
                    <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
                        <path d="M12 4v16m8-8H4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    <div class="nav-text">
                        <span>Nuevo Proyecto</span>
                        <small class="nav-subtitle">Crear diagrama</small>
                    </div>
                </a>
            </nav>
        </div>


        <form method="POST" action="{{ route('logout') }}">
            @csrf
            <div class="nav-separator"></div>
            <button type="submit"
                style="background:none;border:none;padding:0;margin:0;display:flex;align-items:center;gap:12px;color:inherit;font:inherit;cursor:pointer;width:100%;text-align:left;">
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
                    <path d="M16 17l5-5m0 0l-5-5m5 5H9m4 5v1a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2h6a2 2 0 012 2v1"
                        stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                Cerrar sesión
            </button>
        </form>
    </aside>

    <header class="header">
        <button class="menu-btn" id="menuBtn">☰</button>
        <h1 style="font-size:1.1rem;letter-spacing:1px;">Diagramador</h1>
    </header>

    <main class="content">
        <div class="breadcrumb-container">
            <div class="breadcrumb">
                @if(Request::routeIs('dashboard'))
                    <svg width="16" height="16" fill="none" viewBox="0 0 24 24">
                        <path d="M3 12L12 3l9 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                        <path d="M9 21V12h6v9" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                    </svg>
                    <span>Mis Proyectos</span>
                @elseif(Request::routeIs('diagramador.compartidos'))
                    <svg width="16" height="16" fill="none" viewBox="0 0 24 24">
                        <path d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    <span>Proyectos Compartidos</span>
                @elseif(Request::routeIs('diagramador.create.edit'))
                    @php
                        $proyectoId = Request::route('id');
                        $esPropioproyecto = false;
                        $nombreProyecto = 'Proyecto';

                        if ($proyectoId) {
                            $proyecto = App\Models\Proyectos::where('id', $proyectoId)
                                ->where('users_id', Auth::id())
                                ->first();

                            if ($proyecto) {
                                $esPropioproyecto = true;
                                $nombreProyecto = $proyecto->nombre;
                            } else {
                                // Verificar si es colaborador
                                $invitacion = App\Models\Invitacions::with('proyectos')
                                    ->where('proyectos_id', $proyectoId)
                                    ->where('users_id', Auth::id())
                                    ->where('estado', true)
                                    ->first();

                                if ($invitacion && $invitacion->proyectos) {
                                    $nombreProyecto = $invitacion->proyectos->nombre;
                                }
                            }
                        }
                    @endphp

                    @if($esPropioproyecto)
                        <svg width="16" height="16" fill="none" viewBox="0 0 24 24">
                            <path d="M3 12L12 3l9 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                            <path d="M9 21V12h6v9" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                        </svg>
                        <span>Mis Proyectos / {{ $nombreProyecto }}</span>
                    @else
                        <svg width="16" height="16" fill="none" viewBox="0 0 24 24">
                            <path d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                        <span>Proyectos Compartidos / {{ $nombreProyecto }}</span>
                    @endif
                @elseif(Request::routeIs('diagramador.create'))
                    <svg width="16" height="16" fill="none" viewBox="0 0 24 24">
                        <path d="M12 4v16m8-8H4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    <span>Nuevo Proyecto</span>
                @else
                    <svg width="16" height="16" fill="none" viewBox="0 0 24 24">
                        <path d="M3 12L12 3l9 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                        <path d="M9 21V12h6v9" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                    </svg>
                    <span>Diagramador SQL</span>
                @endif
            </div>
        </div>
        <div class="content-box scroll-container">
            <div class="scroll-inner">
                @yield('panza')
            </div>
        </div>
    </main>

    <script>
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
        const themeBtns = document.querySelectorAll('.theme-btn');

        function setTheme(mode) {
            // Remover clases existentes inmediatamente
            document.body.classList.remove('light', 'dark');
            document.documentElement.classList.remove('light', 'dark');

            let finalTheme;
            if (mode === 'system') {
                finalTheme = prefersDark.matches ? 'dark' : 'light';
            } else {
                finalTheme = mode;
            }

            // Aplicar tema tanto al body como al html
            document.body.classList.add(finalTheme);
            document.documentElement.classList.add(finalTheme);

            // Forzar re-renderizado
            document.body.offsetHeight;

            // Actualizar botones
            themeBtns.forEach(btn => btn.classList.toggle('selected', btn.dataset.mode === mode));

            // Disparar evento personalizado para componentes que lo necesiten
            const themeChangeEvent = new CustomEvent('themeChanged', {
                detail: { theme: finalTheme, mode: mode }
            });
            document.dispatchEvent(themeChangeEvent);

            // Forzar actualización de elementos específicos
            setTimeout(() => {
                const contentElements = document.querySelectorAll('.scroll-inner, .scroll-inner *');
                contentElements.forEach(el => {
                    el.offsetHeight; // Forzar re-renderizado
                });
            }, 10);
        }

        function saveTheme(mode) {
            localStorage.setItem('theme-mode', mode);
            setTheme(mode);
        }

        // Aplicar tema inicial
        let mode = localStorage.getItem('theme-mode') || 'system';
        setTheme(mode);

        // Listener para cambios del sistema
        prefersDark.addEventListener('change', () => {
            if ((localStorage.getItem('theme-mode') || 'system') === 'system') {
                setTheme('system');
            }
        });

        // Event listeners para botones
        themeBtns.forEach(btn => {
            btn.addEventListener('click', () => saveTheme(btn.dataset.mode));
        });

        const sidebar = document.getElementById('sidebar');
        const menuBtn = document.getElementById('menuBtn');
        menuBtn?.addEventListener('click', () => {
            sidebar.classList.toggle('show');
        });

        // Cerrar sidebar al hacer click fuera
        document.addEventListener('click', function(e) {
            if (window.innerWidth <= 768 && sidebar.classList.contains('show')) {
                if (!sidebar.contains(e.target) && !menuBtn.contains(e.target)) {
                    sidebar.classList.remove('show');
                }
            }
        });

        // Asegurar tema correcto después de carga completa
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(() => {
                setTheme(localStorage.getItem('theme-mode') || 'system');
            }, 100);
        });
    </script>

    <!-- Estilos Ultra-Premium para Modal de Colaboradores -->
    <style>
        /* ========== MODAL ULTRA-OPTIMIZADO ========== */
        :root {
            --modal-primary: #3b82f6;
            --modal-secondary: #6366f1;
            --modal-success: #10b981;
            --modal-danger: #ef4444;
            --modal-bg-light: rgba(255, 255, 255, 0.98);
            --modal-bg-dark: rgba(24, 24, 27, 0.98);
            --modal-text-light: #18181b;
            --modal-text-dark: #f4f4f5;
            --modal-border-light: rgba(228, 228, 231, 0.6);
            --modal-border-dark: rgba(82, 82, 91, 0.6);
        }

        /* Modal Overlay Ultra-Optimizado */
        .modal-overlay {
            background: rgba(0, 0, 0, 0.7);
            backdrop-filter: blur(12px);
            -webkit-backdrop-filter: blur(12px);
            animation: modalOverlayIn 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .modal-content {
            background: var(--modal-bg-light);
            backdrop-filter: blur(24px);
            -webkit-backdrop-filter: blur(24px);
            border-radius: 24px;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.1);
            animation: modalContentIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);
            transform-origin: center;
            will-change: transform, opacity;
        }

        body.dark .modal-content {
            background: var(--modal-bg-dark);
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.05);
        }

        /* Header Ultra-Premium */
        .modal-header {
            background: linear-gradient(135deg, #3b82f6 0%, #6366f1 50%, #8b5cf6 100%);
            position: relative;
            overflow: hidden;
        }

        body.dark .modal-header {
            background: linear-gradient(135deg, #1e40af 0%, #4338ca 50%, #6d28d9 100%);
        }

        .header-icon {
            background: rgba(255, 255, 255, 0.2);
            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .close-btn {
            background: rgba(255, 255, 255, 0.15);
            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .close-btn:hover {
            background: rgba(255, 255, 255, 0.25);
            transform: scale(1.05);
        }

        /* Modal Body Optimizado */
        .modal-body {
            background: transparent;
            color: var(--modal-text-light);
        }

        body.dark .modal-body {
            color: var(--modal-text-dark);
        }

        /* Sección Header Mejorado */
        .section-header {
            margin-bottom: 1.5rem;
        }

        .pulse-indicator {
            background: linear-gradient(45deg, #3b82f6, #6366f1);
            animation: pulseGlow 2s ease-in-out infinite;
        }

        .section-title {
            color: var(--modal-text-light);
            text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
        }

        body.dark .section-title {
            color: var(--modal-text-dark);
            text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
        }

        .separator-line {
            background: linear-gradient(90deg, var(--modal-primary), transparent);
            opacity: 0.3;
        }

        .count-badge {
            background: linear-gradient(45deg, #3b82f6, #6366f1);
            color: white;
            font-weight: 700;
            letter-spacing: 0.025em;
        }

        /* Scrollbar Ultra-Premium */
        .ultra-scroll {
            scrollbar-width: thin;
            scrollbar-color: var(--modal-primary) transparent;
        }

        .ultra-scroll::-webkit-scrollbar {
            width: 8px;
        }

        .ultra-scroll::-webkit-scrollbar-track {
            background: rgba(0, 0, 0, 0.05);
            border-radius: 12px;
        }

        .ultra-scroll::-webkit-scrollbar-thumb {
            background: linear-gradient(180deg, #3b82f6, #6366f1);
            border-radius: 12px;
            border: 2px solid transparent;
            background-clip: padding-box;
            transition: all 0.2s ease;
        }

        .ultra-scroll::-webkit-scrollbar-thumb:hover {
            background: linear-gradient(180deg, #2563eb, #4f46e5);
            transform: scaleY(1.1);
        }

        body.dark .ultra-scroll::-webkit-scrollbar-track {
            background: rgba(255, 255, 255, 0.05);
        }

        /* Loading States */
        .loading-skeleton {
            background: linear-gradient(90deg,
                var(--modal-border-light) 25%,
                rgba(255, 255, 255, 0.5) 50%,
                var(--modal-border-light) 75%);
            background-size: 200% 100%;
            animation: shimmer 1.5s infinite;
            border-radius: 16px;
        }

        body.dark .loading-skeleton {
            background: linear-gradient(90deg,
                var(--modal-border-dark) 25%,
                rgba(255, 255, 255, 0.1) 50%,
                var(--modal-border-dark) 75%);
        }

        .loading-spinner {
            border-color: var(--modal-primary) transparent var(--modal-primary) transparent;
        }

        /* Separador Premium */
        .premium-separator {
            position: relative;
        }

        .separator-gradient {
            background: linear-gradient(90deg,
                transparent 0%,
                var(--modal-border-light) 20%,
                var(--modal-border-light) 80%,
                transparent 100%);
        }

        body.dark .separator-gradient {
            background: linear-gradient(90deg,
                transparent 0%,
                var(--modal-border-dark) 20%,
                var(--modal-border-dark) 80%,
                transparent 100%);
        }

        .separator-badge {
            background: var(--modal-bg-light);
            color: var(--modal-text-light);
            border: 2px solid var(--modal-border-light);
            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);
        }

        body.dark .separator-badge {
            background: var(--modal-bg-dark);
            color: var(--modal-text-dark);
            border: 2px solid var(--modal-border-dark);
        }

        .add-icon {
            background: linear-gradient(45deg, #3b82f6, #6366f1);
            color: white;
        }

        /* Formulario Ultra-Premium */
        .form-label {
            color: var(--modal-text-light);
        }

        body.dark .form-label {
            color: var(--modal-text-dark);
        }

        .label-icon {
            background: linear-gradient(45deg, #3b82f6, #6366f1);
            color: white;
        }

        .premium-input {
            background: rgba(255, 255, 255, 0.9);
            color: var(--modal-text-light);
            border: 2px solid var(--modal-border-light);
            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);
            transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
            font-size: 16px; /* Previene zoom en iOS */
        }

        body.dark .premium-input {
            background: rgba(39, 39, 42, 0.9);
            color: var(--modal-text-dark);
            border: 2px solid var(--modal-border-dark);
        }

        .premium-input:focus {
            outline: none;
            border-color: var(--modal-primary);
            box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1), 0 8px 24px rgba(59, 130, 246, 0.15);
            transform: translateY(-1px);
        }

        .premium-input::placeholder {
            color: rgba(107, 114, 128, 0.7);
        }

        body.dark .premium-input::placeholder {
            color: rgba(156, 163, 175, 0.7);
        }

        .input-icon svg {
            color: rgba(107, 114, 128, 0.6);
        }

        body.dark .input-icon svg {
            color: rgba(156, 163, 175, 0.6);
        }

        .premium-input:focus + .input-icon svg {
            color: var(--modal-primary);
        }

        .form-hint {
            color: rgba(107, 114, 128, 0.8);
        }

        body.dark .form-hint {
            color: rgba(156, 163, 175, 0.8);
        }

        /* Botones Ultra-Premium */
        .cancel-btn {
            background: rgba(255, 255, 255, 0.9);
            color: var(--modal-text-light);
            border: 2px solid var(--modal-border-light);
            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);
            transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        body.dark .cancel-btn {
            background: rgba(39, 39, 42, 0.9);
            color: var(--modal-text-dark);
            border: 2px solid var(--modal-border-dark);
        }

        .cancel-btn:hover {
            background: rgba(249, 250, 251, 1);
            border-color: rgba(209, 213, 219, 0.8);
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        body.dark .cancel-btn:hover {
            background: rgba(63, 63, 70, 0.9);
            border-color: rgba(113, 113, 122, 0.8);
        }

        .submit-btn {
            background: linear-gradient(135deg, #3b82f6 0%, #6366f1 50%, #8b5cf6 100%);
            box-shadow: 0 4px 14px 0 rgba(59, 130, 246, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.1);
            transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .submit-btn:hover {
            background: linear-gradient(135deg, #2563eb 0%, #4f46e5 50%, #7c3aed 100%);
            transform: translateY(-2px) scale(1.02);
            box-shadow: 0 8px 25px 0 rgba(59, 130, 246, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.2);
        }

        .submit-btn:active {
            transform: translateY(-1px) scale(1.01);
        }

        .btn-shimmer {
            background: linear-gradient(90deg,
                transparent 0%,
                rgba(255, 255, 255, 0.2) 50%,
                transparent 100%);
            animation: shimmer 2s infinite;
        }

        .submit-btn:hover .btn-shimmer {
            opacity: 1;
        }

        /* Animaciones Optimizadas */
        @keyframes modalOverlayIn {
            from {
                opacity: 0;
            }
            to {
                opacity: 1;
            }
        }

        @keyframes modalOverlayOut {
            from {
                opacity: 1;
            }
            to {
                opacity: 0;
            }
        }

        @keyframes modalContentIn {
            from {
                opacity: 0;
                transform: scale(0.95) translateY(-20px);
            }
            to {
                opacity: 1;
                transform: scale(1) translateY(0);
            }
        }

        @keyframes pulseGlow {
            0%, 100% {
                opacity: 1;
                transform: scale(1);
            }
            50% {
                opacity: 0.7;
                transform: scale(1.1);
            }
        }

        @keyframes shimmer {
            0% {
                background-position: -200% 0;
            }
            100% {
                background-position: 200% 0;
            }
        }

        @keyframes slideInUp {
            from {
                opacity: 0;
                transform: translateY(10px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        /* Animaciones de colaboradores */
        #colaboradoresContainer > div {
            animation: slideInUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        /* Optimizaciones de rendimiento */
        .modal-overlay,
        .modal-content,
        .premium-input,
        .submit-btn,
        .cancel-btn {
            will-change: transform, opacity;
        }

        /* Media queries optimizadas */
        @media (max-width: 640px) {
            .modal-content {
                margin: 1rem;
                border-radius: 20px;
            }

            .modal-header {
                padding: 1.25rem;
            }

            .modal-body {
                padding: 1.25rem;
            }

            .action-buttons {
                gap: 0.75rem;
            }

            .cancel-btn,
            .submit-btn {
                padding: 0.875rem 1.5rem;
                font-size: 0.875rem;
            }
        }

        /* Reducir movimiento para usuarios con preferencias de accesibilidad */
        @media (prefers-reduced-motion: reduce) {
            .modal-overlay,
            .modal-content,
            * {
                animation-duration: 0.1s !important;
                transition-duration: 0.1s !important;
            }
        }
    </style>
</body>

</html>
