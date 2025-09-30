import { generarPostmanCollectionJson } from './utils.js';

document.getElementById('btn-exportar-postman').addEventListener('click', () => {
    const proyecto = window.proyectoData;
    const opciones = {};

    const postmanJson = generarPostmanCollectionJson(proyecto, opciones);

    // Descargar el archivo JSON
    const blob = new Blob([postmanJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${proyecto.nombre || 'coleccion'}.postman_collection.json`;
    a.click();
    URL.revokeObjectURL(url);
});
