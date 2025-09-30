function parsearSQLParaGuardar(sqlContent) {
    const tablas = [];
    const relaciones = [];
    const regexTable = /CREATE\s+TABLE\s+([a-zA-Z_][\w]*)\s*\(([^;]*)\);/gi;
    let match;

    // Obtener posiciones del diagrama GoJS
    const posicionesTablas = {};
    if (myDiagram && myDiagram.model && myDiagram.model.nodeDataArray) {
        myDiagram.model.nodeDataArray.forEach(node => {
            if (node.key && node.loc) {
                // node.loc es un string como "120 80", convertir a números
                const coordenadas = node.loc.split(' ');
                posicionesTablas[node.key] = {
                    x: parseFloat(coordenadas[0]) || 0,
                    y: parseFloat(coordenadas[1]) || 0
                };
            }
        });
    }

    // Obtener información de cardinalidades del diagrama
    const cardinalidadesRelaciones = {};
    if (myDiagram && myDiagram.model && myDiagram.model.linkDataArray) {
        myDiagram.model.linkDataArray.forEach(link => {
            if (link.from && link.to) {
                const relacionKey = `${link.from}_${link.to}`;
                cardinalidadesRelaciones[relacionKey] = {
                    cardinalidad_tabla1: link.fromCardinality || null,
                    cardinalidad_tabla2: link.toCardinality || null
                };

                // También crear la relación inversa por si acaso
                const relacionKeyInversa = `${link.to}_${link.from}`;
                cardinalidadesRelaciones[relacionKeyInversa] = {
                    cardinalidad_tabla1: link.toCardinality || null,
                    cardinalidad_tabla2: link.fromCardinality || null
                };
            }
        });
    }

    while ((match = regexTable.exec(sqlContent)) !== null) {
        const nombreTabla = match[1].trim();
        const cuerpoTabla = match[2].trim();

        // Obtener posiciones de esta tabla
        const posicion = posicionesTablas[nombreTabla] || {
            x: null,
            y: null
        };

        const tabla = {
            nombre: nombreTabla,
            sql_descripcion: match[0], // La declaración completa CREATE TABLE
            eje_x: posicion.x,
            eje_y: posicion.y,
            atributos: []
        };

        // Parsear líneas del cuerpo de la tabla
        const lineas = cuerpoTabla.split(/\r?\n/)
            .map(linea => linea.trim())
            .filter(linea => linea && !linea.startsWith('PRIMARY KEY') && !linea.startsWith('FOREIGN KEY'));

        for (const linea of lineas) {
            if (linea.includes('PRIMARY KEY') || linea.includes('FOREIGN KEY') || linea.includes('ON DELETE') ||
                linea.includes('ON UPDATE')) {
                continue;
            }

            // Parsear atributo: nombre tipo [not null] [,]
            const matchAtributo = linea.match(
                /^([a-zA-Z_][\w]*)\s+([a-zA-Z0-9_(),\s]+?)(?:\s+(not\s+null))?\s*,?\s*$/i);

            if (matchAtributo) {
                const nombreAtributo = matchAtributo[1];
                const tipoCompleto = matchAtributo[2].trim();
                const notNull = matchAtributo[3];

                // Extraer el tipo base (sin parámetros)
                const tipoBase = tipoCompleto.split('(')[0].toLowerCase();

                const atributo = {
                    nombre: nombreAtributo,
                    tipo_dato: tipoCompleto,
                    is_nulo: !notNull, // Si no tiene "not null", entonces es nullable
                    is_pk: false,
                    is_fk: false
                };

                tabla.atributos.push(atributo);
            }
        }

        // Detectar PRIMARY KEY
        const primaryKeyMatch = cuerpoTabla.match(/PRIMARY\s+KEY\s*\(([^)]+)\)/i);
        if (primaryKeyMatch) {
            const camposPK = primaryKeyMatch[1].split(',').map(campo => campo.trim());

            tabla.atributos.forEach(attr => {
                if (camposPK.includes(attr.nombre)) {
                    attr.is_pk = true;
                }
            });
        }

        // Detectar FOREIGN KEY
        const foreignKeyMatches = cuerpoTabla.match(/FOREIGN\s+KEY\s*\([^)]+\)/gi);
        if (foreignKeyMatches) {
            foreignKeyMatches.forEach(fkMatch => {
                const fkField = fkMatch.match(/FOREIGN\s+KEY\s*\(([^)]+)\)/i);
                if (fkField) {
                    const campoFK = fkField[1].trim();

                    // Extraer información de la relación
                    const referencesMatch = cuerpoTabla.match(new RegExp(
                        `FOREIGN\\s+KEY\\s*\\(${campoFK}\\)\\s*REFERENCES\\s+([a-zA-Z_][\\w]*)\\s*\\(([^)]+)\\)`,
                        'i'
                    ));

                    tabla.atributos.forEach(attr => {
                        if (attr.nombre === campoFK) {
                            attr.is_fk = true;
                            if (referencesMatch) {
                                attr.tabla_id_referenciada = referencesMatch[1].trim();
                            }
                            // console.log(`FK detectada: ${campoFK} → ${attr.tabla_id_referenciada}`);

                        }
                    });

                    if (referencesMatch) {
                        const tablaReferenciada = referencesMatch[1];

                        const relacionKey1 = `${nombreTabla}_${tablaReferenciada}`;
                        const relacionKey2 = `${tablaReferenciada}_${nombreTabla}`;

                        let cardinalidades = cardinalidadesRelaciones[relacionKey1] ||
                            cardinalidadesRelaciones[relacionKey2] || {
                            cardinalidad_tabla1: null,
                            cardinalidad_tabla2: null
                        };

                        relaciones.push({
                            tabla1_nombre: nombreTabla,
                            carnalidad_tabla1: cardinalidades.cardinalidad_tabla1,
                            tabla2_nombre: tablaReferenciada,
                            carnalidad_tabla2: cardinalidades.cardinalidad_tabla2
                        });
                    }
                }
            });
        }

        tablas.push(tabla);
    }

    // console.log('Datos parseados para guardar:', {
    //     tablas,
    //     relaciones
    // }); // Para debug

    return {
        tablas: tablas,
        relaciones: relaciones
    };
}
