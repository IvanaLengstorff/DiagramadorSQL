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
        Schema::create('relacions', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('tablas1_id');
            $table->string('carnalidad_tabla1')->nullable();
            $table->unsignedBigInteger('tablas2_id');
            $table->string('carnalidad_tabla2')->nullable();

            $table->foreign('tablas1_id')->references('id')->on('tablas')->onDelete('cascade')->onUpdate('cascade');
            $table->foreign('tablas2_id')->references('id')->on('tablas')->onDelete('cascade')->onUpdate('cascade');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('relacions');
    }
};
