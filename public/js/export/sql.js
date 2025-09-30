
/**
 * Exportar diagrama como SQL
 * @param {Object} opciones
 * @param {string} opciones.proyectoId
 * @param {string} opciones.nombreArchivo
 */
window.exportarDiagramaSQL = function(opciones) {
    console.log('Iniciando exportación SQL con opciones:', opciones);

    if (!opciones) {
        console.error('No se recibieron opciones para la exportación SQL');
        mostrarNotificacionError('No se recibieron opciones para la exportación SQL');
        return;
    }

    let proyectoId = opciones.proyectoId || opciones.proyecto_id || opciones.id;

    if (!proyectoId && window.proyecto) {
        proyectoId = window.proyecto.id;
        console.log('Obteniendo proyecto ID desde contexto global:', proyectoId);
    }

    if (!proyectoId) {
        const urlParts = window.location.pathname.split('/');
        const createIndex = urlParts.indexOf('create');
        if (createIndex !== -1 && urlParts[createIndex + 1]) {
            proyectoId = urlParts[createIndex + 1];
            console.log('Obteniendo proyecto ID desde URL:', proyectoId);
        }
    }

    console.log('ID del proyecto final:', proyectoId, typeof proyectoId);

    if (!proyectoId) {
        console.error('ID del proyecto es requerido para la exportación SQL');
        console.log('Opciones recibidas:', JSON.stringify(opciones, null, 2));
        console.log('Contexto global proyecto:', window.proyecto);
        console.log('URL actual:', window.location.pathname);
        mostrarNotificacionError('ID del proyecto es requerido para la exportación SQL');
        return;
    }

    const loadingIndicator = mostrarIndicadorCarga('Generando archivo SQL...');

    fetch(`/diagramador/proyecto/${proyectoId}/sql`)
        .then(response => {
            if (!response.ok) {
                throw new Error(`Error HTTP: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            if (data.success) {
                console.log('Datos del proyecto obtenidos exitosamente:', data);
                generarArchivoSQL(data, opciones.nombreArchivo || `${data.proyecto_nombre}.sql`);
                mostrarNotificacionExito('Archivo SQL exportado exitosamente');
            } else {
                throw new Error(data.message || 'Error al obtener datos del proyecto');
            }
        })
        .catch(error => {
            console.error('Error al exportar SQL:', error);
            mostrarNotificacionError('Error al exportar SQL: ' + error.message);
        })
        .finally(() => {
            ocultarIndicadorCarga(loadingIndicator);
        });
};

/**
 * Generar y descargar archivo SQL
 * @param {Object} data
 * @param {string} nombreArchivo
 */
function generarArchivoSQL(data, nombreArchivo) {
    try {
        // Obtener datos detallados del proyecto para generar SQL completo
        obtenerDatosCompletosProyecto(data.proyecto_id)
            .then(datosCompletos => {
                const sqlCompleto = construirSQLCompleto(datosCompletos);
                descargarArchivoSQL(sqlCompleto, nombreArchivo);
            })
            .catch(error => {
                console.error('Error al obtener datos completos:', error);
                descargarArchivoSQL(data.sql, nombreArchivo);
            });
    } catch (error) {
        console.error('Error al generar archivo SQL:', error);
        throw error;
    }
}

/**
 *
 * @param {string} proyectoId
 * @returns {Promise}
 */
function obtenerDatosCompletosProyecto(proyectoId) {
    return new Promise((resolve, reject) => {
        // Verificar si tenemos datos en el contexto global del diagrama
        if (window.proyecto && window.proyecto.id == proyectoId) {
            console.log('Usando datos del proyecto desde contexto global');
            resolve(window.proyecto);
            return;
        }

        // Obtener datos completos desde la nueva ruta
        fetch(`/diagramador/proyecto/${proyectoId}/datos-sql`)
            .then(response => {
                if (!response.ok) {
                    throw new Error(`Error al obtener datos completos: ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                if (data.success) {
                    console.log('Datos completos obtenidos exitosamente:', data);
                    resolve(data.data);
                } else {
                    reject(data.message || 'Error al obtener datos completos');
                }
            })
            .catch(error => {
                reject(error);
            });
    });
}

/**
 * Obtener el nombre del usuario actualmente autenticado
 * @returns {string}
 */
