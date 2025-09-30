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
// ========================================
// FUNCIÓN PRINCIPAL DE EXPORTACIÓN
// ========================================
window.exportarSpringBoot = function (opciones) {
    // console.log('🚀 Iniciando exportación Spring Boot con opciones:', opciones);

    if (!opciones) {
        opciones = {};
    }

    let proyectoId = opciones.proyectoId || opciones.proyecto_id || opciones.id;

    // Obtener ID del proyecto de diferentes fuentes
    if (!proyectoId && window.proyecto) {
        proyectoId = window.proyecto.id;
    }

    if (!proyectoId) {
        const urlParts = window.location.pathname.split('/');
        const createIndex = urlParts.indexOf('create');
        if (createIndex !== -1 && urlParts[createIndex + 1]) {
            proyectoId = urlParts[createIndex + 1];
        }
    }

    if (!proyectoId) {
        const error = 'ID del proyecto es requerido para la exportación Spring Boot';
        console.error('❌', error);
        mostrarNotificacionError(error);
        return Promise.reject(new Error(error));
    }

    const loadingIndicator = mostrarIndicadorCarga('Generando proyecto Spring Boot...');

    return obtenerDatosProyectoLimpios(proyectoId)
        .then(proyecto => {
            if (!proyecto) {
                throw new Error('No se pudo obtener el proyecto');
            }

            // console.log('📊 Proyecto obtenido:', proyecto.nombre);
            // console.log('📋 Tablas encontradas:', proyecto.tablas.length);

            // Enriquecer relaciones
            const proyectoEnriquecido = enriquecerRelacionesSpringBoot(proyecto);

            // Verificar que hay tablas para exportar
            if (proyectoEnriquecido.tablas.length === 0) {
                throw new Error('No hay tablas válidas para exportar');
            }

            return generarZipSpringBoot(proyectoEnriquecido, opciones);
        })
        .catch(error => {
            console.error('❌ Error al exportar Spring Boot:', error);
            mostrarNotificacionError('Error al exportar: ' + error.message);
            throw error;
        })
        .finally(() => {
            ocultarIndicadorCarga(loadingIndicator);
        });
};
// ========================================
// FUNCIÓN MEJORADA PARA OBTENER DATOS LIMPIOS
// ========================================
function obtenerDatosProyectoLimpios(proyectoId) {
    // console.log('🔍 Obteniendo datos del proyecto:', proyectoId);

    return fetch(`/diagramador/proyecto/${proyectoId}/datos-sql`)
        .then(response => {
            if (!response.ok) {
                throw new Error(`Error HTTP: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            if (!data.success || !data.data) {
                throw new Error("Error al obtener los datos del proyecto");
            }

            const proyecto = procesarYLimpiarProyecto(data.data);

            if (!proyecto || !proyecto.tablas || proyecto.tablas.length === 0) {
                throw new Error("El proyecto no tiene tablas válidas para exportar");
            }

            return proyecto;
        });
}
// ========================================
// FUNCIÓN PARA PROCESAR Y LIMPIAR DATOS
// ========================================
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


// ========================================
// FUNCIÓN PARA LIMPIAR ATRIBUTOS BASURA
// ========================================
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
// ========================================
// FUNCIÓN PARA DETECTAR FOREIGN KEYS
// ========================================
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


// ========================================
// FUNCIÓN PARA ENRIQUECER RELACIONES
// ========================================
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
// FUNCIONES DE GENERACIÓN DE CÓDIGO
// ========================================

function generarEntidadJPA(tabla, proyecto, packageName) {
    const className = capitalize(tabla.nombre);
    const pkg = packageName.toLowerCase();

    let entity = `package ${pkg}.entities;\n\n`;
    entity += `import jakarta.persistence.*;\n`;
    entity += `import java.util.*;\n`;
    entity += `import java.time.*;\n`;
    entity += `import java.math.BigDecimal;\n\n`;

    entity += `@Entity\n`;
    entity += `@Table(name = "${tabla.nombre}")\n`;
    entity += `public class ${className} {\n\n`;

    const pks = tabla.atributos.filter(a => a.esPK);
    let embeddable = null;

    if (pks.length > 1) {
        // Clave primaria compuesta
        const classNameId = className + "Id";
        entity += `    @EmbeddedId\n`;
        entity += `    private ${classNameId} id;\n\n`;

        // Generar clase embeddable
        embeddable = generarClaseEmbeddable(tabla, packageName);

        // Relaciones ManyToOne con @MapsId para las FKs que son parte de la PK
        pks.filter(pk => pk.esFK).forEach(fk => {
            const rel = proyecto.relaciones_enriquecidas?.find(r =>
                r.tablaHijo === tabla.nombre && r.columna_fk === fk.nombre
            );

            if (rel) {
                const classRef = capitalize(rel.tablaPadre);
                const fieldRef = camelize(classRef);

                entity += `    @ManyToOne(fetch = FetchType.LAZY)\n`;
                entity += `    @MapsId("${camelize(fk.nombre)}")\n`;
                entity += `    @JoinColumn(name = "${fk.nombre}", referencedColumnName = "${rel.columna_pk}")\n`;
                entity += `    private ${classRef} ${fieldRef};\n\n`;
            }
        });

        // Atributos normales (no PK)
        tabla.atributos.filter(a => !a.esPK).forEach(attr => {
            if (attr.esFK) {
                const rel = proyecto.relaciones_enriquecidas?.find(r =>
                    r.tablaHijo === tabla.nombre && r.columna_fk === attr.nombre
                );

                if (rel) {
                    const classRef = capitalize(rel.tablaPadre);
                    const fieldRef = camelize(classRef);

                    entity += `    @ManyToOne(fetch = FetchType.LAZY)\n`;
                    entity += `    @JoinColumn(name = "${attr.nombre}", referencedColumnName = "${rel.columna_pk}")\n`;
                    entity += `    private ${classRef} ${fieldRef};\n\n`;
                }
            } else {
                const tipoJava = mapearTipoSpringBoot(attr.tipoDato);
                const fieldName = camelize(attr.nombre);

                entity += `    @Column(name = "${attr.nombre}"${attr.esNulo ? '' : ', nullable = false'})\n`;
                entity += `    private ${tipoJava} ${fieldName};\n\n`;
            }
        });

    } else {
        // PK simple - generar todos los atributos
        tabla.atributos.forEach(attr => {
            entity += generarAtributoJPA(attr, tabla, proyecto);
        });
    }

    // Relaciones inversas (OneToMany) - SOLO si no es tabla intermedia pura
    if (!tabla.esIntermediaPura) {
        proyecto.relaciones_enriquecidas?.forEach(rel => {
            if (rel.tipo === "ManyToOne" && rel.tablaPadre === tabla.nombre) {
                // Solo agregar OneToMany si la tabla hijo NO es intermedia pura
                const tablaHijo = proyecto.tablas.find(t => t.nombre === rel.tablaHijo);
                if (tablaHijo && !tablaHijo.esIntermediaPura) {
                    const claseHija = capitalize(rel.tablaHijo);
                    const listaNombre = camelize(rel.tablaHijo) + 's';
                    const mappedBy = camelize(tabla.nombre);

                    entity += `    @OneToMany(mappedBy = "${mappedBy}", cascade = CascadeType.ALL, orphanRemoval = true)\n`;
                    entity += `    private List<${claseHija}> ${listaNombre} = new ArrayList<>();\n\n`;
                }
            }
        });

        // Relaciones ManyToMany
        proyecto.relaciones_enriquecidas?.forEach(rel => {
            if (rel.tipo === "ManyToMany" && rel.tabla1 === tabla.nombre) {
                const claseDestino = capitalize(rel.tabla2);
                const listaNombre = camelize(rel.tabla2) + 's';

                entity += `    @ManyToMany\n`;
                entity += `    @JoinTable(\n`;
                entity += `        name = "${rel.tabla_intermedia}",\n`;
                entity += `        joinColumns = @JoinColumn(name = "${rel.joinColumns[0].nombre}"),\n`;
                entity += `        inverseJoinColumns = @JoinColumn(name = "${rel.inverseJoinColumns[0].nombre}")\n`;
                entity += `    )\n`;
                entity += `    private List<${claseDestino}> ${listaNombre} = new ArrayList<>();\n\n`;
            }
        });
    }

    // Constructor vacío
    entity += `    public ${className}() {}\n\n`;

    // Getters y Setters
    if (pks.length > 1) {
        // Getter/Setter para ID compuesto
        const classNameId = className + "Id";
        entity += `    public ${classNameId} getId() {\n`;
        entity += `        return id;\n`;
        entity += `    }\n\n`;
        entity += `    public void setId(${classNameId} id) {\n`;
        entity += `        this.id = id;\n`;
        entity += `    }\n\n`;

        // Getters/Setters para relaciones ManyToOne
        tabla.atributos.filter(a => a.esFK).forEach(fk => {
            const rel = proyecto.relaciones_enriquecidas?.find(r =>
                r.tablaHijo === tabla.nombre && r.columna_fk === fk.nombre
            );

            if (rel) {
                const classRef = capitalize(rel.tablaPadre);
                const fieldRef = camelize(classRef);

                entity += `    public ${classRef} get${capitalize(fieldRef)}() {\n`;
                entity += `        return ${fieldRef};\n`;
                entity += `    }\n\n`;
                entity += `    public void set${capitalize(fieldRef)}(${classRef} ${fieldRef}) {\n`;
                entity += `        this.${fieldRef} = ${fieldRef};\n`;
                entity += `    }\n\n`;
            }
        });

        // Getters/Setters para atributos normales
        tabla.atributos.filter(a => !a.esPK && !a.esFK).forEach(attr => {
            const tipoJava = mapearTipoSpringBoot(attr.tipoDato);
            const fieldName = camelize(attr.nombre);
            const methodName = capitalize(fieldName);

            entity += `    public ${tipoJava} get${methodName}() {\n`;
            entity += `        return ${fieldName};\n`;
            entity += `    }\n\n`;
            entity += `    public void set${methodName}(${tipoJava} ${fieldName}) {\n`;
            entity += `        this.${fieldName} = ${fieldName};\n`;
            entity += `    }\n\n`;
        });

    } else {
        // Getters/Setters normales para PK simple
        tabla.atributos.forEach(attr => {
            entity += generarGetterSetter(attr, tabla, proyecto);
        });
    }

    // Getters/Setters para listas OneToMany (si no es intermedia)
    if (!tabla.esIntermediaPura) {
        proyecto.relaciones_enriquecidas?.forEach(rel => {
            if (rel.tipo === "ManyToOne" && rel.tablaPadre === tabla.nombre) {
                const tablaHijo = proyecto.tablas.find(t => t.nombre === rel.tablaHijo);
                if (tablaHijo && !tablaHijo.esIntermediaPura) {
                    const claseHija = capitalize(rel.tablaHijo);
                    const listaNombre = camelize(rel.tablaHijo) + 's';

                    entity += `    public List<${claseHija}> get${capitalize(listaNombre)}() {\n`;
                    entity += `        return ${listaNombre};\n`;
                    entity += `    }\n\n`;
                    entity += `    public void set${capitalize(listaNombre)}(List<${claseHija}> ${listaNombre}) {\n`;
                    entity += `        this.${listaNombre} = ${listaNombre};\n`;
                    entity += `    }\n\n`;
                }
            }

            // Getters/Setters para ManyToMany
            if (rel.tipo === "ManyToMany" && rel.tabla1 === tabla.nombre) {
                const claseDestino = capitalize(rel.tabla2);
                const listaNombre = camelize(rel.tabla2) + 's';

                entity += `    public List<${claseDestino}> get${capitalize(listaNombre)}() {\n`;
                entity += `        return ${listaNombre};\n`;
                entity += `    }\n\n`;
                entity += `    public void set${capitalize(listaNombre)}(List<${claseDestino}> ${listaNombre}) {\n`;
                entity += `        this.${listaNombre} = ${listaNombre};\n`;
                entity += `    }\n\n`;
            }
        });
    }

    entity += `}\n`;

    return { entidad: entity, embeddable };
}

function generarAtributoJPA(atributo, tabla, proyecto) {
    const tipoJava = mapearTipoSpringBoot(atributo.tipoDato);
    const fieldName = camelize(atributo.nombre);
    let code = '';

    // PK simple
    if (atributo.esPK && !atributo.esFK) {
        code += `    @Id\n`;
        if (tipoJava === 'Integer' || tipoJava === 'Long') {
            code += `    @GeneratedValue(strategy = GenerationType.IDENTITY)\n`;
        }
        code += `    @Column(name = "${atributo.nombre}", nullable = false)\n`;
        code += `    private ${tipoJava} ${fieldName};\n\n`;
        return code;
    }

    // FK
    if (atributo.esFK) {
        const rel = proyecto.relaciones_enriquecidas?.find(r =>
            r.tablaHijo === tabla.nombre && r.columna_fk === atributo.nombre
        );

        if (rel) {
            const classRef = capitalize(rel.tablaPadre);
            const fieldRef = camelize(classRef);

            code += `    @ManyToOne(fetch = FetchType.LAZY)\n`;
            code += `    @JoinColumn(name = "${atributo.nombre}", referencedColumnName = "${rel.columna_pk}")\n`;
            code += `    private ${classRef} ${fieldRef};\n\n`;
            return code;
        }
    }

    // Atributo normal
    code += `    @Column(name = "${atributo.nombre}"${atributo.esNulo ? '' : ', nullable = false'})\n`;
    code += `    private ${tipoJava} ${fieldName};\n\n`;
    return code;
}

function generarGetterSetter(atributo, tabla, proyecto) {
    let tipoJava = mapearTipoSpringBoot(atributo.tipoDato);
    let fieldName = camelize(atributo.nombre);
    let methodName = capitalize(fieldName);

    if (atributo.esFK) {
        const rel = proyecto.relaciones_enriquecidas?.find(r =>
            r.tablaHijo === tabla.nombre && r.columna_fk === atributo.nombre
        );
        if (rel) {
            tipoJava = capitalize(rel.tablaPadre);
            fieldName = camelize(tipoJava);
            methodName = capitalize(fieldName);
        }
    }

    return `    public ${tipoJava} get${methodName}() {\n` +
        `        return ${fieldName};\n` +
        `    }\n\n` +
        `    public void set${methodName}(${tipoJava} ${fieldName}) {\n` +
        `        this.${fieldName} = ${fieldName};\n` +
        `    }\n\n`;
}

function generarClaseEmbeddable(tabla, packageName) {
    const className = capitalize(tabla.nombre);
    const classNameId = className + "Id";
    const pkg = packageName.toLowerCase();

    let code = `package ${pkg}.entities;\n\n`;
    code += `import jakarta.persistence.*;\n`;
    code += `import java.io.Serializable;\n`;
    code += `import java.util.Objects;\n\n`;

    code += `@Embeddable\n`;
    code += `public class ${classNameId} implements Serializable {\n\n`;

    // Campos PK
    tabla.atributos.filter(a => a.esPK).forEach(attr => {
        const tipoJava = mapearTipoSpringBoot(attr.tipoDato);
        const fieldName = camelize(attr.nombre);
        code += `    @Column(name = "${attr.nombre}")\n`;
        code += `    private ${tipoJava} ${fieldName};\n\n`;
    });

    // Constructor vacío
    code += `    public ${classNameId}() {}\n\n`;

    // Constructor con parámetros
    code += `    public ${classNameId}(`;
    code += tabla.atributos
        .filter(a => a.esPK)
        .map(attr => `${mapearTipoSpringBoot(attr.tipoDato)} ${camelize(attr.nombre)}`)
        .join(", ");
    code += `) {\n`;
    tabla.atributos.filter(a => a.esPK).forEach(attr => {
        const fieldName = camelize(attr.nombre);
        code += `        this.${fieldName} = ${fieldName};\n`;
    });
    code += `    }\n\n`;

    // Getters y Setters
    tabla.atributos.filter(a => a.esPK).forEach(attr => {
        const tipoJava = mapearTipoSpringBoot(attr.tipoDato);
        const fieldName = camelize(attr.nombre);
        const methodName = capitalize(fieldName);

        code += `    public ${tipoJava} get${methodName}() {\n`;
        code += `        return ${fieldName};\n`;
        code += `    }\n\n`;
        code += `    public void set${methodName}(${tipoJava} ${fieldName}) {\n`;
        code += `        this.${fieldName} = ${fieldName};\n`;
        code += `    }\n\n`;
    });

    // equals
    code += `    @Override\n`;
    code += `    public boolean equals(Object o) {\n`;
    code += `        if (this == o) return true;\n`;
    code += `        if (o == null || getClass() != o.getClass()) return false;\n`;
    code += `        ${classNameId} that = (${classNameId}) o;\n`;
    const equalsChecks = tabla.atributos
        .filter(a => a.esPK)
        .map(a => `Objects.equals(${camelize(a.nombre)}, that.${camelize(a.nombre)})`);
    code += `        return ${equalsChecks.join(" && ")};\n`;
    code += `    }\n\n`;

    // hashCode
    code += `    @Override\n`;
    code += `    public int hashCode() {\n`;
    const hashFields = tabla.atributos.filter(a => a.esPK).map(a => camelize(a.nombre)).join(", ");
    code += `        return Objects.hash(${hashFields});\n`;
    code += `    }\n`;

    code += `}\n`;
    return code;
}

function generarDTO(tabla, proyecto, packageName) {
    const className = capitalize(tabla.nombre);
    const dtoName = `${className}DTO`;
    const nombreUsuario = obtenerNombreUsuarioActual();
    const pkg = packageName.toLowerCase();

    let dto = `package ${pkg}.dto;\n\n`;
    dto += `import jakarta.validation.constraints.*;\n`;
    dto += `import java.io.Serializable;\n`;
    dto += `import java.util.*;\n`;

    const tiposUsados = new Set(
        tabla.atributos.map(a => mapearTipoSpringBoot(a.tipo_dato || a.tipoDato))
    );

    if (tiposUsados.has('LocalDate')) dto += `import java.time.LocalDate;\n`;
    if (tiposUsados.has('LocalTime')) dto += `import java.time.LocalTime;\n`;
    if (tiposUsados.has('LocalDateTime')) dto += `import java.time.LocalDateTime;\n`;
    if (tiposUsados.has('BigDecimal')) dto += `import java.math.BigDecimal;\n`;

    dto += `\n/**\n`;
    dto += ` * DTO: ${dtoName}\n`;
    dto += ` * Generado por: ${nombreUsuario}\n`;
    dto += ` * Fecha: ${new Date().toLocaleString('es-ES')}\n`;
    dto += ` * Proyecto: ${proyecto.nombre}\n`;
    dto += ` */\n`;
    dto += `public class ${dtoName} implements Serializable {\n\n`;

    // --- Atributos normales ---
    const atributosValidos = tabla.atributos?.filter(attr =>
        mapearTipoSpringBoot(attr.tipo_dato || attr.tipoDato) !== null
    ) || [];

    atributosValidos.forEach(attr => {
        let tipoJava = mapearTipoSpringBoot(attr.tipo_dato || attr.tipoDato);
        const fieldName = camelize(attr.nombre);

        if (!attr.is_nulo && !attr.esNulo && !attr.esPK) {
            if (tipoJava === 'String') {
                dto += `    @NotBlank(message = "${attr.nombre} no puede estar vacío")\n`;
                dto += `    @Size(max = 255, message = "${attr.nombre} no debe exceder los 255 caracteres")\n`;
            } else {
                dto += `    @NotNull(message = "${attr.nombre} es obligatorio")\n`;
            }
        }

        dto += `    private ${tipoJava} ${fieldName};\n\n`;
    });

    // --- Constructor vacío ---
    dto += `    public ${dtoName}() {}\n\n`;

    // --- Getters y Setters normales ---
    atributosValidos.forEach(attr => {
        const tipoJava = mapearTipoSpringBoot(attr.tipo_dato || attr.tipoDato);
        const fieldName = camelize(attr.nombre);
        const methodName = capitalize(fieldName);

        dto += `    public ${tipoJava} get${methodName}() {\n`;
        dto += `        return ${fieldName};\n`;
        dto += `    }\n\n`;

        dto += `    public void set${methodName}(${tipoJava} ${fieldName}) {\n`;
        dto += `        this.${fieldName} = ${fieldName};\n`;
        dto += `    }\n\n`;
    });

    dto += `}\n`;
    return dto;
}

function generarService(tabla, packageName, proyecto) {
    const className = capitalize(tabla.nombre);
    const serviceName = `${className}Service`;
    const repoName = `${className}Repository`;
    const dtoName = `${className}DTO`;
    const nombreUsuario = obtenerNombreUsuarioActual();
    const pkg = packageName.toLowerCase();

    const pkFields = tabla.atributos?.filter(attr => attr.esPK) || [];
    const pkType = pkFields.length > 1 ? `${className}Id` : mapearTipoSpringBoot(pkFields[0]?.tipo_dato || 'Long');

    // Crear un conjunto para almacenar las clases relacionadas que deben ser importadas
    const clasesRelacionadas = new Set();

    // Detectar clases relacionadas a través de claves foráneas
    tabla.atributos?.filter(attr => attr.esFK && attr.tablaReferenciada).forEach(attr => {
        const relacion = (proyecto.relaciones_enriquecidas || [])
            .find(r => r.tablaHijo === tabla.nombre && r.columna_fk === attr.nombre);
        if (relacion) {
            clasesRelacionadas.add(capitalize(relacion.tablaPadre));
        }
    });

    let service = `package ${pkg}.services;\n\n`;
    service += `import ${pkg}.entities.${className};\n`;
    if (pkFields.length > 1) {
        service += `import ${pkg}.entities.${className}Id;\n`; // Importar la clase Id para claves compuestas
    }
    service += `import ${pkg}.repositories.${repoName};\n`;
    service += `import ${pkg}.dto.${dtoName};\n`;

    // Agregar las importaciones dinámicas para las clases relacionadas
    clasesRelacionadas.forEach(clase => {
        service += `import ${pkg}.entities.${clase};\n`;
    });

    service += `import org.springframework.beans.factory.annotation.Autowired;\n`;
    service += `import org.springframework.stereotype.Service;\n`;
    service += `import org.springframework.transaction.annotation.Transactional;\n`;
    service += `import java.util.*;\n`;
    service += `import java.util.stream.Collectors;\n\n`;

    service += `/**\n`;
    service += ` * Service: ${serviceName}\n`;
    service += ` * Generado por: ${nombreUsuario}\n`;
    service += ` * Fecha: ${new Date().toLocaleString('es-ES')}\n`;
    service += ` */\n`;

    service += `@Service\n@Transactional\n`;
    service += `public class ${serviceName} {\n\n`;
    service += `    @Autowired\n`;
    service += `    private ${repoName} ${camelize(tabla.nombre)}Repository;\n\n`;

    // --- Listar
    service += `    public List<${dtoName}> listar() {\n`;
    service += `        return ${camelize(tabla.nombre)}Repository.findAllOrderById()\n`;
    service += `                .stream().map(this::convertirADTO)\n`;
    service += `                .collect(Collectors.toList());\n    }\n\n`;

    // --- Buscar por ID
    if (pkFields.length === 1) {
        const pkParam = camelize(pkFields[0].nombre);
        service += `    public Optional<${dtoName}> buscarPorId(${pkType} ${pkParam}) {\n`;
        service += `        return ${camelize(tabla.nombre)}Repository.findById(${pkParam})\n`;
        service += `                .map(this::convertirADTO);\n    }\n\n`;
    } else {
        const pkParams = pkFields.map(pk => `${mapearTipoSpringBoot(pk.tipo_dato)} ${camelize(pk.nombre)}`).join(", ");
        const pkConstructorArgs = pkFields.map(pk => camelize(pk.nombre)).join(", ");
        service += `    public Optional<${dtoName}> buscarPorId(${pkParams}) {\n`;
        service += `        ${className}Id id = new ${className}Id(${pkConstructorArgs});\n`;
        service += `        return ${camelize(tabla.nombre)}Repository.findById(id)\n`;
        service += `                .map(this::convertirADTO);\n    }\n\n`;
    }

    // --- Guardar
    service += `    public ${dtoName} guardar(${dtoName} dto) {\n`;
    service += `        ${className} entidad = convertirAEntidad(dto);\n`;
    service += `        entidad = ${camelize(tabla.nombre)}Repository.save(entidad);\n`;
    service += `        return convertirADTO(entidad);\n    }\n\n`;

    // --- Actualizar
    if (pkFields.length === 1) {
        const pkParam = camelize(pkFields[0].nombre);
        service += `    public Optional<${dtoName}> actualizar(${pkType} ${pkParam}, ${dtoName} dto) {\n`;
        service += `        Optional<${className}> opt = ${camelize(tabla.nombre)}Repository.findById(${pkParam});\n`;
    } else {
        const pkParams = pkFields.map(pk => `${mapearTipoSpringBoot(pk.tipo_dato)} ${camelize(pk.nombre)}`).join(", ");
        const pkConstructorArgs = pkFields.map(pk => camelize(pk.nombre)).join(", ");
        service += `    public Optional<${dtoName}> actualizar(${pkParams}, ${dtoName} dto) {\n`;
        service += `        ${className}Id id = new ${className}Id(${pkConstructorArgs});\n`;
        service += `        Optional<${className}> opt = ${camelize(tabla.nombre)}Repository.findById(id);\n`;
    }
    service += `        if (opt.isEmpty()) return Optional.empty();\n\n`;
    service += `        ${className} entidad = opt.get();\n`;
    service += `        entidad = ${camelize(tabla.nombre)}Repository.save(entidad);\n`;
    service += `        return Optional.of(convertirADTO(entidad));\n    }\n\n`;

    // --- Eliminar
    if (pkFields.length === 1) {
        const pkParam = camelize(pkFields[0].nombre);
        service += `    public boolean eliminar(${pkType} ${pkParam}) {\n`;
        service += `        if (${camelize(tabla.nombre)}Repository.existsById(${pkParam})) {\n`;
        service += `            ${camelize(tabla.nombre)}Repository.deleteById(${pkParam});\n`;
    } else {
        const pkParams = pkFields.map(pk => `${mapearTipoSpringBoot(pk.tipo_dato)} ${camelize(pk.nombre)}`).join(", ");
        const pkConstructorArgs = pkFields.map(pk => camelize(pk.nombre)).join(", ");
        service += `    public boolean eliminar(${pkParams}) {\n`;
        service += `        ${className}Id id = new ${className}Id(${pkConstructorArgs});\n`;
        service += `        if (${camelize(tabla.nombre)}Repository.existsById(id)) {\n`;
        service += `            ${camelize(tabla.nombre)}Repository.deleteById(id);\n`;
    }
    service += `            return true;\n        }\n`;
    service += `        return false;\n    }\n\n`;

    // --- Existe
    if (pkFields.length === 1) {
        const pkParam = camelize(pkFields[0].nombre);
        service += `    public boolean existe(${pkType} ${pkParam}) {\n`;
        service += `        return ${camelize(tabla.nombre)}Repository.existsById(${pkParam});\n    }\n\n`;
    } else {
        const pkParams = pkFields.map(pk => `${mapearTipoSpringBoot(pk.tipo_dato)} ${camelize(pk.nombre)}`).join(", ");
        const pkConstructorArgs = pkFields.map(pk => camelize(pk.nombre)).join(", ");
        service += `    public boolean existe(${pkParams}) {\n`;
        service += `        ${className}Id id = new ${className}Id(${pkConstructorArgs});\n`;
        service += `        return ${camelize(tabla.nombre)}Repository.existsById(id);\n    }\n\n`;
    }

    // --- Contar
    service += `    public Long contar() {\n`;
    service += `        return ${camelize(tabla.nombre)}Repository.countTotal();\n    }\n\n`;

    // --- convertirADTO
    service += `    private ${dtoName} convertirADTO(${className} entidad) {\n`;
    service += `        ${dtoName} dto = new ${dtoName}();\n`;
    tabla.atributos?.filter(attr => mapearTipoSpringBoot(attr.tipo_dato)).forEach(attr => {
        const nombreAttr = capitalize(camelize(attr.nombre));
        if (attr.esFK && attr.tablaReferenciada) {
            const relacion = (proyecto.relaciones_enriquecidas || []).find(r => r.tablaHijo === tabla.nombre && r.columna_fk === attr.nombre);
            if (relacion) {
                const refClass = capitalize(relacion.tablaPadre);
                service += `        if (entidad.get${refClass}() != null) {\n`;
                service += `            dto.set${nombreAttr}(entidad.get${refClass}().${relacion.pkGetter}());\n`;
                service += `        }\n`;
            }
        } else {
            service += `        dto.set${nombreAttr}(entidad.get${nombreAttr}());\n`;
        }
    });
    service += `        return dto;\n    }\n\n`;

    // --- convertirAEntidad
    service += `    private ${className} convertirAEntidad(${dtoName} dto) {\n`;
    service += `        ${className} entidad = new ${className}();\n`;
    tabla.atributos?.filter(attr => !attr.esPK && mapearTipoSpringBoot(attr.tipo_dato)).forEach(attr => {
        const nombreAttr = capitalize(camelize(attr.nombre));
        if (attr.esFK && attr.tablaReferenciada) {
            const relacion = (proyecto.relaciones_enriquecidas || []).find(r => r.tablaHijo === tabla.nombre && r.columna_fk === attr.nombre);
            if (relacion) {
                const refClass = capitalize(relacion.tablaPadre);
                service += `        if (dto.get${nombreAttr}() != null) {\n`;
                service += `            ${refClass} ref = new ${refClass}();\n`;
                service += `            ref.${relacion.pkSetter}(dto.get${nombreAttr}());\n`;
                service += `            entidad.set${refClass}(ref);\n`;
                service += `        }\n`;
            }
        } else {
            service += `        entidad.set${nombreAttr}(dto.get${nombreAttr}());\n`;
        }
    });
    service += `        return entidad;\n    }\n`;

    service += `}\n`;

    return service;
}

function generarRepository(tabla, packageName) {
    const className = capitalize(tabla.nombre);
    const repoName = `${className}Repository`;
    const nombreUsuario = obtenerNombreUsuarioActual();
    const pkg = packageName.toLowerCase();

    const pkFields = tabla.atributos?.filter(attr => attr.esPK) || [];
    const pkType = pkFields.length > 1 ? `${className}Id` : mapearTipoSpringBoot(pkFields[0]?.tipo_dato || 'Long');

    let repo = `package ${pkg}.repositories;\n\n`;
    repo += `import ${pkg}.entities.${className};\n`;
    if (pkFields.length > 1) {
        repo += `import ${pkg}.entities.${className}Id;\n`; // Importar la clase Id para claves compuestas
    }
    repo += `import org.springframework.data.jpa.repository.JpaRepository;\n`;
    repo += `import org.springframework.data.jpa.repository.Query;\n`;
    repo += `import org.springframework.stereotype.Repository;\n`;
    repo += `import java.util.*;\n\n`;

    repo += `/**\n`;
    repo += ` * Repository: ${repoName}\n`;
    repo += ` * Generado por: ${nombreUsuario}\n`;
    repo += ` * Fecha: ${new Date().toLocaleString('es-ES')}\n`;
    repo += ` */\n`;
    repo += `@Repository\n`;
    repo += `public interface ${repoName} extends JpaRepository<${className}, ${pkType}> {\n\n`;

    if (pkFields.length === 1) {
        // Caso de clave primaria simple
        const pkNombre = capitalize(camelize(pkFields[0].nombre));
        const pkParam = camelize(pkFields[0].nombre);

        repo += `    // Verificar existencia por ID\n`;
        repo += `    boolean existsBy${pkNombre}(${pkType} ${pkParam});\n\n`;

        repo += `    // Encontrar todos ordenados por ID descendente\n`;
        repo += `    @Query("SELECT e FROM ${className} e ORDER BY e.${pkParam} DESC")\n`;
        repo += `    List<${className}> findAllOrderById();\n\n`;
    } else if (pkFields.length > 1) {
        // Caso de clave primaria compuesta
        const pkParams = pkFields.map(pk => ({
            nombre: camelize(pk.nombre),
            tipo: mapearTipoSpringBoot(pk.tipo_dato)
        }));

        // Generar método para verificar existencia por cada campo de la clave compuesta
        const pkMethodParams = pkParams.map(pk => `${pk.tipo} ${pk.nombre}`).join(", ");
        const pkMethodName = pkParams.map(pk => `Id${capitalize(pk.nombre)}`).join("And");

        repo += `    // Verificar existencia por campos de la clave compuesta\n`;
        repo += `    boolean existsBy${pkMethodName}(${pkMethodParams});\n\n`;

        // Encontrar todos ordenados por los campos de la clave compuesta
        const pkQueryParams = pkParams.map(pk => `e.id.${pk.nombre}`).join(", ");
        repo += `    // Encontrar todos ordenados por clave compuesta descendente\n`;
        repo += `    @Query("SELECT e FROM ${className} e ORDER BY ${pkQueryParams} DESC")\n`;
        repo += `    List<${className}> findAllOrderById();\n\n`;

        // Método estándar para verificar existencia por ID compuesto
        repo += `    // Verificar existencia por ID compuesto\n`;
        repo += `    boolean existsById(${className}Id id);\n\n`;
    }

    repo += `    // Contar total de registros\n`;
    repo += `    @Query("SELECT COUNT(e) FROM ${className} e")\n`;
    repo += `    Long countTotal();\n\n`;

    repo += `}\n`;
    return repo;
}

function generarController(tabla, packageName, proyecto) {
    const className = capitalize(tabla.nombre);
    const controllerName = `${className}Controller`;
    const serviceName = `${className}Service`;
    const dtoName = `${className}DTO`;
    const nombreUsuario = obtenerNombreUsuarioActual();
    const pkg = packageName.toLowerCase();

    const pkFields = tabla.atributos?.filter(attr => attr.esPK) || [];
    const pkType = pkFields.length > 1 ? `${className}Id` : mapearTipoSpringBoot(pkFields[0]?.tipo_dato || 'Long');

    let controller = `package ${pkg}.controllers;\n\n`;

    controller += `import ${pkg}.services.${serviceName};\n`;
    controller += `import ${pkg}.dto.${dtoName};\n`;
    controller += `import org.springframework.beans.factory.annotation.Autowired;\n`;
    controller += `import org.springframework.http.ResponseEntity;\n`;
    controller += `import org.springframework.web.bind.annotation.*;\n`;
    controller += `import jakarta.validation.Valid;\n`;
    controller += `import java.util.*;\n\n`;

    controller += `/**\n`;
    controller += ` * Controller: ${controllerName}\n`;
    controller += ` * API REST para ${tabla.nombre}\n`;
    controller += ` * Generado por: ${nombreUsuario}\n`;
    controller += ` * Fecha: ${new Date().toLocaleString('es-ES')}\n`;
    controller += ` */\n`;

    controller += `@RestController\n`;
    controller += `@RequestMapping("/api/${tabla.nombre.toLowerCase()}")\n`;
    controller += `@CrossOrigin(origins = "*")\n`;
    controller += `public class ${controllerName} {\n\n`;

    controller += `    @Autowired\n`;
    controller += `    private ${serviceName} ${camelize(tabla.nombre)}Service;\n\n`;

    const nombreCamel = camelize(tabla.nombre);

    // === Listar ===
    controller += `    @GetMapping\n`;
    controller += `    public ResponseEntity<List<${dtoName}>> listar() {\n`;
    controller += `        return ResponseEntity.ok(${nombreCamel}Service.listar());\n`;
    controller += `    }\n\n`;

    // === Buscar por ID ===
    if (pkFields.length === 1) {
        const pkParam = camelize(pkFields[0].nombre);
        const pkType = mapearTipoSpringBoot(pkFields[0].tipo_dato);
        controller += `    @GetMapping("/{${pkParam}}")\n`;
        controller += `    public ResponseEntity<${dtoName}> buscarPorId(@PathVariable ${pkType} ${pkParam}) {\n`;
        controller += `        return ${nombreCamel}Service.buscarPorId(${pkParam})\n`;
        controller += `                .map(ResponseEntity::ok)\n`;
        controller += `                .orElse(ResponseEntity.notFound().build());\n`;
        controller += `    }\n\n`;
    } else {
        const pkParams = pkFields.map(pk => `@PathVariable ${mapearTipoSpringBoot(pk.tipo_dato)} ${camelize(pk.nombre)}`).join(", ");
        const pkArgs = pkFields.map(pk => camelize(pk.nombre)).join(", ");
        controller += `    @GetMapping("/{${pkFields.map(pk => camelize(pk.nombre)).join("}/{")}}")\n`;
        controller += `    public ResponseEntity<${dtoName}> buscarPorId(${pkParams}) {\n`;
        controller += `        return ${nombreCamel}Service.buscarPorId(${pkArgs})\n`;
        controller += `                .map(ResponseEntity::ok)\n`;
        controller += `                .orElse(ResponseEntity.notFound().build());\n`;
        controller += `    }\n\n`;
    }

    // === Guardar ===
    controller += `    @PostMapping\n`;
    controller += `    public ResponseEntity<${dtoName}> guardar(@Valid @RequestBody ${dtoName} ${nombreCamel}DTO) {\n`;
    controller += `        ${dtoName} guardado = ${nombreCamel}Service.guardar(${nombreCamel}DTO);\n`;
    controller += `        return ResponseEntity.status(201).body(guardado);\n`;
    controller += `    }\n\n`;

    // === Actualizar ===
    if (pkFields.length === 1) {
        const pkParam = camelize(pkFields[0].nombre);
        const pkType = mapearTipoSpringBoot(pkFields[0].tipo_dato);
        controller += `    @PutMapping("/{${pkParam}}")\n`;
        controller += `    public ResponseEntity<${dtoName}> actualizar(@PathVariable ${pkType} ${pkParam}, @Valid @RequestBody ${dtoName} ${nombreCamel}DTO) {\n`;
        controller += `        return ${nombreCamel}Service.actualizar(${pkParam}, ${nombreCamel}DTO)\n`;
        controller += `                .map(ResponseEntity::ok)\n`;
        controller += `                .orElse(ResponseEntity.notFound().build());\n`;
        controller += `    }\n\n`;
    } else {
        const pkParams = pkFields.map(pk => `@PathVariable ${mapearTipoSpringBoot(pk.tipo_dato)} ${camelize(pk.nombre)}`).join(", ");
        const pkArgs = pkFields.map(pk => camelize(pk.nombre)).join(", ");
        controller += `    @PutMapping("/{${pkFields.map(pk => camelize(pk.nombre)).join("}/{")}}")\n`;
        controller += `    public ResponseEntity<${dtoName}> actualizar(${pkParams}, @Valid @RequestBody ${dtoName} ${nombreCamel}DTO) {\n`;
        controller += `        return ${nombreCamel}Service.actualizar(${pkArgs}, ${nombreCamel}DTO)\n`;
        controller += `                .map(ResponseEntity::ok)\n`;
        controller += `                .orElse(ResponseEntity.notFound().build());\n`;
        controller += `    }\n\n`;
    }

    // === Eliminar ===
    if (pkFields.length === 1) {
        const pkParam = camelize(pkFields[0].nombre);
        const pkType = mapearTipoSpringBoot(pkFields[0].tipo_dato);
        controller += `    @DeleteMapping("/{${pkParam}}")\n`;
        controller += `    public ResponseEntity<Void> eliminar(@PathVariable ${pkType} ${pkParam}) {\n`;
        controller += `        boolean eliminado = ${nombreCamel}Service.eliminar(${pkParam});\n`;
        controller += `        return eliminado ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();\n`;
        controller += `    }\n\n`;
    } else {
        const pkParams = pkFields.map(pk => `@PathVariable ${mapearTipoSpringBoot(pk.tipo_dato)} ${camelize(pk.nombre)}`).join(", ");
        const pkArgs = pkFields.map(pk => camelize(pk.nombre)).join(", ");
        controller += `    @DeleteMapping("/{${pkFields.map(pk => camelize(pk.nombre)).join("}/{")}}")\n`;
        controller += `    public ResponseEntity<Void> eliminar(${pkParams}) {\n`;
        controller += `        boolean eliminado = ${nombreCamel}Service.eliminar(${pkArgs});\n`;
        controller += `        return eliminado ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();\n`;
        controller += `    }\n\n`;
    }

    // === Contar ===
    controller += `    @GetMapping("/contar")\n`;
    controller += `    public ResponseEntity<Long> contar() {\n`;
    controller += `        return ResponseEntity.ok(${nombreCamel}Service.contar());\n`;
    controller += `    }\n\n`;

    // === Existe ===
    if (pkFields.length === 1) {
        const pkParam = camelize(pkFields[0].nombre);
        const pkType = mapearTipoSpringBoot(pkFields[0].tipo_dato);
        controller += `    @GetMapping("/{${pkParam}}/existe")\n`;
        controller += `    public ResponseEntity<Boolean> existe(@PathVariable ${pkType} ${pkParam}) {\n`;
        controller += `        return ResponseEntity.ok(${nombreCamel}Service.existe(${pkParam}));\n`;
        controller += `    }\n\n`;
    } else {
        const pkParams = pkFields.map(pk => `@PathVariable ${mapearTipoSpringBoot(pk.tipo_dato)} ${camelize(pk.nombre)}`).join(", ");
        const pkArgs = pkFields.map(pk => camelize(pk.nombre)).join(", ");
        controller += `    @GetMapping("/{${pkFields.map(pk => camelize(pk.nombre)).join("}/{")}}/existe")\n`;
        controller += `    public ResponseEntity<Boolean> existe(${pkParams}) {\n`;
        controller += `        return ResponseEntity.ok(${nombreCamel}Service.existe(${pkArgs}));\n`;
        controller += `    }\n\n`;
    }

    controller += `}\n`;
    return controller;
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
// FUNCIONES DE GENERACIÓN DE ARCHIVOS
// ========================================

function generarZipSpringBoot(proyecto, opciones) {
    return new Promise((resolve, reject) => {
        try {
            if (typeof JSZip === 'undefined') {
                const script = document.createElement('script');
                script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
                script.onload = () => {
                    crearZipConDatos(proyecto, opciones).then(resolve).catch(reject);
                };
                script.onerror = () => {
                    reject(new Error('Error al cargar JSZip'));
                };
                document.head.appendChild(script);
            } else {
                crearZipConDatos(proyecto, opciones).then(resolve).catch(reject);
            }
        } catch (error) {
            reject(error);
        }
    });
}

function crearZipConDatos(proyecto, opciones) {
    return new Promise((resolve, reject) => {
        try {
            const zip = new JSZip();
            const packageName = opciones.packageName || `com.example.${proyecto.nombre.toLowerCase().replace(/[^a-zA-Z0-9]/g, '')}`;

            // console.log('📦 Creando estructura de archivos Spring Boot...');

            // Crear estructura de carpetas Spring Boot
            const carpetaEntities = zip.folder('entities');
            const carpetaRepositories = zip.folder('repositories');
            const carpetaServices = zip.folder('services');
            const carpetaControllers = zip.folder('controllers');
            const carpetaDTO = zip.folder('dto');
            const carpetaMigraciones = zip.folder('migrations');

            // Generar archivos para cada tabla válida
            if (proyecto.tablas && proyecto.tablas.length > 0) {
                proyecto.tablas.forEach(tabla => {
                    if (tabla.esIntermedia) {
                        // console.log(`⏭️ Omitiendo tabla intermedia: ${tabla.nombre}`);
                        return; // No generar archivos para tablas intermedias
                    }

                    const className = capitalize(tabla.nombre);
                    // console.log(`📝 Generando archivos para: ${className}`);

                    // 1. Entity
                    const { entidad, embeddable } = generarEntidadJPA(tabla, proyecto, packageName);
                    carpetaEntities.file(`${className}.java`, entidad);

                    if (embeddable) {
                        carpetaEntities.file(`${className}Id.java`, embeddable);
                    }

                    // 2. Repository
                    const repositoryContent = generarRepository(tabla, packageName);
                    carpetaRepositories.file(`${className}Repository.java`, repositoryContent);

                    // 3. Service
                    const serviceContent = generarService(tabla, packageName, proyecto);
                    carpetaServices.file(`${className}Service.java`, serviceContent);

                    // 4. Controller
                    const controllerContent = generarController(tabla, packageName, proyecto);
                    carpetaControllers.file(`${className}Controller.java`, controllerContent);

                    // 5. DTO
                    const dtoContent = generarDTO(tabla, proyecto, packageName);
                    carpetaDTO.file(`${className}DTO.java`, dtoContent);
                });
            }

            // Otros archivos del proyecto
            const postmanJson = generarPostmanCollectionJson(proyecto, opciones);
            zip.file('postman_collection.json', postmanJson);

            const migracionContent = generarMigracion(proyecto);
            carpetaMigraciones.file('create_all_tables.sql', migracionContent);

            const applicationProperties = generarApplicationProperties(proyecto);
            zip.file('application.properties', applicationProperties);

            const readmeContent = generarReadmeSpringBootAPI(proyecto, opciones);
            zip.file('README.md', readmeContent);

            const buildGradleContent = generarBuildGradle(proyecto);
            zip.file('build.gradle', buildGradleContent);

            // console.log('✅ Estructura de archivos creada exitosamente');

            // Generar el ZIP
            zip.generateAsync({
                type: 'blob',
                compression: 'DEFLATE',
                compressionOptions: { level: 6 }
            }).then(content => {
                const nombreZip = `${opciones.filename || proyecto.nombre}-SpringBoot-API.zip`;
                descargarArchivo(content, nombreZip);
                // console.log(`🎉 ZIP Spring Boot API generado: ${nombreZip}`);
                resolve(nombreZip);
            }).catch(reject);

        } catch (error) {
            console.error('❌ Error creando ZIP:', error);
            reject(error);
        }
    });
}

function generarPostmanCollectionJson(proyecto, opciones) {
    const nombreProyecto = proyecto.nombre || 'API Spring Boot';
    const hostParts = ["localhost"];
    const port = "8080";
    const basePath = ["api"];

    const collection = {
        info: {
            name: nombreProyecto,
            _postman_id: `postman-${Date.now()}`,
            schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
        },
        item: []
    };

    const headers = [{ key: "Content-Type", value: "application/json" }];

    function construirUrl(pathExtra, tablaNombre) {
        const path = [...basePath, tablaNombre];
        if (pathExtra) path.push(...pathExtra.split('/'));
        return {
            raw: `http://localhost:${port}/${[...basePath, tablaNombre, ...(pathExtra ? pathExtra.split('/') : [])].join('/')}`,
            protocol: "http",
            host: hostParts,
            port: port,
            path: path
        };
    }

    // Crear carpeta por cada tabla (omitir intermedias)
    (proyecto.tablas || []).filter(tabla => !tabla.esIntermedia).forEach(tabla => {
        const tablaNombre = tabla.nombre.toLowerCase();
        const className = capitalize(tabla.nombre);

        const sampleBody = tabla.atributos?.filter(attr => !attr.esPK).reduce((obj, attr) => {
            if (attr.esFK) {
                obj[camelize(attr.nombre)] = 1; // FK como número
            } else {
                const tipo = mapearTipoSpringBoot(attr.tipo_dato);
                obj[camelize(attr.nombre)] = tipo === 'String' ? 'ejemplo' :
                    tipo === 'Integer' ? 123 :
                        tipo === 'Double' ? 99.99 : 'valor';
            }
            return obj;
        }, {}) || {};

        const folder = {
            name: `📁 ${className}`,
            item: [
                // GET ALL
                {
                    name: `GET - Listar ${className}`,
                    request: {
                        method: "GET",
                        header: [],
                        url: construirUrl('', tablaNombre)
                    }
                },
                // GET by ID
                {
                    name: `GET - Buscar ${className} por ID`,
                    request: {
                        method: "GET",
                        header: [],
                        url: construirUrl(':id', tablaNombre)
                    }
                },
                // POST
                {
                    name: `POST - Crear ${className}`,
                    request: {
                        method: "POST",
                        header: headers,
                        body: {
                            mode: "raw",
                            raw: JSON.stringify(sampleBody, null, 2)
                        },
                        url: construirUrl('', tablaNombre)
                    }
                },
                // PUT
                {
                    name: `PUT - Actualizar ${className}`,
                    request: {
                        method: "PUT",
                        header: headers,
                        body: {
                            mode: "raw",
                            raw: JSON.stringify(sampleBody, null, 2)
                        },
                        url: construirUrl(':id', tablaNombre)
                    }
                },
                // DELETE
                {
                    name: `DELETE - Eliminar ${className}`,
                    request: {
                        method: "DELETE",
                        header: [],
                        url: construirUrl(':id', tablaNombre)
                    }
                },
                // CONTAR
                {
                    name: `GET - Contar ${className}`,
                    request: {
                        method: "GET",
                        header: [],
                        url: construirUrl('contar', tablaNombre)
                    }
                },
                // EXISTE
                {
                    name: `GET - Existe ${className}`,
                    request: {
                        method: "GET",
                        header: [],
                        url: construirUrl(':id/existe', tablaNombre)
                    }
                }
            ]
        };

        collection.item.push(folder);
    });

    return JSON.stringify(collection, null, 2);
}

function generarMigracion(proyecto) {
    const nombreUsuario = obtenerNombreUsuarioActual();
    let migracion = `-- ====================================================\n`;
    migracion += `-- MIGRACIÓN COMPLETA - ${proyecto.nombre}\n`;
    migracion += `-- Generado por: ${nombreUsuario}\n`;
    migracion += `-- Fecha: ${new Date().toLocaleString('es-ES')}\n`;
    migracion += `-- Total de tablas: ${proyecto.tablas ? proyecto.tablas.length : 0}\n`;
    migracion += `-- ====================================================\n\n`;

    // Crear base de datos
    const nombreDB = proyecto.nombre.replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase();
    migracion += `-- Crear base de datos\n`;
    migracion += `CREATE DATABASE IF NOT EXISTS ${nombreDB};\n`;
    migracion += `USE ${nombreDB};\n\n`;

    migracion += `-- ====================================================\n`;
    migracion += `-- CREACIÓN DE TABLAS\n`;
    migracion += `-- ====================================================\n\n`;

    // Generar SQL para cada tabla
    proyecto.tablas.forEach((tabla, index) => {
        migracion += `-- ${index + 1}. Tabla: ${tabla.nombre}\n`;
        migracion += `${(tabla.sqlDescripcion || '').trim()}\n\n`;
    });

    return migracion;
}

function generarBuildGradle(proyecto) {
    return `plugins {
    id 'java'
    id 'org.springframework.boot' version '3.5.6'
    id 'io.spring.dependency-management' version '1.1.7'
}

group = '${proyecto.group || "com.example"}'
version = '${proyecto.version || "0.0.1-SNAPSHOT"}'
description = '${proyecto.description || "Spring Boot API"}'

java {
    toolchain {
        languageVersion = JavaLanguageVersion.of(17)
    }
}

repositories {
    mavenCentral()
}

dependencies {
    // Starter principal para aplicaciones web REST
    implementation 'org.springframework.boot:spring-boot-starter-web'

    // Starter para JPA/Hibernate
    implementation 'org.springframework.boot:spring-boot-starter-data-jpa'

    // Validación con @Valid, @NotNull, etc.
    implementation 'org.springframework.boot:spring-boot-starter-validation'

    // Driver de MySQL
    runtimeOnly 'com.mysql:mysql-connector-j'

    // Hot reload para desarrollo
    developmentOnly 'org.springframework.boot:spring-boot-devtools'

    // Tests
    testImplementation 'org.springframework.boot:spring-boot-starter-test'
    testRuntimeOnly 'org.junit.platform:junit-platform-launcher'
}

tasks.named('test') {
    useJUnitPlatform()
}`;
}

function generarApplicationProperties(proyecto) {
    const nombreDB = proyecto.nombre.replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase();

    let properties = `# ====================================================\n`;
    properties += `# CONFIGURACIÓN DE SPRING BOOT - ${proyecto.nombre}\n`;
    properties += `# Archivo generado automáticamente\n`;
    properties += `# ====================================================\n\n`;

    // Nombre de la aplicación
    properties += `# Nombre de la aplicación\n`;
    properties += `spring.application.name=${proyecto.nombre}\n\n`;

    // Configuración del servidor
    properties += `# Configuración del servidor\n`;
    properties += `server.port=8080\n\n`;

    // Configuración de la base de datos MySQL
    properties += `# Configuración de la base de datos MySQL\n`;
    properties += `spring.datasource.url=jdbc:mysql://localhost:3306/${nombreDB}?createDatabaseIfNotExist=true&allowPublicKeyRetrieval=true&useSSL=false\n`;
    properties += `spring.datasource.username=root\n`;
    properties += `spring.datasource.password=\n`;
    properties += `spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver\n\n`;

    // Configuración de JPA / Hibernate
    properties += `# Configuración de JPA / Hibernate\n`;
    properties += `spring.jpa.hibernate.ddl-auto=update\n`;
    properties += `spring.jpa.show-sql=true\n`;
    properties += `spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQL8Dialect\n`;
    properties += `spring.jpa.properties.hibernate.format_sql=true\n\n`;

    // Configuración de logging
    properties += `# Configuración de logging\n`;
    properties += `logging.level.org.springframework.web=INFO\n`;
    properties += `logging.level.org.hibernate.SQL=DEBUG\n`;
    properties += `logging.level.org.hibernate.type.descriptor.sql.BasicBinder=TRACE\n\n`;

    // Configuración de CORS
    properties += `# Configuración de CORS\n`;
    properties += `cors.allowed-origins=http://localhost:3000,http://localhost:4200\n`;
    properties += `cors.allowed-methods=GET,POST,PUT,DELETE,OPTIONS\n`;
    properties += `cors.allowed-headers=*\n\n`;

    // Configuración de serialización JSON
    properties += `# Configuración de serialización JSON\n`;
    properties += `spring.jackson.deserialization.fail-on-unknown-properties=false\n`;
    properties += `spring.jackson.serialization.fail-on-empty-beans=false\n\n`;

    return properties;
}

function generarReadmeSpringBootAPI(proyecto, opciones) {
    const packageName = opciones.packageName || `com.example.${proyecto.nombre.toLowerCase()}`;
    const nombreDB = proyecto.nombre.replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase();

    let readme = `# ${proyecto.nombre} - API REST Spring Boot\n\n`;
    readme += `🚀 API REST generada automáticamente desde el Diagramador SQL.\n\n`;

    readme += `-----------------------------------------\n\n`;
    readme += `## 🌐 URL Base\n`;
    readme += `\`http://localhost:8080/api\`\n\n`;
    readme += `-----------------------------------------\n\n`;

    readme += `## 📁 Estructura del Proyecto\n\n`;
    readme += `\`\`\`\n`;
    readme += `├── entities/          # Entidades JPA\n`;
    readme += `├── repositories/      # Repositorios Spring Data\n`;
    readme += `├── services/          # Lógica de negocio\n`;
    readme += `├── controllers/       # Controladores REST\n`;
    readme += `├── dto/              # Data Transfer Objects\n`;
    readme += `├── migrations/       # Scripts de migración SQL\n`;
    readme += `├── build.gradle      # Dependencias Gradle\n`;
    readme += `└── application.properties\n`;
    readme += `\`\`\`\n\n`;

    readme += `##  Tablas y Endpoints\n\n`;
    if (proyecto.tablas && proyecto.tablas.length > 0) {
        proyecto.tablas.filter(tabla => !tabla.esIntermedia).forEach(tabla => {
            const baseUrl = `/api/${tabla.nombre.toLowerCase()}`;
            readme += `### ${tabla.nombre}\n\n`;
            readme += `| Método | Endpoint | Descripción |\n`;
            readme += `|--------|----------|-------------|\n`;
            readme += `| GET | \`${baseUrl}\` | Listar todos |\n`;
            readme += `| GET | \`${baseUrl}/{id}\` | Buscar por ID |\n`;
            readme += `| POST | \`${baseUrl}\` | Crear nuevo |\n`;
            readme += `| PUT | \`${baseUrl}/{id}\` | Actualizar |\n`;
            readme += `| DELETE | \`${baseUrl}/{id}\` | Eliminar |\n`;
            readme += `| GET | \`${baseUrl}/contar\` | Contar total |\n`;
            readme += `| GET | \`${baseUrl}/{id}/existe\` | Verificar existencia |\n\n`;
        });
    }

    readme += `## 🚀 Configuración e Instalación\n\n`;
    readme += `### 1. Prerrequisitos\n`;
    readme += `- Java 17 o superior\n`;
    readme += `- Gradle 8+\n`;
    readme += `- MySQL 8.0+\n\n`;

    readme += `### 2. Base de Datos\n`;
    readme += `\`\`\`SQL Migraciones\n`;
    readme += `-- Se ejecuta y se migra automaticamente al arrancar el proyecto\n`;
    readme += `\`\`\`\n\n`;

    readme += `### 3. Configuración\n`;
    readme += `Edita \`application.properties\`:\n`;
    readme += `\`\`\`properties\n`;
    readme += `spring.datasource.username=tu_usuario\n`;
    readme += `spring.datasource.password=tu_contraseña\n`;
    readme += `\`\`\`\n\n`;

    readme += `### 4. Ejecutar\n`;
    readme += `\`\`\`bash\n`;
    readme += `# Compilar y ejecutar\n`;
    readme += `./gradlew bootRun\n\n`;
    readme += `# O compilar JAR\n`;
    readme += `./gradlew build\n`;
    readme += `java -jar build/libs/${proyecto.nombre.toLowerCase()}-0.0.1-SNAPSHOT.jar\n`;
    readme += `\`\`\`\n\n`;

    readme += `##  Pruebas con Postman\n\n`;
    readme += `Importa el archivo \`postman_collection.json\` en Postman para probar todos los endpoints.\n\n`;

    readme += `## 📋 Características\n\n`;
    readme += ` **API REST completa** - CRUD para todas las entidades\n`;
    readme += ` **DTOS Validaciones automáticas** -  Validaciones en DTOs\n`;
    readme += ` **Relaciones JPA** - Foreign Keys mapeadas automáticamente\n`;
    readme += ` **Migración SQL** - Script completo para crear BD\n`;
    readme += ` **CORS habilitado** - Listo para frontend\n`;
    readme += ` **Manejo de errores** - Respuestas HTTP apropiadas\n`;
    readme += ` **Transacciones** - @Transactional en servicios\n\n`;




    return readme;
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

// ========================================
// FUNCIONES DE COMPATIBILIDAD
// ========================================

if (typeof module !== "undefined" && module.exports) {
    module.exports = {
        procesarDatosProyecto,
        exportarSpringBoot: window.exportarSpringBoot,
        obtenerDatosProyectoLimpios,
        enriquecerRelacionesSpringBoot
    };
} else {
    window.procesarDatosProyecto = procesarDatosProyecto;
}

// console.log('✅ spring_boot.js mejorado cargado exitosamente');
