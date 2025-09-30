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
        Schema::create('atributos', function (Blueprint $table) {
            $table->id();
            $table->string('nombre');
            $table->string('tipo_dato');
            $table->boolean('is_nulo')->default(false);
            $table->boolean('is_pk')->default(false);
            $table->boolean('is_fk')->default(false);

            // FK a tabla que contiene este atributo
            $table->unsignedBigInteger('tablas_id');

            // FK a tabla referenciada (solo si es FK)
            $table->unsignedBigInteger('tabla_id_referenciada')->nullable();

            $table->foreign('tablas_id')
                ->references('id')->on('tablas')
                ->onDelete('cascade')->onUpdate('cascade');

            $table->foreign('tabla_id_referenciada')
                ->references('id')->on('tablas')
                ->onDelete('set null')->onUpdate('cascade');

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('atributos');
    }
};