function obtenerNombreUsuarioActual() {
    try {
        if (typeof window.usuario !== 'undefined' && window.usuario.name) {
            return window.usuario.name;
        }

        if (typeof window.auth !== 'undefined' && window.auth.user && window.auth.user.name) {
            return window.auth.user.name;
        }

        const userMeta = document.querySelector('meta[name="user-name"]');
        if (userMeta && userMeta.content) {
            return userMeta.content;
        }

        const userElement = document.querySelector('[data-user-name]');
        if (userElement && userElement.getAttribute('data-user-name')) {
            return userElement.getAttribute('data-user-name');
        }

        const userDropdown = document.querySelector('.user-name, .username, [class*="user"]');
        if (userDropdown && userDropdown.textContent && userDropdown.textContent.trim()) {
            return userDropdown.textContent.trim();
        }

        console.warn('No se pudo obtener el nombre del usuario autenticado');
        return 'Usuario';

    } catch (error) {
        console.error('Error al obtener nombre del usuario:', error);
        return 'Usuario';
    }
}

/**
 * Construir SQL completo con tablas, atributos y relaciones
 * @param {Object} proyecto
 * @returns {string}
 */
function construirSQLCompleto(proyecto) {
    const nombreUsuario = obtenerNombreUsuarioActual();

    let sql = `----------------------------------------------------\n`;
    sql += `-- Archivo SQL generado por: ${nombreUsuario}\n`;
    sql += `-- Proyecto: ${proyecto.nombre}\n`;
    sql += `-- Fecha de generación: ${new Date().toLocaleString('es-ES')}\n`;
    sql += `-- Total de tablas: ${proyecto.tablas ? proyecto.tablas.length : 0}\n\n`;
    sql += `----------------------------------------------------\n\n`;
    // Crear base de datos
    const nombreDB = proyecto.nombre.replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase();
    sql += `CREATE DATABASE ${nombreDB};\nUSE ${nombreDB};\n\n`;

    if (proyecto.tablas && proyecto.tablas.length > 0) {
        // Ordenar tablas por dependencias FK usando ordenamiento topológico
        const tablasOrdenadas = ordenarTablasPorDependencias(proyecto.tablas, proyecto.relaciones || []);
        console.log('Orden de creación de tablas:', tablasOrdenadas.map(t => t.nombre));

        tablasOrdenadas.forEach((tabla) => {
            sql += generarSQLTablaConFK(tabla, proyecto.relaciones || []);
            sql += '\n';
        });

    } else {
        sql += `-- No hay tablas definidas en este proyecto\n`;
    }

    return sql;
}

/**
 * Ordenar tablas por dependencias de FK
 * @param {Array} tablas
 * @param {Array} relaciones
 * @returns {Array}
 */
