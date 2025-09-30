function procesarDatosProyecto(data) {
    if (!data || !data.success || !data.data) {
        console.error("Datos del proyecto inválidos:", data);
        return null;
    }

    const proyecto = data.data;

    const tablas = proyecto.tablas.map(tabla => ({
        id: tabla.id,
        nombre: tabla.nombre,
        sqlDescripcion: tabla.sql_descripcion,
        atributos: tabla.atributos.map(attr => ({
            id: attr.id,
            nombre: attr.nombre,
            tipoDato: attr.tipo_dato,
            esNulo: attr.is_nulo,
            esPK: attr.is_pk,
            esFK: attr.is_fk,
            tablaReferenciada: attr.tabla_referenciada || attr.tablaReferenciada
        }))
    }));

    const relaciones = proyecto.relaciones.map(rel => ({
        id: rel.id,
        tabla1: {
            id: rel.tabla1_id,
            nombre: rel.tabla1_nombre,
            carnalidad: rel.carnalidad_tabla1
        },
        tabla2: {
            id: rel.tabla2_id,
            nombre: rel.tabla2_nombre,
            carnalidad: rel.carnalidad_tabla2
        }
    }));

    return {
        id: proyecto.id,
        nombre: proyecto.nombre,
        tablas,
        relaciones,
        timestamp: data.timestamp
    };
}

function procesarYLimpiarProyecto(datosRaw) {
    // console.log('🧹 Procesando y limpiando datos del proyecto...');

    const proyecto = {
        id: datosRaw.id,
        nombre: datosRaw.nombre,
        tablas: [],
        relaciones: datosRaw.relaciones || []
    };

    // Procesar cada tabla
    (datosRaw.tablas || []).forEach(tabla => {
        // console.log(`📋 Procesando tabla: ${tabla.nombre}`);

        // Limpiar atributos basura
        const atributosLimpios = limpiarAtributosBasura(tabla.atributos || []);

        if (atributosLimpios.length === 0) {
            console.warn(`⚠️ Tabla ${tabla.nombre} no tiene atributos válidos`);
            return;
        }

        // Detectar FKs del SQL
        const atributosConFK = detectarForeignKeys(atributosLimpios, tabla.sql_descripcion || '');

        proyecto.tablas.push({
            id: tabla.id,
            nombre: tabla.nombre,
            sqlDescripcion: tabla.sql_descripcion,
            atributos: atributosConFK
        });
    });

    // console.log(`✅ Proyecto procesado: ${proyecto.tablas.length} tablas válidas`);
    return proyecto;
}

function limpiarAtributosBasura(atributos) {
    const palabrasReservadas = [
        'primary', 'foreign', 'on', 'key', 'references',
        'constraint', 'cascade', 'delete', 'update'
    ];

    return atributos.filter(attr => {
        if (!attr || !attr.nombre) return false;

        const nombreLower = attr.nombre.toLowerCase().trim();

        // Filtrar palabras reservadas
        if (palabrasReservadas.includes(nombreLower)) {
            // console.log(`🗑️ Filtrando palabra reservada: "${attr.nombre}"`);
            return false;
        }

        // Filtrar nombres con paréntesis o que contienen "key"
        if (nombreLower.includes("(") || nombreLower.includes(")") ||
            nombreLower.includes("key") || nombreLower.includes("references")) {
            // console.log(`🗑️ Filtrando atributo problemático: "${attr.nombre}"`);
            return false;
        }

        return true;
    });
}

function detectarForeignKeys(atributos, sqlDescripcion) {
    const sql = sqlDescripcion || '';

    return atributos.map(attr => {
        // Normalizar flags booleanos
        attr.esPK = !!attr.is_pk || !!attr.esPK;
        attr.esFK = !!attr.is_fk || !!attr.esFK;
        attr.esNulo = !!attr.is_nulo || !!attr.esNulo;
        attr.tipoDato = attr.tipo_dato || attr.tipoDato;

        // Si es FK, buscar la tabla referenciada en el SQL
        if (attr.esFK) {
            const patron = new RegExp(
                `foreign\\s+key\\s*\\(\\s*${attr.nombre}\\s*\\)\\s*references\\s+([A-Za-z_][A-Za-z0-9_]*)\\s*\\(`,
                'i'
            );

            const match = sql.match(patron);
            if (match) {
                attr.tablaReferenciada = match[1].trim();
                // console.log(`✅ FK detectada: ${attr.nombre} -> ${attr.tablaReferenciada}`);
            }
        }

        return attr;
    });
}

