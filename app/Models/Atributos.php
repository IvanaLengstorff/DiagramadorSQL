<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Atributos extends Model
{
    protected $table = 'atributos';
    protected $fillable = ['nombre', 'tipo_dato', 'is_nulo', 'is_pk', 'is_fk', 'tablas_id'];

    protected $casts = [
        'nombre' => 'string',
        'tipo_dato' => 'string',
        'is_nulo' => 'boolean',
        'is_pk' => 'boolean',
        'is_fk' => 'boolean',
        'tablas_id' => 'integer',
    ];

    public function tablas()
    {
        return $this->belongsTo(Tablas::class, 'tablas_id');
    }
    // En Atributo.php
    public function tablaReferenciada()
    {
        return $this->belongsTo(Tablas::class, 'tabla_id_referenciada');
    }
}
