<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('tablas', function (Blueprint $table) {
            $table->id();
            $table->string('nombre');
            $table->text('sql_descripcion');
            $table->decimal('eje_x', 10, 2)->nullable();
            $table->decimal('eje_y', 10, 2)->nullable();

            $table->unsignedBigInteger('proyectos_id');

            $table->foreign('proyectos_id')->references('id')->on('proyectos')->onDelete('cascade')->onUpdate('cascade');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tablas');
    }
};
