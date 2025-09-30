<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Tablas extends Model
{
    protected $table = 'tablas';
    protected $fillable = ['nombre', 'sql_descripcion', 'eje_x', 'eje_y', 'proyectos_id'];

    protected $casts = [
        'nombre' => 'string',
        'sql_descripcion' => 'string',
        'eje_x' => 'decimal:2',
        'eje_y' => 'decimal:2',
        'proyectos_id' => 'integer',
    ];

    public function proyectos()
    {
        return $this->belongsTo(Proyectos::class, 'proyectos_id');
    }

    public function atributos()
    {
        return $this->hasMany(Atributos::class, 'tablas_id');
    }

    public function relacionesComoTabla1()
    {
        return $this->hasMany(Relacions::class, 'tablas1_id');
    }
    public function relacionesComoTabla2()
    {
        return $this->hasMany(Relacions::class, 'tablas2_id');
    }
}