function ordenarTablasPorDependencias(tablas, relaciones) {
    console.log('Iniciando ordenamiento topológico de tablas');
    console.log('Tablas disponibles:', tablas.map(t => t.nombre));
    console.log('Relaciones disponibles:', relaciones);

    // Crear mapa de tablas por nombre para acceso rápido
    const tablasPorNombre = {};
    tablas.forEach(tabla => {
        tablasPorNombre[tabla.nombre] = tabla;
    });

    // Crear grafo de dependencias
    const dependencias = {};
    const dependientes = {};

    tablas.forEach(tabla => {
        dependencias[tabla.nombre] = [];
        dependientes[tabla.nombre] = [];
    });

    // Analizar relaciones explícitas para crear dependencias
    if (relaciones && relaciones.length > 0) {
        relaciones.forEach(relacion => {

            if (relacion.tabla1_nombre && relacion.tabla2_nombre &&
                tablasPorNombre[relacion.tabla1_nombre] &&
                tablasPorNombre[relacion.tabla2_nombre] &&
                relacion.tabla1_nombre !== relacion.tabla2_nombre) {

                // Verificar qué tabla tiene realmente la FK
                const tabla1 = tablasPorNombre[relacion.tabla1_nombre];
                const tabla2 = tablasPorNombre[relacion.tabla2_nombre];

                let tablaDependiente = null;
                let tablaReferenciada = null;

                // Buscar cuál tabla tiene FK que apunta a la otra
                if (tabla1.atributos && tabla1.atributos.some(attr => attr.is_fk)) {
                    tablaDependiente = relacion.tabla1_nombre;
                    tablaReferenciada = relacion.tabla2_nombre;
                } else if (tabla2.atributos && tabla2.atributos.some(attr => attr.is_fk)) {
                    tablaDependiente = relacion.tabla2_nombre;
                    tablaReferenciada = relacion.tabla1_nombre;
                } else {
                    tablaDependiente = relacion.tabla2_nombre;
                    tablaReferenciada = relacion.tabla1_nombre;
                }

                if (!dependencias[tablaDependiente].includes(tablaReferenciada)) {
                    dependencias[tablaDependiente].push(tablaReferenciada);
                    dependientes[tablaReferenciada].push(tablaDependiente);
                    console.log(`${tablaDependiente} depende de ${tablaReferenciada} (relación explícita)`);
                }
            }
        });
    }

    // Si no hay relaciones explícitas suficientes, analizar FKs marcadas
    tablas.forEach(tabla => {
        if (tabla.atributos) {
            tabla.atributos.forEach(atributo => {
                if (atributo.is_fk) {
                    console.log(`FK detectada en ${tabla.nombre}.${atributo.nombre} - requiere relación explícita para ordenamiento correcto`);
                }
            });
        }
    });



    // Algoritmo de ordenamiento topológico (Kahn's algorithm)
    const resultado = [];
    const gradoEntrada = {};

    tablas.forEach(tabla => {
        gradoEntrada[tabla.nombre] = dependencias[tabla.nombre].length;
    });

    const cola = [];
    tablas.forEach(tabla => {
        if (gradoEntrada[tabla.nombre] === 0) {
            cola.push(tabla);
            console.log(`${tabla.nombre} no tiene dependencias, se puede crear primero`);
        }
    });

    while (cola.length > 0) {
        const tablaActual = cola.shift();
        resultado.push(tablaActual);

        console.log(`Agregando ${tablaActual.nombre} al orden de creación`);

        dependientes[tablaActual.nombre].forEach(nombreTablaDependiente => {
            gradoEntrada[nombreTablaDependiente]--;
            console.log(`${nombreTablaDependiente} ahora tiene ${gradoEntrada[nombreTablaDependiente]} dependencias restantes`);

            if (gradoEntrada[nombreTablaDependiente] === 0) {
                const tablaDependiente = tablasPorNombre[nombreTablaDependiente];
                if (tablaDependiente) {
                    cola.push(tablaDependiente);
                    console.log(`${nombreTablaDependiente} ya no tiene dependencias, agregándola a la cola`);
                }
            }
        });
    }

    if (resultado.length !== tablas.length) {
        console.warn('Posible dependencia circular detectada, agregando tablas restantes al final');
        const tablasRestantes = tablas.filter(tabla =>
            !resultado.some(r => r.nombre === tabla.nombre)
        );
        resultado.push(...tablasRestantes);
    }

    console.log('Ordenamiento topológico completado');
    console.log('Orden final:', resultado.map(t => t.nombre));    return resultado;
}

/**
 * Generar SQL para una tabla con FK incluidas en el CREATE TABLE
 * @param {Object} tabla
 * @param {Array} relaciones
 * @returns {string}
 */
function generarSQLTablaConFK(tabla, relaciones) {
    if (tabla.sql_descripcion && tabla.sql_descripcion.trim() !== '') {
        return tabla.sql_descripcion + '\n';
    }

    let sql = `CREATE TABLE ${tabla.nombre} (\n`;

    if (tabla.atributos && tabla.atributos.length > 0) {
        const atributosOrdenados = tabla.atributos.sort((a, b) => {
            if (a.is_pk && !b.is_pk) return -1;
            if (!a.is_pk && b.is_pk) return 1;
            return a.nombre.localeCompare(b.nombre);
        });

        const lineasSQL = [];

        atributosOrdenados.forEach((atributo) => {
            let tipoSQL = mapearTipoDato(atributo.tipo_dato);
            let linea = `    ${atributo.nombre} ${tipoSQL}`;

            if (!atributo.is_nulo) {
                linea += ' not null';
            }

            lineasSQL.push(linea);
        });

        const primaryKeys = atributosOrdenados.filter(attr => attr.is_pk);
        if (primaryKeys.length > 0) {
            const pkNames = primaryKeys.map(pk => pk.nombre).join(', ');
            lineasSQL.push(`    PRIMARY KEY (${pkNames})`);
        }

        const foreignKeys = atributosOrdenados.filter(attr => attr.is_fk);
        foreignKeys.forEach(fk => {
            const relacion = relaciones.find(rel =>
                (rel.tabla2_nombre === tabla.nombre) ||
                (rel.tabla1_nombre === tabla.nombre)
            );

            if (relacion) {
                const tablaRef = relacion.tabla1_nombre === tabla.nombre ?
                               relacion.tabla2_nombre : relacion.tabla1_nombre;

                let colRef = 'id';
                if (fk.nombre === 'cod' || fk.nombre.includes('cod')) {
                    colRef = 'cod';
                }

                lineasSQL.push(`    FOREIGN KEY (${fk.nombre}) REFERENCES ${tablaRef}(${colRef})`);
                lineasSQL.push(`        ON DELETE CASCADE`);
                lineasSQL.push(`        ON UPDATE CASCADE`);
            }
        });

        sql += lineasSQL.join(',\n');
    } else {
        sql += `    -- Sin atributos definidos`;
    }

    sql += `\n);`;

    return sql;
}

