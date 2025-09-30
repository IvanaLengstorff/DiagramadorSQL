<?php

namespace App\Http\Controllers;

use App\Services\OpenAIService;
use Illuminate\Http\Request;

class OpenAIController extends Controller
{
    protected $openAI;

    public function __construct(OpenAIService $openAI)
    {
        $this->openAI = $openAI;
    }

    public function preguntar(Request $request)
    {
        try {
            if ($request->has('multiples_imagenes') && $request->hasFile('imagenes')) {
                $imagenes = $request->file('imagenes');
                $promptAdicional = $request->input('prompt_adicional', '');

                $request->validate([
                    'imagenes.*' => 'required|image|mimes:jpeg,png,jpg,gif|max:10240', // 10MB máx c/u
                ]);

                $respuesta = $this->openAI->analizarMultiplesImagenes($imagenes, $promptAdicional);
            }
            elseif ($request->hasFile('imagen')) {
                $imagen = $request->file('imagen');
                $promptAdicional = $request->input('prompt_adicional', '');

                // Validar imagen
                $request->validate([
                    'imagen' => 'required|image|mimes:jpeg,png,jpg,gif|max:10240', // 10MB máx
                ]);

                $respuesta = $this->openAI->analizarImagen($imagen, $promptAdicional);
            }
            else {
                $pregunta = $request->input('mensaje', 'Hola, dame un ejemplo en Laravel 12.');
                $respuesta = $this->openAI->generarRespuesta($pregunta);
            }

            return response()->json([
                'pregunta' => $request->input('mensaje') ?? 'Análisis de imagen(es)',
                'respuesta' => $respuesta,
                'success' => true
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage(),
                'success' => false
            ], 500);
        }
    }
}