function enriquecerRelacionesSpringBoot(proyecto) {
    // console.log('🔧 Enriqueciendo relaciones para Spring Boot...');

    const relacionesEnriquecidas = [];
    const tablasIntermediasReales = new Set();

    proyecto.tablas.forEach(tabla => {
        const fks = tabla.atributos.filter(attr => attr.esFK && attr.tablaReferenciada);

        fks.forEach(fk => {
            const tablaPadre = proyecto.tablas.find(t =>
                t.nombre.toLowerCase() === fk.tablaReferenciada.toLowerCase()
            );

            if (tablaPadre) {
                const pkPadre = tablaPadre.atributos.find(a => a.esPK);

                if (pkPadre) {
                    relacionesEnriquecidas.push({
                        tipo: "ManyToOne",
                        tablaPadre: tablaPadre.nombre,
                        tablaHijo: tabla.nombre,
                        columna_pk: pkPadre.nombre,
                        columna_fk: fk.nombre,
                        pkGetter: `get${capitalize(camelize(pkPadre.nombre))}`,
                        pkSetter: `set${capitalize(camelize(pkPadre.nombre))}`
                    });

                    // console.log(`🔗 ManyToOne: ${tabla.nombre}.${fk.nombre} -> ${tablaPadre.nombre}.${pkPadre.nombre}`);
                }
            }
        });
    });

    proyecto.tablas.forEach(tabla => {
        const fks = tabla.atributos.filter(a => a.esFK);
        const pks = tabla.atributos.filter(a => a.esPK);
        const atributosNormales = tabla.atributos.filter(a => !a.esPK && !a.esFK);

        if (fks.length === 2 && pks.length === 2 &&
            atributosNormales.length === 0 &&
            pks.every(pk => fks.some(fk => fk.nombre === pk.nombre))) {

            const [fk1, fk2] = fks;
            const tabla1 = proyecto.tablas.find(t =>
                t.nombre.toLowerCase() === fk1.tablaReferenciada?.toLowerCase()
            );
            const tabla2 = proyecto.tablas.find(t =>
                t.nombre.toLowerCase() === fk2.tablaReferenciada?.toLowerCase()
            );

            if (tabla1 && tabla2) {
                relacionesEnriquecidas.push({
                    tipo: "ManyToMany",
                    tabla1: tabla1.nombre,
                    tabla2: tabla2.nombre,
                    tabla_intermedia: tabla.nombre,
                    joinColumns: [{
                        nombre: fk1.nombre,
                        referencia: `${tabla1.nombre}.${fk1.nombre}`
                    }],
                    inverseJoinColumns: [{
                        nombre: fk2.nombre,
                        referencia: `${tabla2.nombre}.${fk2.nombre}`
                    }]
                });

                tabla.esIntermediaPura = true;
                tablasIntermediasReales.add(tabla.nombre);
                // console.log(`🔗 ManyToMany PURO: ${tabla1.nombre} <-> ${tabla2.nombre} (via ${tabla.nombre})`);
            }
        } else {
            tabla.esIntermediaPura = false;
            if (atributosNormales.length > 0) {
                // console.log(`📋 Tabla ${tabla.nombre} tiene atributos adicionales, se tratará como entidad normal`);
            }
        }
    });

    proyecto.relaciones_enriquecidas = relacionesEnriquecidas;
    // console.log(`✅ Relaciones enriquecidas: ${relacionesEnriquecidas.length}`);
    // console.log(`📋 Tablas intermedias puras: [${Array.from(tablasIntermediasReales).join(', ')}]`);

    return proyecto;
}

// ========================================
// FUNCIONES UTILITARIAS
// ========================================

