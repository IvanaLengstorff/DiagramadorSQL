<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class UserProjectActivity extends Model
{
    use HasFactory;

    protected $table = 'user_project_activity';

    protected $fillable = [
        'user_id',
        'project_id',
        'last_activity',
        'activity_type'
    ];

    protected $casts = [
        'last_activity' => 'datetime'
    ];

    /**
     * Relación con User
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Relación con Proyectos
     */
    public function project()
    {
        return $this->belongsTo(Proyectos::class, 'project_id');
    }

    /**
     * Actualizar o crear actividad del usuario (mejorado)
     */
    public static function updateActivity($userId, $projectId, $activityType = 'view')
    {
        // Tipos de actividad que indican que el usuario salió o está inactivo
        $inactiveTypes = ['exit', 'navigate', 'inactive', 'leave'];

        // Si es un tipo que indica salida/inactividad, actualizar sin cambiar timestamp reciente
        if (in_array($activityType, $inactiveTypes)) {
            return self::updateOrCreate(
                [
                    'user_id' => $userId,
                    'project_id' => $projectId
                ],
                [
                    'last_activity' => now()->subMinutes(10), // Marca como inactivo hace 10 minutos
                    'activity_type' => $activityType
                ]
            );
        }

        // Para actividad normal, actualizar con timestamp actual
        return self::updateOrCreate(
            [
                'user_id' => $userId,
                'project_id' => $projectId
            ],
            [
                'last_activity' => now(),
                'activity_type' => $activityType
            ]
        );
    }

    /**
     * Obtener usuarios activos (últimos 2 minutos para mayor precisión)
     */
    public static function getActiveUsers($projectId, $minutesAgo = 2)
    {
        return self::where('project_id', $projectId)
            ->where('last_activity', '>=', now()->subMinutes($minutesAgo))
            ->whereNotIn('activity_type', ['exit', 'navigate', 'inactive', 'leave'])
            ->pluck('user_id');
    }

    /**
     * Verificar si un usuario está activo (mejorado)
     */
    public static function isUserActive($userId, $projectId, $minutesAgo = 2)
    {
        $activity = self::where('user_id', $userId)
            ->where('project_id', $projectId)
            ->first();

        if (!$activity) {
            return false;
        }

        // Si el último tipo de actividad indica salida/inactividad, está inactivo
        if (in_array($activity->activity_type, ['exit', 'navigate', 'inactive', 'leave'])) {
            return false;
        }

        // Si la última actividad fue hace más de X minutos, está inactivo
        return $activity->last_activity >= now()->subMinutes($minutesAgo);
    }
}