/**
 * Limpiar SQL existente de Foreign Keys
 * @param {string} sqlOriginal
 * @returns {string}
 */
function limpiarSQLDeFK(sqlOriginal) {
    let lineas = sqlOriginal.split('\n');
    let lineasLimpias = [];
    let dentroDeFK = false;

    for (let linea of lineas) {
        const lineaTrim = linea.trim();

        if (lineaTrim.includes('FOREIGN KEY') || lineaTrim.includes('REFERENCES')) {
            dentroDeFK = true;
            continue;
        }

        if (dentroDeFK && (lineaTrim.includes('CASCADE') || lineaTrim.endsWith(','))) {
            dentroDeFK = false;
            continue;
        }

        if (!dentroDeFK) {
            lineasLimpias.push(linea);
        }
    }

    return lineasLimpias.join('\n').replace(/,\s*\n\s*\);/g, '\n);').trim();
}

/**
 * Mapear tipos de datos del modal al formato SQL correcto
 * @param {string} tipoDato
 * @returns {string}
 */
function mapearTipoDato(tipoDato) {
    // Mapeo basado en los tipos del modal_agregar_tabla.js (en minúsculas)
    switch (tipoDato?.toLowerCase()) {
        case 'integer':
        case 'int':
            return 'int';
        case 'string':
        case 'varchar':
            return 'varchar(250)';
        case 'text':
            return 'text';
        case 'float':
            return 'float';
        case 'date':
            return 'date';
        case 'time':
            return 'time';
        case 'datetime':
            return 'datetime';
        case 'boolean':
        case 'bool':
            return 'boolean';
        case 'decimal':
            return 'decimal(10,2)';
        default:
            console.warn(`Tipo de dato no reconocido: ${tipoDato}, usando como está`);
            return tipoDato || 'varchar(255)';
    }
}

/**
 * Generar SQL para una tabla individual
 * @param {Object} tabla
 * @param {number} indice
 * @returns {string}
 */
function generarSQLTabla(tabla, indice) {
    let sql = `-- ${indice}. Tabla: ${tabla.nombre}\n`;

    if (tabla.sql_descripcion && tabla.sql_descripcion.trim() !== '') {
        let sqlLimpio = limpiarSQLDeFK(tabla.sql_descripcion);
        sql += sqlLimpio;
        sql += '\n';
        return sql;
    }

    sql += `CREATE TABLE ${tabla.nombre} (\n`;

    if (tabla.atributos && tabla.atributos.length > 0) {
        const atributosOrdenados = tabla.atributos.sort((a, b) => {
            if (a.is_pk && !b.is_pk) return -1;
            if (!a.is_pk && b.is_pk) return 1;
            return a.nombre.localeCompare(b.nombre);
        });

        const lineasAtributos = [];

        atributosOrdenados.forEach((atributo, index) => {
            let tipoSQL = mapearTipoDato(atributo.tipo_dato);
            let linea = `    ${atributo.nombre} ${tipoSQL}`;

            if (!atributo.is_nulo) {
                linea += ' NOT NULL';
            }

            let comentarios = [];
            if (atributo.is_pk) {
                comentarios.push('PK');
            }
            if (atributo.is_fk) {
                comentarios.push('FK');
            }

            if (comentarios.length > 0) {
                linea += ` -- ${comentarios.join(', ')}`;
            }

            lineasAtributos.push(linea);
        });

        sql += lineasAtributos.join(',\n');

        const primaryKeys = atributosOrdenados.filter(attr => attr.is_pk);
        if (primaryKeys.length > 0) {
            const pkNames = primaryKeys.map(pk => pk.nombre).join(', ');
            sql += `,\n    CONSTRAINT PK_${tabla.nombre} PRIMARY KEY (${pkNames})`;
        }

    } else {
        sql += `    -- Sin atributos definidos`;
    }

    sql += `\n);`;

    return sql;
}