function mapearTipoSpringBoot(tipoDato) {
    if (!tipoDato) return 'String';

    let tipo = tipoDato.toString().toLowerCase().trim();

    // TIPOS ENTEROS
    if (tipo.match(/\b(int|integer|tinyint|smallint|mediumint|bigint)\b/)) {
        return 'Integer';
    }

    // TIPOS DECIMALES Y FLOTANTES
    if (tipo.match(/\b(float|double|real)\b/)) {
        return 'Double';
    }
    if (tipo.match(/\b(decimal|numeric|money)\b/)) {
        return 'BigDecimal';
    }

    // TIPOS DE TEXTO Y CARACTERES
    if (tipo.match(/\b(varchar|char|nvarchar|nchar|character|text|longtext|mediumtext|tinytext|clob|memo|string)\b/)) {
        return 'String';
    }

    // TIPOS DE FECHA Y HORA
    if (tipo.match(/\b(datetime|timestamp)\b/)) {
        return 'LocalDateTime';
    }
    if (tipo.match(/\bdate\b/) && !tipo.includes('time')) {
        return 'LocalDate';
    }
    if (tipo.match(/\btime\b/) && !tipo.includes('date')) {
        return 'LocalTime';
    }

    // TIPOS BOOLEANOS
    if (tipo.match(/\b(bool|boolean|bit)\b/)) {
        return 'Boolean';
    }

    // TIPOS BINARIOS
    if (tipo.match(/\b(blob|binary|varbinary|image)\b/)) {
        return 'byte[]';
    }

    // Si no se reconoce el tipo, usar String por defecto
    return 'String';
}

function capitalize(str) {
    if (!str || typeof str !== "string") return "";
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

function camelize(str) {
    if (!str || typeof str !== "string") return "";
    return str.toLowerCase().replace(/_([a-z])/g, (m, l) => l.toUpperCase());
}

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

        console.warn('No se pudo obtener el nombre del usuario autenticado');
        return 'Usuario';

    } catch (error) {
        console.error('Error al obtener nombre del usuario:', error);
        return 'Usuario';
    }
}


// ========================================
// FUNCIONES UTILITARIAS
// ========================================

function descargarArchivo(content, filename) {
    const url = URL.createObjectURL(content);
    const enlaceDescarga = document.createElement('a');
    enlaceDescarga.href = url;
    enlaceDescarga.download = filename;
    enlaceDescarga.style.display = 'none';

    document.body.appendChild(enlaceDescarga);
    enlaceDescarga.click();

    document.body.removeChild(enlaceDescarga);
    URL.revokeObjectURL(url);
}

function mostrarIndicadorCarga(mensaje) {
    const indicador = document.createElement('div');
    indicador.id = 'springboot-loading-indicator';
    indicador.className = 'fixed z-50 flex items-center px-4 py-2 space-x-2 text-white bg-green-600 rounded-lg shadow-lg top-4 right-4';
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

function ocultarIndicadorCarga(indicador) {
    if (indicador && indicador.parentNode) {
        indicador.parentNode.removeChild(indicador);
    }
}

function mostrarNotificacionError(mensaje) {
    if (typeof window.mostrarNotificacionError === 'function' && window.mostrarNotificacionError !== mostrarNotificacionError) {
        window.mostrarNotificacionError(mensaje);
        return;
    }

    console.error('SPRING BOOT ERROR:', mensaje);

    const notification = document.createElement('div');
    notification.className = 'fixed z-50 px-6 py-4 text-white transition-all duration-300 transform translate-x-full rounded-lg shadow-2xl opacity-0 top-4 right-4 bg-gradient-to-r from-red-500 to-red-600';

    notification.innerHTML = `
        <div class="flex items-center space-x-3">
            <div class="flex-shrink-0">
                <svg class="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                </svg>
            </div>
            <div>
                <div class="font-bold text-sm">Error Spring Boot</div>
                <div class="text-sm">${mensaje}</div>
            </div>
        </div>
    `;

    document.body.appendChild(notification);

    // Animación de entrada
    setTimeout(() => {
        notification.style.opacity = '1';
        notification.style.transform = 'translateX(0)';
    }, 10);

    // Animación de salida
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 5000);
}
