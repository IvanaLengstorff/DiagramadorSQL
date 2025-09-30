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
        Schema::create('user_project_activity', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('project_id')->references('id')->on('proyectos')->onDelete('cascade');
            $table->timestamp('last_activity')->useCurrent();
            $table->enum('activity_type', [
                'view', 'edit', 'heartbeat', 'activity',
                'leave', 'return', 'navigate', 'exit', 'inactive'
            ])->default('view');
            $table->timestamps();

            // Índice único por usuario y proyecto para evitar duplicados
            $table->unique(['user_id', 'project_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('user_project_activity');
    }
};
