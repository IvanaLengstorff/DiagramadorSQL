<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;

class OpenAIService
{
    public function generarRespuesta($mensaje)
    {
        $systemPrompt = 'Eres un experto en bases de datos SQL. Genera código SQL COMPLETO y AVANZADO.

REGLAS ESTRICTAS:
1. TODAS las tablas deben tener TODO dentro del CREATE TABLE (columnas, PRIMARY KEY, FOREIGN KEY)
2. NUNCA uses ALTER TABLE por separado
3. TODAS las foreign keys deben incluir ON DELETE CASCADE y ON UPDATE CASCADE
4. Usa tipos de datos apropiados y específicos
5. Genera SOLO código SQL, sin explicaciones
6. Nivel de detalle: AVANZADO siempre

Formato requerido para cada tabla:
CREATE TABLE nombre_tabla (
    columna1 tipo NOT NULL,
    columna2 tipo,
    PRIMARY KEY (columna1),
    FOREIGN KEY (columna_fk) REFERENCES otra_tabla(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);';

        $response = Http::withToken(env('OPENAI_API_KEY'))
            ->timeout(60)
            ->post(env('OPENAI_API_URL'), [
                'model' => 'gpt-4o-mini',
                'messages' => [
                    ['role' => 'system', 'content' => $systemPrompt],
                    ['role' => 'user', 'content' => $mensaje],
                ],
                'max_tokens' => 3000,
                'temperature' => 0.5, // Más determinístico para SQL
            ]);

        if ($response->successful()) {
            $respuesta = $response->json()['choices'][0]['message']['content'] ?? 'Sin respuesta';
            return $this->limpiarRespuestaSQL($respuesta);
        }

        return 'Error: ' . $response->body();
    }

    public function analizarImagen(UploadedFile $imagen, $promptAdicional = '')
    {
        try {
            // Convertir imagen a base64
            $imagenBase64 = base64_encode(file_get_contents($imagen->getRealPath()));
            $mimeType = $imagen->getMimeType();

            // Construir el prompt para análisis de imagen
            $promptBase = "Analiza esta imagen de un diagrama de base de datos o modelo de datos. ";
            $promptBase .= "Genera el código SQL CREATE TABLE correspondiente con NIVEL AVANZADO de detalle. ";
            $promptBase .= "\n\nREQUISITOS OBLIGATORIOS:\n";
            $promptBase .= "1. TODAS las tablas deben incluir DENTRO del CREATE TABLE: columnas, PRIMARY KEY, FOREIGN KEY\n";
            $promptBase .= "2. NO uses ALTER TABLE por separado\n";
            $promptBase .= "3. Todas las foreign keys deben incluir ON DELETE CASCADE y ON UPDATE CASCADE\n";
            $promptBase .= "4. Genera SOLO el código SQL sin explicaciones\n";

            if (!empty($promptAdicional)) {
                $promptBase .= "\n\nInstrucciones adicionales: " . $promptAdicional;
            }

            // Llamar a OpenAI Vision API
            $response = Http::withToken(env('OPENAI_API_KEY'))
                ->timeout(120)
                ->post(env('OPENAI_API_URL'), [
                    'model' => 'gpt-4o',
                    'messages' => [
                        [
                            'role' => 'system',
                            'content' => 'Eres un experto en bases de datos SQL y análisis de diagramas. Genera código SQL COMPLETO con TODAS las constraints dentro de cada CREATE TABLE. NUNCA uses ALTER TABLE.'
                        ],
                        [
                            'role' => 'user',
                            'content' => [
                                [
                                    'type' => 'text',
                                    'text' => $promptBase
                                ],
                                [
                                    'type' => 'image_url',
                                    'image_url' => [
                                        'url' => "data:{$mimeType};base64,{$imagenBase64}",
                                        'detail' => 'high'
                                    ]
                                ]
                            ]
                        ]
                    ],
                    'max_tokens' => 4000,
                    'temperature' => 0.5,
                ]);

            if ($response->successful()) {
                $respuesta = $response->json()['choices'][0]['message']['content'] ?? 'Sin respuesta';
                return $this->limpiarRespuestaSQL($respuesta);
            }

            Log::error('Error en API OpenAI Vision: ' . $response->body());
            return 'Error al analizar la imagen: ' . $response->status();

        } catch (\Exception $e) {
            Log::error('Excepción al analizar imagen: ' . $e->getMessage());
            return 'Error al procesar la imagen: ' . $e->getMessage();
        }
    }

    public function analizarMultiplesImagenes(array $imagenes, $promptAdicional = '')
    {
        try {
            $contenidoImagenes = [];

            // Procesar todas las imágenes
            foreach ($imagenes as $imagen) {
                $imagenBase64 = base64_encode(file_get_contents($imagen->getRealPath()));
                $mimeType = $imagen->getMimeType();

                $contenidoImagenes[] = [
                    'type' => 'image_url',
                    'image_url' => [
                        'url' => "data:{$mimeType};base64,{$imagenBase64}",
                        'detail' => 'high'
                    ]
                ];
            }

            // Construir el prompt
            $promptBase = "Analiza estas " . count($imagenes) . " imágenes de diagramas de base de datos. ";
            $promptBase .= "Genera el código SQL CREATE TABLE completo con NIVEL AVANZADO de detalle. ";
            $promptBase .= "\n\nREQUISITOS OBLIGATORIOS:\n";
            $promptBase .= "1. TODAS las tablas deben incluir DENTRO del CREATE TABLE: columnas, PRIMARY KEY, FOREIGN KEY\n";
            $promptBase .= "2. NO uses ALTER TABLE por separado\n";
            $promptBase .= "3. Todas las foreign keys deben incluir ON DELETE CASCADE y ON UPDATE CASCADE\n";
            $promptBase .= "4. Integra todas las imágenes en un modelo coherente\n";
            $promptBase .= "5. Genera SOLO el código SQL sin explicaciones\n";

            if (!empty($promptAdicional)) {
                $promptBase .= "\n\nInstrucciones adicionales: " . $promptAdicional;
            }

            // Preparar el contenido del mensaje
            $messageContent = [
                [
                    'type' => 'text',
                    'text' => $promptBase
                ]
            ];

            // Agregar todas las imágenes
            $messageContent = array_merge($messageContent, $contenidoImagenes);

            // Llamar a OpenAI Vision API
            $response = Http::withToken(env('OPENAI_API_KEY'))
                ->timeout(180) // Mayor timeout para múltiples imágenes
                ->post(env('OPENAI_API_URL'), [
                    'model' => 'gpt-4o',
                    'messages' => [
                        [
                            'role' => 'system',
                            'content' => 'Eres un experto en bases de datos SQL y análisis de diagramas. Genera código SQL COMPLETO con TODAS las constraints dentro de cada CREATE TABLE. NUNCA uses ALTER TABLE.'
                        ],
                        [
                            'role' => 'user',
                            'content' => $messageContent
                        ]
                    ],
                    'max_tokens' => 4000,
                    'temperature' => 0.5,
                ]);

            if ($response->successful()) {
                $respuesta = $response->json()['choices'][0]['message']['content'] ?? 'Sin respuesta';
                return $this->limpiarRespuestaSQL($respuesta);
            }

            Log::error('Error en API OpenAI Vision (múltiples): ' . $response->body());
            return 'Error al analizar las imágenes: ' . $response->status();

        } catch (\Exception $e) {
            Log::error('Excepción al analizar múltiples imágenes: ' . $e->getMessage());
            return 'Error al procesar las imágenes: ' . $e->getMessage();
        }
    }

    /**
     * Limpia la respuesta de la IA para extraer solo código SQL
     */
    private function limpiarRespuestaSQL($respuesta)
    {
        $respuesta = preg_replace('/```sql\n?/i', '', $respuesta);
        $respuesta = preg_replace('/```\n?/', '', $respuesta);

        if (strpos($respuesta, 'CREATE TABLE') !== false) {
            $respuesta = substr($respuesta, strpos($respuesta, 'CREATE TABLE'));
        }

        return trim($respuesta);
    }
}