/**
 * Generar SQL para una relación
 * @param {Object} relacion
 * @param {number} indice
 * @returns {string}
 */
function generarSQLRelacion(relacion, indice) {
    let sql = `-- ${indice}. Relación entre ${relacion.tabla1_nombre} y ${relacion.tabla2_nombre}\n`;
    sql += `-- Cardinalidad: ${relacion.carnalidad_tabla1} → ${relacion.carnalidad_tabla2}\n`;

    sql += `-- ALTER TABLE ${relacion.tabla2_nombre} ADD CONSTRAINT FK_${relacion.tabla2_nombre}_${relacion.tabla1_nombre}\n`;
    sql += `--     FOREIGN KEY (${relacion.tabla1_nombre}_id) REFERENCES ${relacion.tabla1_nombre}(id);\n`;

    return sql;
}

/**
 * Descargar archivo SQL
 * @param {string} contenidoSQL
 * @param {string} nombreArchivo
 */
function descargarArchivoSQL(contenidoSQL, nombreArchivo) {
    try {
        const blob = new Blob([contenidoSQL], {
            type: 'application/sql;charset=utf-8'
        });

        const url = URL.createObjectURL(blob);

        const enlaceDescarga = document.createElement('a');
        enlaceDescarga.href = url;
        enlaceDescarga.download = nombreArchivo.endsWith('.sql') ? nombreArchivo : `${nombreArchivo}.sql`;
        enlaceDescarga.style.display = 'none';

        document.body.appendChild(enlaceDescarga);
        enlaceDescarga.click();

        document.body.removeChild(enlaceDescarga);
        URL.revokeObjectURL(url);

        console.log(`Archivo SQL descargado: ${enlaceDescarga.download}`);
    } catch (error) {
        console.error('Error al descargar archivo SQL:', error);
        throw error;
    }
}

/**
 * Mostrar indicador de carga
 * @param {string} mensaje
 * @returns {HTMLElement}
 */
function mostrarIndicadorCarga(mensaje) {
    const indicador = document.createElement('div');
    indicador.id = 'sql-loading-indicator';
    indicador.className = 'fixed z-50 flex items-center px-4 py-2 space-x-2 text-white bg-blue-600 rounded-lg shadow-lg top-4 right-4';
    indicador.innerHTML = `
        <svg class="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <span>${mensaje}</span>
    `;
    document.body.appendChild(indicador);
    return indicador;
}

/**
 * Ocultar indicador de carga
 * @param {HTMLElement} indicador
 */
function ocultarIndicadorCarga(indicador) {
    if (indicador && indicador.parentNode) {
        indicador.parentNode.removeChild(indicador);
    }
}

/**
 * Mostrar notificación de éxito
 * @param {string} mensaje
 */
function mostrarNotificacionExito(mensaje) {
    if (typeof window.mostrarNotificacionExito === 'function' && window.mostrarNotificacionExito !== mostrarNotificacionExito) {
        window.mostrarNotificacionExito(mensaje);
        return;
    }

    console.log('EXITO:', mensaje);

    const notification = document.createElement('div');
    notification.className = 'fixed z-50 px-4 py-2 text-white transition-opacity duration-300 bg-green-600 rounded-lg shadow-lg opacity-0 top-4 right-4';
    notification.textContent = mensaje;

    document.body.appendChild(notification);
    setTimeout(() => notification.style.opacity = '1', 10);
    setTimeout(() => {
        notification.style.opacity = '0';
        setTimeout(() => document.body.removeChild(notification), 300);
    }, 3000);
}

/**
 * Mostrar notificación de error
 * @param {string} mensaje
 */
function mostrarNotificacionError(mensaje) {
    if (typeof window.mostrarNotificacionError === 'function' && window.mostrarNotificacionError !== mostrarNotificacionError) {
        window.mostrarNotificacionError(mensaje);
        return;
    }

    console.error('ERROR:', mensaje);

    const notification = document.createElement('div');
    notification.className = 'fixed z-50 px-4 py-2 text-white transition-opacity duration-300 bg-red-600 rounded-lg shadow-lg opacity-0 top-4 right-4';
    notification.textContent = mensaje;

    document.body.appendChild(notification);
    setTimeout(() => notification.style.opacity = '1', 10);
    setTimeout(() => {
        notification.style.opacity = '0';
        setTimeout(() => document.body.removeChild(notification), 300);
    }, 3000);
}

// console.log('sql.js cargado correctamente - Función exportarDiagramaSQL disponible');
