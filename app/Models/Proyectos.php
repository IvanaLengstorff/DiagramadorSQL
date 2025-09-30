<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Proyectos extends Model
{
    protected $table = 'proyectos';
    protected $fillable = ['nombre', 'users_id'];

    protected $casts = [
        'nombre' => 'string',
        'users_id' => 'integer',
    ];

    public function users()
    {
        return $this->belongsTo(User::class, 'users_id');
    }

    public function invitacions()
    {
        return $this->hasMany(Invitacions::class, 'proyectos_id');
    }

    public function tablas()
    {
        return $this->hasMany(Tablas::class, 'proyectos_id');
    }


}
