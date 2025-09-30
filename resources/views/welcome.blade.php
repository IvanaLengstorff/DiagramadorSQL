<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Diagramador SQL - Diseña y Gestiona tus Bases de Datos</title>

    <link rel="preconnect" href="https://fonts.bunny.net">
    <link href="https://fonts.bunny.net/css?family=inter:400,500,600,700|jetbrains-mono:400,600" rel="stylesheet" />

    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        @keyframes float {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            33% { transform: translateY(-10px) rotate(1deg); }
            66% { transform: translateY(5px) rotate(-1deg); }
        }
        @keyframes draw-line {
            to { stroke-dashoffset: 0; }
        }
        .floating { animation: float 6s ease-in-out infinite; }
        .floating-delayed { animation: float 6s ease-in-out infinite 2s; }
        .diagram-line {
            stroke-dasharray: 300;
            stroke-dashoffset: 300;
            animation: draw-line 2s ease forwards;
        }
        /* Fondo blanco principal */
        .hero-pattern {
            background-color: #ffffff;
            background-image:
                radial-gradient(circle at 25% 25%, #f0f0f0 0%, transparent 50%),
                radial-gradient(circle at 75% 75%, #e5e5e5 0%, transparent 50%);
            background-size: 100% 100%;
        }
        /* Glass */
        .glass {
            background: rgba(255, 255, 255, 0.7);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(0,0,0,0.1);
        }
        /* Glow neutro */
        .neon-glow {
            box-shadow:
                0 0 10px rgba(0,0,0,0.15),
                0 0 20px rgba(0,0,0,0.05);
        }
    </style>
</head>
<body class="min-h-screen transition-all duration-500 hero-pattern">
    <!-- Header -->
    <header class="fixed top-0 left-0 right-0 z-50 glass">
        <nav class="container px-6 py-4 mx-auto">
            <div class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" class="text-gray-700">
                        <rect x="3" y="3" width="7" height="5" rx="1" stroke="currentColor" stroke-width="2"/>
                        <rect x="14" y="3" width="7" height="5" rx="1" stroke="currentColor" stroke-width="2"/>
                        <rect x="3" y="12" width="7" height="5" rx="1" stroke="currentColor" stroke-width="2"/>
                        <rect x="14" y="12" width="7" height="5" rx="1" stroke="currentColor" stroke-width="2"/>
                        <path d="M10 5.5H14M10 14.5H14M6.5 8V12M17.5 8V12"
                              stroke="currentColor" stroke-width="1.5" stroke-linecap="round"
                              class="diagram-line"/>
                    </svg>
                    <span class="text-2xl font-bold text-gray-900">Diagramador SQL</span>
                </div>
                <div class="flex items-center gap-4">
                    @auth
                        <a href="{{ url('/dashboard') }}"
                           class="px-6 py-2.5 bg-black text-white rounded-xl font-semibold hover:shadow-lg transition">
                            Dashboard
                        </a>
                    @else
                        <a href="{{ route('login') }}"
                           class="px-6 py-2.5 text-gray-700 font-semibold hover:text-black">
                            Iniciar Sesión
                        </a>
                        @if (Route::has('register'))
                            <a href="{{ route('register') }}"
                               class="px-6 py-2.5 bg-black text-white rounded-xl font-semibold hover:shadow-lg transition">
                                Registrarse
                            </a>
                        @endif
                    @endauth
                </div>
            </div>
        </nav>
    </header>

    <!-- Hero -->
    <section class="relative flex items-center justify-center min-h-screen px-6 pt-20">
        <div class="relative z-10 grid items-center gap-12 mx-auto max-w-7xl lg:grid-cols-2">
            <!-- Left -->
            <div class="space-y-8 text-center lg:text-left">
                <h1 class="text-5xl font-bold text-black lg:text-7xl">
                    Diseña<br>
                    <span class="text-gray-700">Bases de Datos</span><br>
                    <span class="text-3xl text-gray-500 lg:text-5xl">Visualmente</span>
                </h1>
                <p class="max-w-xl mx-auto text-xl text-gray-600 lg:mx-0">
                    Crea diagramas ER profesionales, colabora en tiempo real y genera código SQL automáticamente.
                </p>

                <!-- Features -->
                <div class="grid max-w-xl grid-cols-1 gap-4 mx-auto sm:grid-cols-3 lg:mx-0">
                    <div class="p-4 glass rounded-xl neon-glow">
                        <div class="mb-2 text-3xl">🎨</div>
                        <h3 class="font-semibold text-gray-900">Diseño Visual</h3>
                        <p class="text-sm text-gray-600">Arrastra y suelta</p>
                    </div>
                    <div class="p-4 glass rounded-xl neon-glow">
                        <div class="mb-2 text-3xl">👥</div>
                        <h3 class="font-semibold text-gray-900">Colaboración</h3>
                        <p class="text-sm text-gray-600">Tiempo real</p>
                    </div>
                    <div class="p-4 glass rounded-xl neon-glow">
                        <div class="mb-2 text-3xl">⚡</div>
                        <h3 class="font-semibold text-gray-900">Exportación</h3>
                        <p class="text-sm text-gray-600">SQL, JSON Postman, Spring</p>
                    </div>
                </div>

                <!-- CTAs -->
                <div class="flex flex-col justify-center gap-4 sm:flex-row lg:justify-start">
                    @auth
                        <a href="{{ url('/dashboard') }}"
                           class="px-8 py-4 text-lg font-bold text-white bg-black rounded-2xl hover:shadow-xl">
                            Ir al Dashboard
                        </a>
                    @else
                        <a href="{{ route('register') }}"
                           class="px-8 py-4 text-lg font-bold text-white bg-black rounded-2xl hover:shadow-xl">
                            Comenzar Gratis
                        </a>
                        <a href="{{ route('login') }}"
                           class="px-8 py-4 text-lg font-bold text-black bg-white border rounded-2xl hover:shadow">
                            Ya tengo cuenta
                        </a>
                    @endauth
                </div>
            </div>

            <!-- Right Diagram -->
            <div class="relative">
                <div class="p-8 glass rounded-3xl neon-glow">
                    <svg viewBox="0 0 500 350" class="w-full h-auto font-mono text-sm">
                        <!-- USUARIOS -->
                        <g class="floating">
                            <rect x="20" y="30" width="180" height="120" rx="6" fill="white" stroke="black" stroke-width="1.5"/>
                            <text x="110" y="50" text-anchor="middle" font-weight="bold">USUARIOS</text>
                            <line x1="20" y1="60" x2="200" y2="60" stroke="black"/>
                            <text x="30" y="80">id: INT (PK)</text>
                            <text x="30" y="100">nombre: VARCHAR</text>
                            <text x="30" y="120">email: VARCHAR</text>
                        </g>
                        <!-- PROYECTOS -->
                        <g class="floating-delayed">
                            <rect x="280" y="30" width="180" height="120" rx="6" fill="white" stroke="black" stroke-width="1.5"/>
                            <text x="370" y="50" text-anchor="middle" font-weight="bold">PROYECTOS</text>
                            <line x1="280" y1="60" x2="460" y2="60" stroke="black"/>
                            <text x="290" y="80">id: INT (PK)</text>
                            <text x="290" y="100">usuario_id: INT (FK)</text>
                            <text x="290" y="120">nombre: VARCHAR</text>
                        </g>
                        <!-- TABLAS -->
                        <g class="floating">
                            <rect x="150" y="200" width="180" height="120" rx="6" fill="white" stroke="black" stroke-width="1.5"/>
                            <text x="240" y="220" text-anchor="middle" font-weight="bold">TABLAS</text>
                            <line x1="150" y1="230" x2="330" y2="230" stroke="black"/>
                            <text x="160" y="250">id: INT (PK)</text>
                            <text x="160" y="270">proyecto_id: INT (FK)</text>
                            <text x="160" y="290">nombre: VARCHAR</text>
                        </g>
                        <!-- Relaciones -->
                        <line x1="200" y1="90" x2="280" y2="90" stroke="black" stroke-width="1.5"/>
                        <text x="215" y="80" font-size="12">1</text>
                        <text x="260" y="80" font-size="12">N</text>
                        <line x1="370" y1="150" x2="240" y2="200" stroke="black" stroke-width="1.5"/>
                        <text x="340" y="170" font-size="12">1</text>
                        <text x="270" y="190" font-size="12">N</text>
                    </svg>
                </div>
            </div>
        </div>
    </section>

    <!-- Footer -->
    <footer class="mt-20 glass">
        <div class="container px-6 py-8 mx-auto text-center">
            <p class="text-gray-600">
                © 2025 Diagramador SQL. Construido por Ivana Lengstorff.
            </p>
        </div>
    </footer>
</body>
</html>
