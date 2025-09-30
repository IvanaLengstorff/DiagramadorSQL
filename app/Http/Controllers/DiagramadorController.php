<?php

namespace App\Http\Controllers;

use App\Models\Atributos;
use App\Models\Invitacions;
use App\Models\Proyectos;
use App\Models\Relacions;
use App\Models\Tablas;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class DiagramadorController extends Controller
{


    public function dashboard()
    {
        // Obtener proyectos del usuario actual (propios)
        $proyectosPropios = Proyectos::with(['tablas.atributos', 'users'])
            ->where('users_id', Auth::id())
            ->orderBy('updated_at', 'desc')
            ->get()
            ->map(function ($proyecto) {
                // Agregar estadísticas del proyecto
                $proyecto->total_tablas = $proyecto->tablas->count();
                $proyecto->total_atributos = $proyecto->tablas->sum(function ($tabla) {
                    return $tabla->atributos->count();
                });
                return $proyecto;
            });

        return view('dashboard', compact('proyectosPropios'));
    }

    public function proyectosCompartidos()
    {
        // Obtener invitaciones pendientes para el usuario actual
        $invitacionesPendientes = Invitacions::with(['proyectos.users', 'proyectos.tablas.atributos'])
            ->where('users_id', Auth::id())
            ->where('estado', false)
            ->orderBy('fecha_envio', 'desc')
            ->get();

        // Obtener proyectos compartidos (invitaciones aceptadas)
        $proyectosCompartidos = Invitacions::with(['proyectos.users', 'proyectos.tablas.atributos'])
            ->where('users_id', Auth::id())
            ->where('estado', true)
            ->orderBy('updated_at', 'desc')
            ->get()
            ->map(function ($invitacion) {
                $proyecto = $invitacion->proyectos;
                $proyecto->fecha_union = $invitacion->updated_at;
                return $proyecto;
            });

        return view('compartido', compact('invitacionesPendientes', 'proyectosCompartidos'));
    }

    public function create($id = null)
    {
        $proyecto = null;
        $colaboradores = collect();

        if ($id) {
            // Buscar proyecto donde el usuario es propietario O colaborador
            $proyecto = Proyectos::with(['tablas.atributos', 'tablas.relacionesComoTabla1', 'tablas.relacionesComoTabla2', 'users'])
                ->where(function ($query) use ($id) {
                    $query->where('users_id', Auth::id()) // Es propietario
                        ->orWhereHas('invitacions', function ($subQuery) { // O es colaborador
                            $subQuery->where('users_id', Auth::id())
                                ->where('estado', true);
                        });
                })
                ->findOrFail($id);

            // Obtener usuarios activos en los últimos 5 minutos
            $usuariosActivos = \App\Models\UserProjectActivity::getActiveUsers($id, 5);

            // Obtener lista de colaboradores (incluyendo al propietario)
            $colaboradores = collect([
                // Propietario del proyecto
                (object) [
                    'id' => $proyecto->users->id,
                    'name' => $proyecto->users->name,
                    'email' => $proyecto->users->email,
                    'is_owner' => true,
                    'joined_at' => $proyecto->created_at,
                    'is_active' => $usuariosActivos->contains($proyecto->users->id),
                    'last_activity' => $this->getLastActivity($proyecto->users->id, $id, $usuariosActivos->contains($proyecto->users->id))
                ]
            ]);

            // Agregar colaboradores
            $colaboradoresInvitados = Invitacions::with('users')
                ->where('proyectos_id', $id)
                ->where('estado', true)
                ->get()
                ->map(function ($invitacion) use ($usuariosActivos, $id) {
                    $esActivo = $usuariosActivos->contains($invitacion->users->id);
                    return (object) [
                        'id' => $invitacion->users->id,
                        'name' => $invitacion->users->name,
                        'email' => $invitacion->users->email,
                        'is_owner' => false,
                        'joined_at' => $invitacion->updated_at,
                        'is_active' => $esActivo,
                        'last_activity' => $this->getLastActivity($invitacion->users->id, $id, $esActivo)
                    ];
                });

            $colaboradores = $colaboradores->merge($colaboradoresInvitados);

            // Registrar actividad del usuario al acceder al proyecto
            \App\Models\UserProjectActivity::updateActivity(Auth::id(), $id, 'view');
        }

        return view('ViewsDiagramador.create', compact('proyecto', 'colaboradores'));
    }

    public function store(Request $request)
    {
        $request->validate([
            'nombre' => 'required|string|max:255',
            'tablas' => 'required|array',
            'tablas.*.nombre' => 'required|string|max:255',
            'tablas.*.sql_descripcion' => 'required|string',
            'tablas.*.eje_x' => 'nullable|numeric',
            'tablas.*.eje_y' => 'nullable|numeric',
            'tablas.*.atributos' => 'array',
            'tablas.*.atributos.*.nombre' => 'required|string|max:255',
            'tablas.*.atributos.*.tipo_dato' => 'required|string|max:100',
            'tablas.*.atributos.*.is_nulo' => 'boolean',
            'tablas.*.atributos.*.is_pk' => 'boolean',
            'tablas.*.atributos.*.is_fk' => 'boolean',
            'tablas.*.atributos.*.tabla_id_referenciada' => 'nullable|string|max:255',
            'relaciones' => 'array',
            'relaciones.*.tabla1_nombre' => 'required|string',
            'relaciones.*.carnalidad_tabla1' => 'nullable|string|max:50',
            'relaciones.*.tabla2_nombre' => 'required|string',
            'relaciones.*.carnalidad_tabla2' => 'nullable|string|max:50',
        ]);

        try {
            DB::beginTransaction();

            // Crear el proyecto
            $proyecto = Proyectos::create([
                'nombre' => $request->nombre,
                'users_id' => Auth::id()
            ]);

            $tablasCreadas = [];

            // Paso 1: Crear solo las tablas
            foreach ($request->tablas as $tablaData) {
                $tabla = Tablas::create([
                    'nombre' => $tablaData['nombre'],
                    'sql_descripcion' => $tablaData['sql_descripcion'],
                    'eje_x' => $tablaData['eje_x'] ?? null,
                    'eje_y' => $tablaData['eje_y'] ?? null,
                    'proyectos_id' => $proyecto->id
                ]);

                // Guardar en el mapa en minúsculas y sin espacios
                $tablasCreadas[strtolower(trim($tablaData['nombre']))] = $tabla;
            }

            // Paso 2: Crear atributos con el mapa nombre→id
            foreach ($request->tablas as $tablaData) {
                $tabla = $tablasCreadas[strtolower(trim($tablaData['nombre']))];
                if (isset($tablaData['atributos'])) {
                    foreach ($tablaData['atributos'] as $atributoData) {
                        $referenciada = null;
                        if (!empty($atributoData['is_fk']) && !empty($atributoData['tabla_id_referenciada'])) {
                            $refName = strtolower(trim($atributoData['tabla_id_referenciada']));
                            $referenciada = $tablasCreadas[$refName]->id ?? null;
                        }

                        Atributos::create([
                            'nombre' => $atributoData['nombre'],
                            'tipo_dato' => $atributoData['tipo_dato'],
                            'is_nulo' => $atributoData['is_nulo'] ?? false,
                            'is_pk' => $atributoData['is_pk'] ?? false,
                            'is_fk' => $atributoData['is_fk'] ?? false,
                            'tablas_id' => $tabla->id,
                            'tabla_id_referenciada' => $referenciada,
                        ]);
                    }
                }
            }

            // Paso 3: Crear relaciones
            if (isset($request->relaciones)) {
                foreach ($request->relaciones as $relacionData) {
                    $tabla1 = $tablasCreadas[strtolower(trim($relacionData['tabla1_nombre']))] ?? null;
                    $tabla2 = $tablasCreadas[strtolower(trim($relacionData['tabla2_nombre']))] ?? null;

                    if ($tabla1 && $tabla2) {
                        Relacions::create([
                            'tablas1_id' => $tabla1->id,
                            'carnalidad_tabla1' => $relacionData['carnalidad_tabla1'] ?? null,
                            'tablas2_id' => $tabla2->id,
                            'carnalidad_tabla2' => $relacionData['carnalidad_tabla2'] ?? null,
                        ]);
                    }
                }
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Proyecto guardado exitosamente',
                'proyecto_id' => $proyecto->id
            ]);
        } catch (\Exception $e) {
            DB::rollback();

            return response()->json([
                'success' => false,
                'message' => 'Error al guardar el proyecto: ' . $e->getMessage()
            ], 500);
        }
    }

    public function update(Request $request, string $id)
    {
        $request->validate([
            'nombre' => 'required|string|max:255',
            'tablas' => 'required|array',
            'tablas.*.nombre' => 'required|string|max:255',
            'tablas.*.sql_descripcion' => 'required|string',
            'tablas.*.eje_x' => 'nullable|numeric',
            'tablas.*.eje_y' => 'nullable|numeric',
            'tablas.*.atributos' => 'array',
            'tablas.*.atributos.*.nombre' => 'required|string|max:255',
            'tablas.*.atributos.*.tipo_dato' => 'required|string|max:100',
            'tablas.*.atributos.*.is_nulo' => 'boolean',
            'tablas.*.atributos.*.is_pk' => 'boolean',
            'tablas.*.atributos.*.is_fk' => 'boolean',
            'tablas.*.atributos.*.tabla_id_referenciada' => 'nullable|string|max:255',
            'relaciones' => 'array',
            'relaciones.*.tabla1_nombre' => 'required|string',
            'relaciones.*.carnalidad_tabla1' => 'nullable|string|max:50',
            'relaciones.*.tabla2_nombre' => 'required|string',
            'relaciones.*.carnalidad_tabla2' => 'nullable|string|max:50',
        ]);

        try {
            DB::beginTransaction();

            // Buscar proyecto donde sea dueño o colaborador
            $proyecto = Proyectos::where(function ($query) use ($id) {
                $query->where('users_id', Auth::id()) // Es propietario
                    ->orWhereHas('invitacions', function ($subQuery) {
                        $subQuery->where('users_id', Auth::id())
                            ->where('estado', true);
                    });
            })->findOrFail($id);

            $proyecto->update(['nombre' => $request->nombre]);

            // Eliminar datos existentes
            $proyecto->tablas()->each(function ($tabla) {
                $tabla->atributos()->delete();
                $tabla->relacionesComoTabla1()->delete();
                $tabla->relacionesComoTabla2()->delete();
            });
            $proyecto->tablas()->delete();

            // Paso 1: Crear solo las tablas
            $tablasCreadas = [];
            foreach ($request->tablas as $tablaData) {
                $tabla = Tablas::create([
                    'nombre' => $tablaData['nombre'],
                    'sql_descripcion' => $tablaData['sql_descripcion'],
                    'eje_x' => $tablaData['eje_x'] ?? null,
                    'eje_y' => $tablaData['eje_y'] ?? null,
                    'proyectos_id' => $proyecto->id
                ]);

                $tablasCreadas[strtolower(trim($tablaData['nombre']))] = $tabla;
            }

            // Paso 2: Crear atributos
            foreach ($request->tablas as $tablaData) {
                $tabla = $tablasCreadas[strtolower(trim($tablaData['nombre']))];
                if (isset($tablaData['atributos'])) {
                    foreach ($tablaData['atributos'] as $atributoData) {
                        $referenciada = null;
                        if (!empty($atributoData['is_fk']) && !empty($atributoData['tabla_id_referenciada'])) {
                            $refName = strtolower(trim($atributoData['tabla_id_referenciada']));
                            $referenciada = $tablasCreadas[$refName]->id ?? null;
                        }
                        // dd($atributoData);
                        Atributos::create([
                            'nombre' => $atributoData['nombre'],
                            'tipo_dato' => $atributoData['tipo_dato'],
                            'is_nulo' => $atributoData['is_nulo'] ?? false,
                            'is_pk' => $atributoData['is_pk'] ?? false,
                            'is_fk' => $atributoData['is_fk'] ?? false,
                            'tablas_id' => $tabla->id,
                            'tabla_id_referenciada' => $referenciada,
                        ]);
                    }
                }
            }

            // Paso 3: Crear relaciones
            if (isset($request->relaciones)) {
                foreach ($request->relaciones as $relacionData) {
                    $tabla1 = $tablasCreadas[strtolower(trim($relacionData['tabla1_nombre']))] ?? null;
                    $tabla2 = $tablasCreadas[strtolower(trim($relacionData['tabla2_nombre']))] ?? null;

                    if ($tabla1 && $tabla2) {
                        Relacions::create([
                            'tablas1_id' => $tabla1->id,
                            'carnalidad_tabla1' => $relacionData['carnalidad_tabla1'] ?? null,
                            'tablas2_id' => $tabla2->id,
                            'carnalidad_tabla2' => $relacionData['carnalidad_tabla2'] ?? null,
                        ]);
                    }
                }
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Proyecto actualizado exitosamente',
                'proyecto_id' => $proyecto->id
            ]);
        } catch (\Exception $e) {
            DB::rollback();

            Log::error('Error al actualizar proyecto', [
                'user_id' => Auth::id(),
                'proyecto_id' => $id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
                'request_data' => $request->all()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar el proyecto: ' . $e->getMessage(),
                'debug_info' => config('app.debug') ? [
                    'file' => $e->getFile(),
                    'line' => $e->getLine(),
                    'trace' => $e->getTraceAsString()
                ] : null
            ], 500);
        }
    }


    function reemplazarTablaReferenciadaPorId(array $tablasConAtributos): array
    {
        // Obtener todas las tablas de la base de datos con nombre => id
        $tablaIdPorNombre = Tablas::pluck('id', 'nombre')->toArray();

        // Normalizar claves a minúsculas y sin espacios
        $tablaIdPorNombreNormalizado = [];
        foreach ($tablaIdPorNombre as $nombre => $id) {
            $tablaIdPorNombreNormalizado[strtolower(trim($nombre))] = $id;
        }

        // Recorrer cada tabla recibida
        foreach ($tablasConAtributos as &$tabla) {
            if (!isset($tabla['atributos'])) continue;

            foreach ($tabla['atributos'] as &$atributo) {
                if (!empty($atributo['is_fk']) && !empty($atributo['tabla_id_referenciada'])) {
                    $nombreReferenciado = strtolower(trim($atributo['tabla_id_referenciada']));
                    $atributo['tabla_id_referenciada'] = $tablaIdPorNombreNormalizado[$nombreReferenciado] ?? null;
                }
            }
        }

        return $tablasConAtributos;
    }


    public function getProjectSQL($id)
    {
        try {
            // Buscar proyecto donde el usuario es propietario O colaborador
            $proyecto = Proyectos::with('tablas.atributos')
                ->where(function ($query) use ($id) {
                    $query->where('users_id', Auth::id()) // Es propietario
                        ->orWhereHas('invitacions', function ($subQuery) { // O es colaborador
                            $subQuery->where('users_id', Auth::id())
                                ->where('estado', true);
                        });
                })
                ->findOrFail($id);

            $sqlCompleto = $proyecto->tablas
                ->map(function ($tabla) {
                    // Usar sql_descripcion si existe, sino generar dinámicamente
                    if (!empty($tabla->sql_descripcion)) {
                        return $tabla->sql_descripcion;
                    }

                    // Generar SQL dinámicamente si no hay sql_descripcion
                    $sql = "CREATE TABLE {$tabla->nombre} (\n";
                    $atributos = [];
                    foreach ($tabla->atributos as $attr) {
                        $nullable = $attr->nullable ? '' : ' NOT NULL';
                        $atributos[] = "    {$attr->nombre} {$attr->tipo_dato}{$nullable}";
                    }
                    if (count($atributos) > 0) {
                        $sql .= implode(",\n", $atributos);
                    } else {
                        $sql .= "    -- Sin atributos definidos";
                    }
                    $sql .= "\n);";
                    return $sql;
                })
                ->filter()
                ->implode("\n\n");

            return response()->json([
                'success' => true,
                'sql' => $sqlCompleto,
                'proyecto_id' => $proyecto->id,
                'proyecto_nombre' => $proyecto->nombre,
                'timestamp' => now()->toISOString(),
                'is_owner' => $proyecto->users_id == Auth::id(),
                'is_collaborator' => $proyecto->users_id != Auth::id()
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener SQL del proyecto: ' . $e->getMessage()
            ], 500);
        }
    }


    public function getProjectDataForSQL($id)
    {
        try {
            $proyecto = Proyectos::with([
                'tablas.atributos',
                'tablas.relacionesComoTabla1.tabla2',
                'tablas.relacionesComoTabla2.tabla1'
            ])
                ->where(function ($query) use ($id) {
                    $query->where('users_id', Auth::id())
                        ->orWhereHas('invitacions', function ($subQuery) {
                            $subQuery->where('users_id', Auth::id())
                                ->where('estado', true);
                        });
                })
                ->findOrFail($id);

            $relaciones = Relacions::with(['tabla1', 'tabla2'])
                ->whereHas('tabla1', fn($q) => $q->where('proyectos_id', $id))
                ->orWhereHas('tabla2', fn($q) => $q->where('proyectos_id', $id))
                ->get()
                ->map(fn($rel) => [
                    'id' => $rel->id,
                    'tabla1_id' => $rel->tabla1->id,
                    'tabla1_nombre' => $rel->tabla1->nombre,
                    'carnalidad_tabla1' => $rel->carnalidad_tabla1,
                    'tabla2_id' => $rel->tabla2->id,
                    'tabla2_nombre' => $rel->tabla2->nombre,
                    'carnalidad_tabla2' => $rel->carnalidad_tabla2,
                ]);

            $tablas = $proyecto->tablas->map(function ($tabla) {
                return [
                    'id' => $tabla->id,
                    'nombre' => $tabla->nombre,
                    'sql_descripcion' => $tabla->sql_descripcion,
                    'atributos' => $tabla->atributos
                        ->filter(function ($attr) {
                            $palabrasReservadas = [
                                'primary',
                                'foreign',
                                'on',
                                'key',
                                'cascade',
                                'delete',
                                'update',
                                'constraint',
                                'references',
                                'not',
                                'null',
                                'unique',
                                'index',
                                'auto_increment'
                            ];

                            $nombre = strtolower(trim($attr->nombre));

                            if (in_array($nombre, $palabrasReservadas)) {
                                return false;
                            }

                            if (strpos($nombre, '(') !== false || strpos($nombre, ')') !== false) {
                                return false;
                            }

                            if (strpos($nombre, 'key') !== false) {
                                return false;
                            }

                            if (strpos($nombre, 'references') !== false) {
                                return false;
                            }

                            if (strpos($nombre, 'cascade') !== false) {
                                return false;
                            }

                            return true;
                        })
                        ->map(function ($attr) use ($tabla) {
                            $tablaReferenciada = null;

                            if ($attr->is_fk) {
                                $sql = $tabla->sql_descripcion ?? '';

                                $pattern = '/foreign\s+key\s*\(\s*' . preg_quote($attr->nombre, '/') . '\s*\)\s*references\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/i';

                                if (preg_match($pattern, $sql, $matches)) {
                                    $tablaReferenciada = trim($matches[1]);
                                }
                            }

                            return [
                                'id' => $attr->id,
                                'nombre' => $attr->nombre,
                                'tipo_dato' => $attr->tipo_dato,
                                'is_nulo' => (bool)$attr->is_nulo,
                                'is_pk' => (bool)$attr->is_pk,
                                'is_fk' => (bool)$attr->is_fk,
                                'tabla_referenciada' => $tablaReferenciada,
                                'tablaReferenciada' => $tablaReferenciada 
                            ];
                        })
                        ->values(),
                ];
            });

            $datos = [
                'id' => $proyecto->id,
                'nombre' => $proyecto->nombre,
                'tablas' => $tablas,
                'relaciones' => $relaciones
            ];

            return response()->json([
                'success' => true,
                'data' => $datos,
                'timestamp' => now()->toISOString()
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener datos del proyecto: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Invitar usuario a un proyecto
     */
    public function invitacionUser(Request $request)
    {
        // Validar los datos recibidos
        $request->validate([
            'email' => 'required|email',
            'proyecto_id' => 'required|integer|exists:proyectos,id',
            'proyecto_nombre' => 'nullable|string'
        ]);

        try {
            // Verificar que el proyecto pertenece al usuario autenticado
            $proyecto = Proyectos::where('id', $request->proyecto_id)
                ->where('users_id', Auth::id())
                ->first();

            if (!$proyecto) {
                return response()->json([
                    'success' => false,
                    'message' => 'No tienes permisos para invitar usuarios a este proyecto.'
                ], 403);
            }

            // Buscar el usuario por email
            $usuarioInvitado = User::where('email', $request->email)->first();

            if (!$usuarioInvitado) {
                return response()->json([
                    'success' => false,
                    'message' => 'No existe un usuario registrado con ese correo electrónico.'
                ], 404);
            }

            // Verificar que no sea el mismo dueño del proyecto
            if ($usuarioInvitado->id === Auth::id()) {
                return response()->json([
                    'success' => false,
                    'message' => 'No puedes invitarte a ti mismo.'
                ], 400);
            }

            // Verificar si ya existe una invitación
            $invitacionExistente = Invitacions::where('proyectos_id', $proyecto->id)
                ->where('users_id', $usuarioInvitado->id)
                ->first();

            if ($invitacionExistente) {
                if ($invitacionExistente->estado) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Este usuario ya forma parte del proyecto.'
                    ], 409);
                } else {
                    // Actualizar fecha de envío si la invitación existía pero estaba pendiente
                    $invitacionExistente->update([
                        'fecha_envio' => now()->toDateString()
                    ]);

                    return response()->json([
                        'success' => true,
                        'message' => 'Invitación reenviada exitosamente a ' . $usuarioInvitado->name . '.'
                    ]);
                }
            }

            // Crear nueva invitación
            Invitacions::create([
                'proyectos_id' => $proyecto->id,
                'users_id' => $usuarioInvitado->id,
                'fecha_envio' => now()->toDateString(),
                'estado' => false // Pendiente
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Invitación enviada exitosamente a ' . $usuarioInvitado->name . '.'
            ]);
        } catch (\Exception $e) {
            Log::error('Error al enviar invitación: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Error interno del servidor. Intenta nuevamente.'
            ], 500);
        }
    }

    /**
     * Aceptar una invitación a un proyecto
     */
    public function aceptarInvitacion($id)
    {
        try {
            // Buscar la invitación que pertenece al usuario actual y está pendiente
            $invitacion = Invitacions::with(['proyectos.users', 'proyectos.tablas.atributos'])
                ->where('id', $id)
                ->where('users_id', Auth::id())
                ->where('estado', false)
                ->first();

            if (!$invitacion) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invitación no encontrada o ya fue procesada.'
                ], 404);
            }

            // Aceptar la invitación
            $invitacion->update([
                'estado' => true,
                'updated_at' => now()
            ]);

            // Calcular estadísticas del proyecto
            $proyecto = $invitacion->proyectos;
            $totalTablas = $proyecto->tablas->count();
            $totalAtributos = $proyecto->tablas->sum(function ($tabla) {
                return $tabla->atributos->count();
            });

            return response()->json([
                'success' => true,
                'message' => 'Te has unido al proyecto "' . $proyecto->nombre . '" exitosamente.',
                'proyecto' => [
                    'id' => $proyecto->id,
                    'nombre' => $proyecto->nombre,
                    'usuario_propietario' => $proyecto->users->name ?? 'Usuario',
                    'total_tablas' => $totalTablas,
                    'total_atributos' => $totalAtributos,
                ]
            ]);
        } catch (\Exception $e) {
            Log::error('Error al aceptar invitación: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Error interno del servidor. Intenta nuevamente.'
            ], 500);
        }
    }

    /**
     * Rechazar una invitación a un proyecto
     */
    public function rechazarInvitacion($id)
    {
        try {
            // Buscar la invitación que pertenece al usuario actual y está pendiente
            $invitacion = Invitacions::with(['proyectos.users'])
                ->where('id', $id)
                ->where('users_id', Auth::id())
                ->where('estado', false)
                ->first();

            if (!$invitacion) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invitación no encontrada o ya fue procesada.'
                ], 404);
            }

            // Eliminar la invitación (rechazarla)
            $nombreProyecto = $invitacion->proyectos->nombre;
            $invitacion->delete();

            return response()->json([
                'success' => true,
                'message' => 'Invitación al proyecto "' . $nombreProyecto . '" rechazada.'
            ]);
        } catch (\Exception $e) {
            Log::error('Error al rechazar invitación: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Error interno del servidor. Intenta nuevamente.'
            ], 500);
        }
    }

    /**
     * Salir de un proyecto (eliminar la colaboración)
     */
    public function salirDelProyecto($proyectoId)
    {
        try {
            // Buscar la invitación aceptada del usuario actual para este proyecto
            $invitacion = Invitacions::with(['proyectos.users'])
                ->where('proyectos_id', $proyectoId)
                ->where('users_id', Auth::id())
                ->where('estado', true)
                ->first();

            if (!$invitacion) {
                return response()->json([
                    'success' => false,
                    'message' => 'No tienes acceso a este proyecto o ya no eres colaborador.'
                ], 404);
            }

            // Verificar que no sea el propietario del proyecto
            if ($invitacion->proyectos->users_id === Auth::id()) {
                return response()->json([
                    'success' => false,
                    'message' => 'No puedes salir de un proyecto que tú creaste. Solo puedes eliminarlo.'
                ], 403);
            }

            // Eliminar la colaboración
            $nombreProyecto = $invitacion->proyectos->nombre;
            $invitacion->delete();

            return response()->json([
                'success' => true,
                'message' => 'Has salido del proyecto "' . $nombreProyecto . '" exitosamente.'
            ]);
        } catch (\Exception $e) {
            Log::error('Error al salir del proyecto: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Error interno del servidor. Intenta nuevamente.'
            ], 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            $proyecto = Proyectos::findOrFail($id);

            // Verificar que el usuario sea el propietario del proyecto
            if ($proyecto->users_id !== Auth::id()) {
                return response()->json([
                    'success' => false,
                    'message' => 'No tienes permisos para eliminar este proyecto.'
                ], 403);
            }

            // Eliminar el proyecto y sus relaciones asociadas
            $proyecto->delete();

            return response()->json([
                'success' => true,
                'message' => 'Proyecto eliminado correctamente.'
            ]);
        } catch (\Exception $e) {
            Log::error('Error al eliminar proyecto: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Error al eliminar el proyecto.'
            ], 500);
        }
    }

    /**
     * Compartir un proyecto con otro usuario
     */
    public function compartir(Request $request)
    {
        try {
            $request->validate([
                'proyecto_id' => 'required|exists:proyectos,id',
                'email_invitado' => 'required|email'
            ]);

            $proyecto = Proyectos::findOrFail($request->proyecto_id);

            // Verificar que el usuario sea el propietario del proyecto
            if ($proyecto->users_id !== Auth::id()) {
                return response()->json([
                    'success' => false,
                    'message' => 'No tienes permisos para compartir este proyecto.'
                ], 403);
            }

            // Verificar que el usuario a invitar existe
            $usuarioInvitado = User::where('email', $request->email_invitado)->first();
            if (!$usuarioInvitado) {
                return response()->json([
                    'success' => false,
                    'message' => 'El usuario con ese email no existe.'
                ], 404);
            }

            // Verificar que no sea el mismo propietario
            if ($usuarioInvitado->id === Auth::id()) {
                return response()->json([
                    'success' => false,
                    'message' => 'No puedes invitarte a ti mismo.'
                ], 400);
            }

            // Verificar que no exista ya una invitación
            $invitacionExistente = Invitacions::where('proyectos_id', $request->proyecto_id)
                ->where('users_id', $usuarioInvitado->id)
                ->first();

            if ($invitacionExistente) {
                return response()->json([
                    'success' => false,
                    'message' => 'Ya existe una invitación para este usuario.'
                ], 409);
            }

            // Crear la invitación con acceso completo por defecto
            Invitacions::create([
                'proyectos_id' => $request->proyecto_id,
                'users_id' => $usuarioInvitado->id,
                'tipo_acceso' => 'edicion',
                'estado' => false,
                'fecha_envio' => now()
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Invitación enviada correctamente.'
            ]);
        } catch (\Exception $e) {
            Log::error('Error al compartir proyecto: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Error al enviar la invitación.'
            ], 500);
        }
    }

    /**
     * Obtener colaboradores de un proyecto
     */
    public function obtenerColaboradores(string $id)
    {
        try {
            $proyecto = Proyectos::findOrFail($id);

            // Verificar que el usuario sea el propietario del proyecto
            if ($proyecto->users_id !== Auth::id()) {
                return response()->json([
                    'success' => false,
                    'message' => 'No tienes permisos para ver los colaboradores de este proyecto.'
                ], 403);
            }

            // Obtener usuarios activos en los últimos 5 minutos
            $usuariosActivos = \App\Models\UserProjectActivity::getActiveUsers($id, 5);

            // Obtener colaboradores (invitaciones aceptadas)
            $colaboradores = Invitacions::with(['users:id,name,email'])
                ->where('proyectos_id', $id)
                ->where('estado', true)
                ->get()
                ->map(function ($invitacion) use ($usuariosActivos, $id) {
                    $esActivo = $usuariosActivos->contains($invitacion->users->id);
                    $ultimaActividad = null;

                    if (!$esActivo) {
                        // Obtener última actividad si no está activo
                        $actividad = \App\Models\UserProjectActivity::where('user_id', $invitacion->users->id)
                            ->where('project_id', $id)
                            ->first();

                        if ($actividad) {
                            $ultimaActividad = $actividad->last_activity->diffForHumans();
                        }
                    }

                    return [
                        'id' => $invitacion->users->id,
                        'name' => $invitacion->users->name,
                        'email' => $invitacion->users->email,
                        'invitacion_id' => $invitacion->id,
                        'is_active' => $esActivo,
                        'last_activity' => $ultimaActividad
                    ];
                });

            return response()->json([
                'success' => true,
                'colaboradores' => $colaboradores
            ]);
        } catch (\Exception $e) {
            Log::error('Error al obtener colaboradores: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Error al cargar colaboradores.'
            ], 500);
        }
    }

    /**
     * Eliminar colaborador de un proyecto
     */
    public function eliminarColaborador(string $id, string $colaboradorId)
    {
        try {
            $proyecto = Proyectos::findOrFail($id);

            // Verificar que el usuario sea el propietario del proyecto
            if ($proyecto->users_id !== Auth::id()) {
                return response()->json([
                    'success' => false,
                    'message' => 'No tienes permisos para eliminar colaboradores de este proyecto.'
                ], 403);
            }

            // Buscar y eliminar la invitación
            $invitacion = Invitacions::where('proyectos_id', $id)
                ->where('users_id', $colaboradorId)
                ->first();

            if (!$invitacion) {
                return response()->json([
                    'success' => false,
                    'message' => 'Colaborador no encontrado.'
                ], 404);
            }

            $nombreColaborador = $invitacion->users->name ?? 'Usuario';
            $invitacion->delete();

            return response()->json([
                'success' => true,
                'message' => 'Colaborador "' . $nombreColaborador . '" eliminado correctamente.'
            ]);
        } catch (\Exception $e) {
            Log::error('Error al eliminar colaborador: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Error al eliminar colaborador.'
            ], 500);
        }
    }
    /**
     * Descargar diagrama del proyecto
     */
    public function descargar(string $id, string $tipo)
    {
        try {
            $proyecto = Proyectos::with(['tablas.atributos', 'tablas.relacions'])
                ->findOrFail($id);

            // Verificar permisos (propietario o colaborador)
            $tieneAcceso = $proyecto->users_id === Auth::id() ||
                Invitacions::where('proyectos_id', $id)
                ->where('users_id', Auth::id())
                ->where('estado', true)
                ->exists();

            if (!$tieneAcceso) {
                return response()->json([
                    'success' => false,
                    'message' => 'No tienes permisos para descargar este proyecto.'
                ], 403);
            }

            // Por ahora, simular la descarga con una imagen placeholder
            // En el futuro aquí se implementaría la generación real del diagrama
            $imagenPlaceholder = $this->generarImagenDiagrama($proyecto, $tipo);

            return response($imagenPlaceholder, 200)
                ->header('Content-Type', 'image/png')
                ->header('Content-Disposition', 'attachment; filename="diagrama_' . $tipo . '_' . $id . '.png"');
        } catch (\Exception $e) {
            Log::error('Error al descargar diagrama: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Error al generar el diagrama.'
            ], 500);
        }
    }

    /**
     * Generar imagen placeholder del diagrama
     * En el futuro esto se reemplazará con generación real de diagramas
     */
    private function generarImagenDiagrama($proyecto, $tipo)
    {
        // Crear una imagen simple con información del proyecto
        $width = 800;
        $height = 600;

        // Crear imagen en memoria
        $image = imagecreate($width, $height);

        // Definir colores
        $background = imagecolorallocate($image, 255, 255, 255);
        $textColor = imagecolorallocate($image, 0, 0, 0);
        $headerColor = imagecolorallocate($image, 59, 130, 246);

        // Agregar texto
        $titulo = "Diagrama " . ucfirst($tipo) . ": " . $proyecto->nombre;
        imagestring($image, 5, 50, 50, $titulo, $headerColor);

        $y = 100;
        foreach ($proyecto->tablas as $index => $tabla) {
            $tablaTexto = "Tabla: " . $tabla->nombre;
            imagestring($image, 3, 50, $y, $tablaTexto, $textColor);
            $y += 30;

            foreach ($tabla->atributos->take(3) as $atributo) {
                $atributoTexto = "  - " . $atributo->nombre . " (" . $atributo->tipo_dato . ")";
                imagestring($image, 2, 70, $y, $atributoTexto, $textColor);
                $y += 20;
            }
            $y += 20;

            if ($index >= 4) {
                imagestring($image, 3, 50, $y, "... y " . ($proyecto->tablas->count() - 5) . " tablas más", $textColor);
                break;
            }
        }

        // Convertir a PNG
        ob_start();
        imagepng($image);
        $imageData = ob_get_contents();
        ob_end_clean();

        imagedestroy($image);

        return $imageData;
    }

    /**
     * Obtener la última actividad de un usuario si no está activo
     */
    private function getLastActivity($userId, $projectId, $isActive)
    {
        if ($isActive) {
            return null; // Si está activo, no necesitamos mostrar última actividad
        }

        $actividad = \App\Models\UserProjectActivity::where('user_id', $userId)
            ->where('project_id', $projectId)
            ->first();

        return $actividad ? $actividad->last_activity->diffForHumans() : 'Sin actividad registrada';
    }

    /**
     * Registrar actividad del usuario en el proyecto (mejorado)
     */
    public function registrarActividad(Request $request, $id)
    {
        try {
            // Verificar acceso al proyecto
            $proyecto = Proyectos::where(function ($query) use ($id) {
                $query->where('users_id', Auth::id())
                    ->orWhereHas('invitacions', function ($subQuery) {
                        $subQuery->where('users_id', Auth::id())
                            ->where('estado', true);
                    });
            })->findOrFail($id);

            // Obtener tipo de actividad (compatible con JSON y FormData)
            $activityType = $request->input('activity_type', 'heartbeat');

            // Log para debugging (opcional, se puede remover en producción)
            if (in_array($activityType, ['exit', 'navigate', 'inactive'])) {
                Log::info("Usuario " . Auth::id() . " registró actividad: {$activityType} en proyecto {$id}");
            }

            \App\Models\UserProjectActivity::updateActivity(
                Auth::id(),
                $id,
                $activityType
            );

            return response()->json([
                'success' => true,
                'message' => 'Actividad registrada',
                'activity_type' => $activityType
            ]);
        } catch (\Exception $e) {
            Log::error('Error al registrar actividad: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Error al registrar actividad'
            ], 500);
        }
    }

    /**
     * Obtener estado actualizado de colaboradores para AJAX
     */
    public function colaboradoresEstado($id)
    {
        try {
            // Verificar que el usuario tenga acceso al proyecto
            $proyecto = Proyectos::where(function ($query) use ($id) {
                $query->where('users_id', Auth::id())
                    ->orWhereHas('invitacions', function ($subQuery) {
                        $subQuery->where('users_id', Auth::id())
                            ->where('estado', true);
                    });
            })->findOrFail($id);

            // Obtener colaboradores con estado de actividad actualizado
            $colaboradores = $this->obtenerColaboradores($id);

            if ($colaboradores instanceof \Illuminate\Http\JsonResponse) {
                $colaboradoresData = $colaboradores->getData();
                return response()->json([
                    'success' => true,
                    'colaboradores' => $colaboradoresData->colaboradores ?? []
                ]);
            }

            return response()->json([
                'success' => true,
                'colaboradores' => []
            ]);
        } catch (\Exception $e) {
            Log::error('Error al obtener estado de colaboradores: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Error al obtener estado de colaboradores',
                'colaboradores' => []
            ], 500);
        }
    }

    /**
     * Verificar nuevas invitaciones para notificaciones en tiempo real
     */
    public function verificarNuevasInvitaciones()
    {
        try {
            // Obtener invitaciones pendientes del usuario actual
            $invitacionesPendientes = Invitacions::with(['proyectos.users', 'proyectos.tablas.atributos'])
                ->where('users_id', Auth::id())
                ->where('estado', 'pendiente')
                ->orderBy('created_at', 'desc')
                ->get();

            // Por simplicidad, devolvemos las invitaciones existentes
            // En una implementación más avanzada, podrías usar timestamps
            // para detectar solo las nuevas desde la última verificación

            return response()->json([
                'success' => true,
                'nuevas_invitaciones' => $invitacionesPendientes->take(5) // Máximo 5 para no sobrecargar
            ]);
        } catch (\Exception $e) {
            Log::error('Error al verificar nuevas invitaciones: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Error al verificar invitaciones',
                'nuevas_invitaciones' => []
            ], 500);
        }
    }

    /**
     * Verificar proyectos compartidos actuales para detectar eliminaciones
     */
    public function verificarAccesoProyectos()
    {
        try {
            // Obtener proyectos donde el usuario es colaborador (invitaciones aceptadas)
            $proyectosCompartidos = Invitacions::with([
                'proyectos.users',
                'proyectos.tablas.atributos'
            ])
                ->where('users_id', Auth::id())
                ->where('estado', true)
                ->whereHas('proyectos') // Asegurar que el proyecto aún existe
                ->get()
                ->map(function ($invitacion) {
                    $proyecto = $invitacion->proyectos;

                    return [
                        'id' => $proyecto->id,
                        'nombre' => $proyecto->nombre,
                        'usuario_propietario' => $proyecto->users->name ?? 'Usuario',
                        'total_tablas' => $proyecto->tablas->count(),
                        'total_atributos' => $proyecto->tablas->sum(function ($tabla) {
                            return $tabla->atributos->count();
                        }),
                        'created_at' => $proyecto->created_at,
                        'updated_at' => $proyecto->updated_at,
                    ];
                });

            return response()->json([
                'success' => true,
                'proyectos_compartidos' => $proyectosCompartidos
            ]);
        } catch (\Exception $e) {
            Log::error('Error al verificar acceso a proyectos: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Error al verificar proyectos',
                'proyectos_compartidos' => []
            ], 500);
        }
    }
}
