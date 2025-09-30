<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Invitacions extends Model
{
    protected $table = 'invitacions';
    protected $fillable = ['proyectos_id', 'users_id', 'fecha_envio', 'estado'];

    protected $casts = [
        'proyectos_id' => 'integer',
        'users_id' => 'integer',
        'fecha_envio' => 'date',
        'estado' => 'boolean',
    ];

    public function proyectos()
    {
        return $this->belongsTo(Proyectos::class, 'proyectos_id');
    }

    public function users()
    {
        return $this->belongsTo(User::class, 'users_id');
    }
}
