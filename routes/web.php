<?php

use App\Http\Controllers\DiagramadorController;
use App\Livewire\Settings\Appearance;
use App\Livewire\Settings\Password;
use App\Livewire\Settings\Profile;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\OpenAIController;

Route::get('/', function () {
    return view('welcome');
})->name('home');

Route::get('dashboard', [DiagramadorController::class, 'dashboard'])
    ->middleware(['auth', 'verified'])
    ->name('dashboard');

Route::middleware(['auth'])->group(function () {
    Route::redirect('settings', 'settings/profile');

    Route::get('settings/profile', Profile::class)->name('settings.profile');
    Route::get('settings/password', Password::class)->name('settings.password');
    Route::get('settings/appearance', Appearance::class)->name('settings.appearance');


    Route::prefix('diagramador')->name('diagramador.')->controller(DiagramadorController::class)->group(function () {
        Route::get('/', 'index')->name('index');
        Route::get('/filtrar', 'index')->name('filtrar');
        Route::get('/{id}/detalles', 'detalles')->name('detalles');
        Route::get('/export/{tipo}', 'exportar')->name('exportar');


        Route::get('/create', 'create')->name('create');
        Route::get('/create/{id}', 'create')->name('create.edit');
        Route::get('/proyecto/{id}/sql', 'getProjectSQL')->name('project.sql');
        Route::get('/proyecto/{id}/datos-sql', 'getProjectDataForSQL')->name('project.data.sql');

        Route::get('/{id}/editar', 'edit')->name('edit');
        Route::delete('/{id}', 'destroy')->name('destroy');
        Route::post('/', 'store')->name('store');
        Route::put('/{id}', 'update')->name('update');
        Route::post('/invitaciones', 'invitacionUser')->name('invitaciones.store');
        Route::get('/invitaciones/verificar', 'verificarNuevasInvitaciones')->name('invitaciones.verificar');
        Route::get('/proyectos/verificar-acceso', 'verificarAccesoProyectos')->name('proyectos.verificar-acceso');
        Route::post('/invitaciones/{id}/aceptar', 'aceptarInvitacion')->name('invitaciones.aceptar');
        Route::post('/invitaciones/{id}/rechazar', 'rechazarInvitacion')->name('invitaciones.rechazar');
        Route::post('/proyectos/{id}/salir', 'salirDelProyecto')->name('proyectos.salir');

        Route::get('/compartidos', 'proyectosCompartidos')->name('compartidos');
        Route::post('/compartir', 'compartir')->name('compartir');
        Route::get('/descargar/{id}/{tipo}', 'descargar')->name('descargar');
        Route::get('/{id}/colaboradores', 'obtenerColaboradores')->name('colaboradores');
        Route::delete('/{id}/colaborador/{colaboradorId}', 'eliminarColaborador')->name('colaborador.eliminar');
        Route::post('/{id}/actividad', 'registrarActividad')->name('actividad');
        Route::get('/{id}/colaboradores-estado', 'colaboradoresEstado')->name('colaboradores.estado');
    });

    Route::post('/gpt', [OpenAIController::class, 'preguntar']);

});

require __DIR__.'/auth.php';
