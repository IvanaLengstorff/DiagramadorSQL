<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Relacions extends Model
{
    protected $table = 'relacions';
    protected $fillable = ['tablas1_id', 'carnalidad_tabla1', 'tablas2_id', 'carnalidad_tabla2'];

    protected $casts = [
        'tablas1_id' => 'integer',
        'carnalidad_tabla1' => 'string',
        'tablas2_id' => 'integer',
        'carnalidad_tabla2' => 'string',
    ];

    public function tabla1()
    {
        return $this->belongsTo(Tablas::class, 'tablas1_id');
    }

    public function tabla2()
    {
        return $this->belongsTo(Tablas::class, 'tablas2_id');
    }
}
