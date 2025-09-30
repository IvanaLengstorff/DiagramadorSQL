const $ = go.GraphObject.make;
let myDiagram;

function initGoJS() {
    myDiagram = $(go.Diagram, 'myDiagramDiv', {
        'undoManager.isEnabled': true,
        layout: $(go.ForceDirectedLayout, {
            defaultSpringLength: 80
        }),
    });

    const itemTempl = $(go.Panel, 'Horizontal', {
        margin: new go.Margin(2, 0)
    },
        $(go.Shape, {
            desiredSize: new go.Size(10, 10),
            strokeWidth: 0,
            margin: new go.Margin(0, 4, 0, 0)
        }, new go.Binding('figure'), new go.Binding('fill', 'color')),
        $(go.TextBlock, {
            font: '13px sans-serif',
            stroke: 'white'
        }, new go.Binding('text', 'display'))
    );

    const foreignKeyTempl = $(go.Panel, 'Horizontal', {
        margin: new go.Margin(2, 0)
    },
        $(go.Shape, {
            desiredSize: new go.Size(10, 10),
            strokeWidth: 0,
            margin: new go.Margin(0, 4, 0, 0)
        },
            new go.Binding('figure', 'display', function (display) {
                if (display.includes(' → ')) return 'Triangle'; // Herencia
                if (display.includes('[Composición]')) return 'Diamond'; // Composición
                if (display.includes('[Agregación]')) return 'Diamond'; // Agregación
                if (display.includes('[Recursiva]')) return 'Circle'; // Recursiva
                return 'TriangleRight'; // FK normal
            }),
            new go.Binding('fill', 'display', function (display) {
                if (display.includes(' → ')) return 'white'; // Herencia
                if (display.includes('[Composición]')) return 'black'; // Composición
                if (display.includes('[Agregación]')) return 'white'; // Agregación
                if (display.includes('[Recursiva]')) return '#f97316'; // Recursiva
                return '#f59e0b'; // FK normal
            }),
            new go.Binding('stroke', 'display', function (display) {
                if (display.includes('[Composición]') || display.includes('[Agregación]')) {
                    return '#10b981'; // Verde para composición/agregación
                }
                return 'transparent';
            })),
        $(go.TextBlock, {
            font: '13px sans-serif'
        },
            new go.Binding('stroke', 'display', function (display) {
                if (display.includes(' → ')) return 'white'; // Herencia
                if (display.includes('[Composición]') || display.includes('[Agregación]'))
                    return '#10b981'; // Composición/Agregación
                if (display.includes('[Recursiva]')) return '#f97316'; // Recursiva
                return '#fbbf24'; // FK normal
            }),
            new go.Binding('text', 'display'))
    );

    myDiagram.nodeTemplate = $(go.Node, 'Auto',
        $(go.Shape, 'RoundedRectangle', {
            strokeWidth: 2
        },
            // Colores según el tipo de tabla
            new go.Binding('fill', 'tableType', function (type) {
                if (type === 'intermediate') return '#2d1b69'; // Púrpura para muchos a muchos
                if (type === 'composition')
                    return '#1e293b'; // Normal para composición (será igual al padre)
                return '#1e293b'; // Color normal
            }),
            new go.Binding('stroke', 'tableType', function (type) {
                if (type === 'intermediate') return '#8b5cf6'; // Borde púrpura para muchos a muchos
                if (type === 'composition') return '#e2e8f0'; // Borde normal para composición
                return '#e2e8f0'; // Color normal
            })),
        $(go.Panel, 'Table', {
            margin: 8,
            stretch: go.GraphObject.Fill
        },
            $(go.RowColumnDefinition, {
                row: 0,
                sizing: go.RowColumnDefinition.None
            }),
            // Título con indicador de tabla intermedia
            $(go.TextBlock, {
                row: 0,
                alignment: go.Spot.Center,
                font: 'bold 16px sans-serif',
                stroke: 'White'
            }, new go.Binding('text', '', function (data) {
                if (data.tableType === 'intermediate')
                    return `🔗 ${data.key}`; // Icono de enlace para muchos a muchos
                if (data.tableType === 'composition')
                    return `� ${data.key}`; // Icono de caja para composición
                return data.key;
            })),
            // Subtítulo para tablas intermedias
            $(go.TextBlock, {
                row: 0.5,
                alignment: go.Spot.Center,
                font: '10px sans-serif',
                margin: new go.Margin(0, 0, 4, 0)
            }, new go.Binding('text', 'relationshipText'),
                new go.Binding('visible', 'relationshipText', function (text) {
                    return !!text;
                }),
                new go.Binding('stroke', 'tableType', function (type) {
                    if (type === 'intermediate') return '#8b5cf6'; // Púrpura para muchos a muchos
                    if (type === 'composition') return '#8b5cf6'; // Púrpura para composición
                    return '#8b5cf6';
                })),
            $(go.TextBlock, {
                row: 1,
                alignment: go.Spot.Left,
                font: 'bold 14px sans-serif',
                margin: new go.Margin(6, 0, 2, 0),
                stroke: '#cbd5e1',
                text: 'Atributos'
            }),
            $(go.Panel, 'Vertical', {
                row: 2,
                alignment: go.Spot.Left,
                stretch: go.GraphObject.Horizontal,
                defaultAlignment: go.Spot.Left,
                itemTemplate: itemTempl
            }, new go.Binding('itemArray', 'fields')),
            $(go.TextBlock, {
                row: 3,
                alignment: go.Spot.Left,
                font: 'bold 14px sans-serif',
                margin: new go.Margin(6, 0, 2, 0),
                stroke: '#fbbf24',
                text: 'Foreign Keys'
            }, new go.Binding('visible', 'foreignKeys', function (fks) {
                return fks && fks.length > 0;
            })),
            $(go.Panel, 'Vertical', {
                row: 4,
                alignment: go.Spot.Left,
                stretch: go.GraphObject.Horizontal,
                defaultAlignment: go.Spot.Left,
                itemTemplate: foreignKeyTempl
            }, new go.Binding('itemArray', 'foreignKeys'))
        )
    );

    // Template para las líneas de conexión
    myDiagram.linkTemplate = $(go.Link, {
        routing: go.Link.AvoidsNodes,
        curve: go.Link.JumpOver,
        corner: 5,
        toShortLength: 4,
        relinkableFrom: true,
        relinkableTo: true,
        reshapable: true
    },
        new go.Binding('points').makeTwoWay(),
        $(go.Shape, // línea
            {
                isPanelMain: true,
                strokeWidth: 2
            },
            new go.Binding('stroke', '', function (data) {
                // Determinar el color basado en los tipos de tabla conectadas
                if (data.relationshipType === 'inheritance') return '#e2e8f0';
                if (data.relationshipType === 'composition' || data.relationshipType === 'aggregation')
                    return '#10b981';

                // Para relaciones muchos a muchos, usar amarillo
                // Necesitamos acceder a los datos del diagrama para verificar
                const fromNode = myDiagram.model.nodeDataArray.find(n => n.key === data.from);
                const toNode = myDiagram.model.nodeDataArray.find(n => n.key === data.to);

                if ((fromNode && fromNode.tableType === 'intermediate') || (toNode && toNode.tableType ===
                    'intermediate')) {
                    return '#fbbf24'; // Amarillo para muchos a muchos
                }

                if (data.relationshipType === 'recursive') return '#f97316'; // Naranja para recursivas
                return '#fbbf24'; // FK normal
            })),
        // Rombo para composición/agregación
        $(go.Shape, {
            segmentIndex: 0,
            segmentFraction: 0.2,
            strokeWidth: 2,
            desiredSize: new go.Size(12, 12)
        },
            new go.Binding('figure', 'relationshipType', function (type) {
                return (type === 'composition' || type === 'aggregation') ? 'Diamond' : 'None';
            }),
            new go.Binding('fill', 'relationshipType', function (type) {
                if (type === 'composition') return 'black'; // Rombo negro
                if (type === 'aggregation') return 'white'; // Rombo blanco
                return 'transparent';
            }),
            new go.Binding('stroke', 'relationshipType', function (type) {
                return (type === 'composition' || type === 'aggregation') ? '#10b981' : 'transparent';
            })),
        $(go.Shape, // flecha al final
            {
                strokeWidth: 2
            },
            // Diferentes tipos de flecha según la relación
            new go.Binding('toArrow', 'relationshipType', function (type) {
                if (type === 'inheritance') return 'Triangle';
                if (type === 'composition' || type === 'aggregation') return 'standard';
                return 'standard';
            }),
            new go.Binding('fill', 'relationshipType', function (type) {
                if (type === 'inheritance') return 'white';
                if (type === 'composition' || type === 'aggregation') return '#10b981';
                if (type === 'recursive') return '#f97316';
                return '#fbbf24';
            }),
            new go.Binding('stroke', 'relationshipType', function (type) {
                if (type === 'inheritance') return '#e2e8f0';
                if (type === 'composition' || type === 'aggregation') return '#10b981';
                if (type === 'recursive') return '#f97316';
                return '#fbbf24';
            })),
        // Etiquetas de cardinalidad (no mostrar para herencia)
        $(go.TextBlock, {
            textAlign: "center",
            font: "bold 12px sans-serif",
            background: "#1e293b",
            segmentIndex: 0,
            segmentFraction: 0.1
        },
            new go.Binding("text", "fromCardinality"),
            new go.Binding('stroke', 'relationshipType', function (type) {
                if (type === 'composition' || type === 'aggregation') return '#10b981';
                if (type === 'recursive') return '#f97316';
                return '#fbbf24';
            }),
            new go.Binding('visible', 'relationshipType', function (type) {
                return type !== 'inheritance'; // Ocultar solo para herencia
            })),
        $(go.TextBlock, {
            textAlign: "center",
            font: "bold 12px sans-serif",
            background: "#1e293b",
            segmentIndex: -1,
            segmentFraction: 0.9
        },
            new go.Binding("text", "toCardinality"),
            new go.Binding('stroke', 'relationshipType', function (type) {
                if (type === 'composition' || type === 'aggregation') return '#10b981';
                if (type === 'recursive') return '#f97316';
                return '#fbbf24';
            }),
            new go.Binding('visible', 'relationshipType', function (type) {
                return type !== 'inheritance'; // Ocultar solo para herencia
            }))
    );

    myDiagram.model = new go.GraphLinksModel([]);
}

const typeMap = {
    'INT': {
        figure: 'Diamond',
        color: '#8b5cf6'
    },
    'INTEGER': {
        figure: 'Diamond',
        color: '#8b5cf6'
    },
    'VARCHAR': {
        figure: 'Hexagon',
        color: '#0ea5e9'
    },
    'CHAR': {
        figure: 'Hexagon',
        color: '#0ea5e9'
    },
    'TEXT': {
        figure: 'Hexagon',
        color: '#0ea5e9'
    },
    'FLOAT': {
        figure: 'Circle',
        color: '#10b981'
    },
    'DOUBLE': {
        figure: 'Circle',
        color: '#10b981'
    },
    'DECIMAL': {
        figure: 'Circle',
        color: '#10b981'
    },
    'DATE': {
        figure: 'TriangleUp',
        color: '#f97316'
    },
    'DATETIME': {
        figure: 'TriangleUp',
        color: '#f97316'
    },
    'TIMESTAMP': {
        figure: 'TriangleUp',
        color: '#f97316'
    },
};

function getTypeStyle(datatype) {
    for (const type in typeMap) {
        if (datatype.toUpperCase().includes(type)) {
            return typeMap[type];
        }
    }
    return {
        figure: 'Rectangle',
        color: 'gray'
    };
}

// Función para generar nombres únicos de FK con sufijos numéricos
function generarNombreFKUnico(nombreBase, camposExistentes) {
    let nombreFinal = nombreBase;
    let contador = 1;

    // Buscar si ya existe este nombre
    while (camposExistentes.includes(nombreFinal)) {
        nombreFinal = `${nombreBase}_${contador}`;
        contador++;
    }

    return nombreFinal;
}

// Función para generar SQL de tabla intermedia con nombres únicos
function generarSQLTablaIntermedia(tabla1, campo1, tabla2, campo2, nombreTablaIntermedia, atributosExtra = []) {
    const camposExistentes = [];

    // Generar nombres únicos para las FKs
    const fk1Base = `${tabla1}_${campo1}`;
    const fk2Base = `${tabla2}_${campo2}`;

    const fk1Final = generarNombreFKUnico(fk1Base, camposExistentes);
    camposExistentes.push(fk1Final);

    const fk2Final = generarNombreFKUnico(fk2Base, camposExistentes);
    camposExistentes.push(fk2Final);

    let sqlQuery = `CREATE TABLE ${nombreTablaIntermedia}(
        ${fk1Final} VARCHAR(200) not null,
        ${fk2Final} VARCHAR(200) not null`;

    // Agregar atributos adicionales
    atributosExtra.forEach(attr => {
        if (attr.nombre && attr.tipo) {
            const tipoSQL = attr.tipo.toUpperCase();
            const nullable = attr.nullable ? '' : ' not null';
            const nombreFinal = generarNombreFKUnico(attr.nombre, camposExistentes);
            camposExistentes.push(nombreFinal);

            sqlQuery += `,
        ${nombreFinal} ${tipoSQL}${nullable}`;
        }
    });

    sqlQuery += `,
                PRIMARY KEY (${fk1Final}, ${fk2Final}),
                FOREIGN KEY (${fk1Final}) REFERENCES ${tabla1}(${campo1}),
                FOREIGN KEY (${fk2Final}) REFERENCES ${tabla2}(${campo2})
            );

            `;

    return sqlQuery;
}

function parseSQLtoDiagram(sqlText) {
    const tables = [];
    const tableNamesSet = new Set();
    const regexTable = /CREATE\s+TABLE\s+([a-zA-Z_][\w]*)\s*\(([^;]*)\)/gi;
    let match;
    let duplicateCount = {};
    const links = []; // Array para almacenar las conexiones

    while ((match = regexTable.exec(sqlText)) !== null) {
        let tableName = match[1].trim();
        const body = match[2].trim();

        if (tableNamesSet.has(tableName)) {
            duplicateCount[tableName] = (duplicateCount[tableName] || 1) + 1;
            tableName = `${tableName}_${duplicateCount[tableName]}`;
        }
        tableNamesSet.add(tableName);

        const lines = body.split(/\r?\n/).map(line => line.trim()).filter(line => {
            // Filtrar líneas vacías, comentarios y cláusulas CASCADE
            return line &&
                !line.startsWith('--') &&
                !line.match(/^\s*ON\s+(DELETE|UPDATE)\s+(CASCADE|RESTRICT|SET\s+NULL|NO\s+ACTION)/i);
        });
        const fields = [];
        const foreignKeys = [];
        let primaryKeyFields = [];
        let foreignKeyFields = [];

        // Detectar PRIMARY KEY compuesta
        const primaryKeyMatch = body.match(/PRIMARY\s+KEY\s*\(([^)]+)\)/i);
        if (primaryKeyMatch) {
            primaryKeyFields = primaryKeyMatch[1].split(',').map(f => f.trim());
        }

        // Primero, detectar todas las FK para excluir sus campos de los atributos
        const allFKFields = [];
        for (let line of lines) {
            const cleanLine = line.replace(/,$/, '');
            if (/^FOREIGN KEY/i.test(cleanLine)) {
                const fkMatch = cleanLine.match(/FOREIGN\s+KEY\s*\(([^)]+)\)/i);
                if (fkMatch) {
                    allFKFields.push(fkMatch[1].trim());
                }
            }
        }

        for (let line of lines) {
            line = line.replace(/,$/, '');
            if (/^PRIMARY KEY/i.test(line)) continue;

            // Detectar FOREIGN KEY
            if (/^FOREIGN KEY/i.test(line)) {
                const fkMatch = line.match(
                    /FOREIGN\s+KEY\s*\(([^)]+)\)\s*REFERENCES\s+([a-zA-Z_][\w]*)\s*\(([^)]+)\)/i);
                if (fkMatch) {
                    const localColumn = fkMatch[1].trim();
                    const refTable = fkMatch[2].trim();
                    const refColumn = fkMatch[3].trim();

                    foreignKeyFields.push(localColumn);

                    // Determinar tipo de relación
                    const isInheritance = primaryKeyFields.length === 1 && primaryKeyFields[0] === localColumn;
                    const isPartOfPK = primaryKeyFields.includes(localColumn);
                    const isRecursive = refTable.toLowerCase() === tableName
                        .toLowerCase(); // Tabla se referencia a sí misma

                    // Verificar si tiene NOT NULL
                    const isNotNull = fields.some(field =>
                        field.name === localColumn &&
                        line.toUpperCase().includes('NOT NULL')
                    ) || lines.some(l =>
                        l.trim().replace(/,$/, '').split(/\s+/)[0] === localColumn &&
                        l.toUpperCase().includes('NOT NULL')
                    );

                    let relationshipType = 'foreign_key'; // Por defecto
                    let displayText = '';

                    if (isInheritance) {
                        relationshipType = 'inheritance';
                        displayText = `${localColumn} -> ${refTable}.${refColumn} [herencia]`;
                    } else if (isRecursive) {
                        relationshipType = 'recursive';
                        displayText = `${localColumn} -> ${refTable}.${refColumn} [recursiva]`;
                    } else if (isPartOfPK && isNotNull) {
                        relationshipType = 'composition';
                        displayText = `${localColumn} -> ${refTable}.${refColumn} [composicion]`;
                    } else if (isPartOfPK && !isNotNull) {
                        relationshipType = 'aggregation';
                        displayText = `${localColumn} -> ${refTable}.${refColumn} [agregacion]`;
                    } else {
                        // Relación simple (foreign key normal)
                        relationshipType = 'foreign_key';
                        displayText = `${localColumn} -> ${refTable}.${refColumn} [simple]`;
                    }

                    // Agregar a foreign keys - usar el display text completo
                    foreignKeys.push({
                        display: displayText,
                        localColumn: localColumn,
                        relationshipType: relationshipType
                    });

                    // Crear conexión
                    const linkData = {
                        from: tableName,
                        to: refTable,
                        relationshipType: relationshipType
                    };

                    // Solo agregar cardinalidades si no es herencia
                    if (relationshipType !== 'inheritance') {
                        linkData.fromCardinality = "N";
                        linkData.toCardinality = isNotNull ? "1" : "0..1";
                    }

                    links.push(linkData);
                }
                continue;
            }

            // Procesar campos regulares
            const parts = line.split(/\s+/);
            const name = parts[0];
            const type = parts[1] || '';

            // Procesar TODOS los campos definidos en la tabla
            if (name && type && !name.match(/^(PRIMARY|FOREIGN|CONSTRAINT|INDEX|UNIQUE)/i)) {
                // Determinar si es Primary Key
                const isPrimaryKey = primaryKeyFields.includes(name);
                // Determinar si es Foreign Key
                const isForeignKey = foreignKeyFields.includes(name);

                // SIEMPRE mostrar las PKs, incluso si son FK
                if (isPrimaryKey || (!isForeignKey)) {
                    let figure, color;
                    if (isPrimaryKey) {
                        // Primary Keys con estilo especial - rombo amarillo
                        figure = 'Diamond';
                        color = '#fbbf24'; // Amarillo
                    } else {
                        // Usar los estilos normales para otros campos
                        const typeStyle = getTypeStyle(type);
                        figure = typeStyle.figure;
                        color = typeStyle.color;
                    }

                    let displaySuffix = '';
                    if (isPrimaryKey && isForeignKey) {
                        displaySuffix = ' [PK+FK]';
                    } else if (isPrimaryKey) {
                        displaySuffix = ' [PK]';
                    } else if (isForeignKey) {
                        displaySuffix = ' [FK]';
                    }

                    fields.push({
                        name,
                        display: `${name} (${type.toUpperCase()})${displaySuffix}`,
                        figure,
                        color,
                        isPrimaryKey,
                        isForeignKey
                    });
                }
            }
        }

        // Detectar tipos de tabla DESPUÉS de procesar todas las FKs

        // Tabla intermedia: PK compuesta donde TODOS son FK
        const isIntermediate = primaryKeyFields.length >= 2 &&
            primaryKeyFields.every(pkField => foreignKeyFields.includes(pkField));

        // Tabla de composición: PK compuesta donde ALGUNOS (no todos) son FK
        const isComposition = primaryKeyFields.length > 1 &&
            primaryKeyFields.some(pkField => foreignKeyFields.includes(pkField)) &&
            !primaryKeyFields.every(pkField => foreignKeyFields.includes(pkField));

        // Actualizar las etiquetas FK según el tipo de tabla detectado
        if (isIntermediate) {
            // Para tablas intermedias (N:N), cambiar las etiquetas FK
            foreignKeys.forEach(fk => {
                if (fk.display.includes('[Composición]')) {
                    fk.display = fk.display.replace('[Composición]', '[Muchos a Muchos]');
                }
            });
        }

        let relationshipText = '';
        let tableType = 'normal';

        if (isIntermediate && foreignKeys.length >= 2) {
            const tables = foreignKeys.map(fk => {
                const match = fk.display.match(/^(\w+)\s*→/);
                return match ? match[1].replace(/_.*$/, '') : fk.display.split('_')[0];
            });
            relationshipText = `Relación N:N: ${tables.join(' ↔ ')}`;
            tableType = 'intermediate';
        } else if (isComposition) {
            relationshipText = 'Relación de Composición';
            tableType = 'composition';
        }

        tables.push({
            key: tableName,
            fields,
            foreignKeys,
            isIntermediate,
            isComposition,
            tableType,
            relationshipText
        });
    }

    myDiagram.model = new go.GraphLinksModel({
        copiesArrays: true,
        copiesArrayObjects: true,
        nodeDataArray: tables,
        linkDataArray: links // Agregar las conexiones
    });
}

document.addEventListener('DOMContentLoaded', () => {
    // console.log('DOM cargado, inicializando GoJS...');
    initGoJS();
    const editor = document.getElementById('sql-editor');
    if (!editor) {
        console.error('No se encontró el editor SQL');
        return;
    }
    // console.log('Editor SQL encontrado, agregando listener...');

    // Cargar datos iniciales si está editando
    if (window.proyectoData.isEditing) {
        editor.value = window.proyectoData.sql;
        // console.log('SQL cargado para edición:', window.proyectoData.sql.substring(0, 100) + '...');
        parseSQLtoDiagram(editor.value);

        // Configurar modo edición
        proyectoId = window.proyectoData.id;
        nombreProyecto = window.proyectoData.nombre;

        // El display del nombre ya está visible desde el servidor
        actualizarEstadoVisual('autoguardado-activo');

        // console.log('Modo edición activado para proyecto:', proyectoId, nombreProyecto);
    }

    editor.addEventListener('input', () => {
        // console.log('Input detectado en el editor, parseando SQL...');
        parseSQLtoDiagram(editor.value);
    });

    // Inicializar sistema de autoguardado
    initAutoSave(editor);
});

// Función para editar el nombre del proyecto inline
function editarNombreProyecto() {
    const textoElement = document.getElementById('nombre-proyecto-texto');
    const nombreActual = textoElement.textContent;

    // Crear input temporal
    const input = document.createElement('input');
    input.type = 'text';
    input.value = nombreActual;
    input.className =
        'px-2 py-1 text-sm text-white border-none rounded outline-none bg-zinc-600 focus:ring-2 focus:ring-amber-500';
    input.style.minWidth = '200px';

    // Reemplazar el span con el input
    textoElement.parentNode.replaceChild(input, textoElement);
    input.focus();
    input.select();

    // Función para guardar el nombre
    const guardarNombre = async () => {
        const nuevoNombre = input.value.trim();

        if (nuevoNombre && nuevoNombre !== nombreActual) {
            // Actualizar variable global
            nombreProyecto = nuevoNombre;
            window.proyectoData.nombre = nuevoNombre;

            // Actualizar visualmente
            const nuevoSpan = document.createElement('span');
            nuevoSpan.id = 'nombre-proyecto-texto';
            nuevoSpan.textContent = nuevoNombre;
            input.parentNode.replaceChild(nuevoSpan, input);

            // Forzar guardado
            actualizarEstadoVisual('guardando');
            const estadoActual = {
                sql: document.getElementById('sql-editor').value.trim(),
                posiciones: obtenerPosicionesNodos(),
                nombre: nuevoNombre
            };
            await guardarAutomaticamente(estadoActual);

            // console.log('Nombre del proyecto actualizado:', nuevoNombre);
        } else {
            // Restaurar el nombre original
            const nuevoSpan = document.createElement('span');
            nuevoSpan.id = 'nombre-proyecto-texto';
            nuevoSpan.textContent = nombreActual;
            input.parentNode.replaceChild(nuevoSpan, input);
        }
    };

    // Eventos para guardar
    input.addEventListener('blur', guardarNombre);
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            guardarNombre();
        } else if (e.key === 'Escape') {
            // Cancelar edición
            const nuevoSpan = document.createElement('span');
            nuevoSpan.id = 'nombre-proyecto-texto';
            nuevoSpan.textContent = nombreActual;
            input.parentNode.replaceChild(nuevoSpan, input);
        }
    });
}

// Sistema de autoguardado inteligente
let ultimoEstadoGuardado = null;
let guardandoEnProgreso = false;
let proyectoId = window.proyectoData.id;
let nombreProyecto = window.proyectoData.nombre;

function initAutoSave(editor) {
    // Obtener estado inicial
    actualizarUltimoEstado();

    // Verificar cambios cada segundo
    setInterval(() => {
        if (!guardandoEnProgreso) {
            verificarYGuardarCambios();
        }
    }, 1000);

    // console.log('Sistema de autoguardado inicializado');
}

function actualizarUltimoEstado() {
    const editor = document.getElementById('sql-editor');
    const estadoActual = {
        sql: editor.value.trim(),
        posiciones: obtenerPosicionesNodos(),
        nombre: nombreProyecto
    };
    ultimoEstadoGuardado = JSON.stringify(estadoActual);
}

function obtenerPosicionesNodos() {
    const posiciones = {};
    if (myDiagram && myDiagram.model && myDiagram.model.nodeDataArray) {
        myDiagram.model.nodeDataArray.forEach(node => {
            if (node.key && node.location) {
                posiciones[node.key] = {
                    x: node.location.x,
                    y: node.location.y
                };
            }
        });
    }
    return posiciones;
}

function verificarYGuardarCambios() {
    const editor = document.getElementById('sql-editor');
    const estadoActual = {
        sql: editor.value.trim(),
        posiciones: obtenerPosicionesNodos(),
        nombre: nombreProyecto
    };

    const estadoActualString = JSON.stringify(estadoActual);

    // Comparar con último estado guardado
    if (estadoActualString !== ultimoEstadoGuardado) {
        // Solo guardar si hay contenido SQL
        if (estadoActual.sql.length > 0) {
            // console.log('Cambios detectados, guardando automáticamente...');
            actualizarEstadoVisual('guardando');
            guardarAutomaticamente(estadoActual);
        } else {
            actualizarEstadoVisual('sin-cambios');
        }
    }
}

async function guardarAutomaticamente(estadoActual) {
    if (guardandoEnProgreso) return;

    guardandoEnProgreso = true;

    try {
        // Si no existe proyecto, crear uno nuevo
        if (!proyectoId) {
            if (!nombreProyecto) {
                nombreProyecto = `Proyecto_${new Date().getTime()}`;
            }
            estadoActual.nombre = nombreProyecto;
        }

        const datosProyecto = parsearSQLParaGuardar(estadoActual.sql);
        datosProyecto.nombre = estadoActual.nombre;


        // datosProyecto.tablas = reemplazarTablaReferenciadaConId(datosProyecto.tablas);

        // console.log('Antes de enviar al backend:', datosProyecto.tablas.map(t => ({
        //     nombre: t.nombre,
        //     atributos: t.atributos.map(a => ({
        //         nombre: a.nombre,
        //         is_fk: a.is_fk,
        //         tabla_id_referenciada: a.tabla_id_referenciada
        //     }))
        // })));


        // console.log('📤 Enviando datos para guardar:', {
        //     proyectoId: proyectoId,
        //     method: proyectoId ? 'PUT' : 'POST',
        //     url: proyectoId ? `/diagramador/${proyectoId}` : '/diagramador',
        //     datos: datosProyecto
        // });

        const url = proyectoId ?
            `/diagramador/${proyectoId}` :
            '/diagramador';

        const method = proyectoId ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute(
                    'content') || '{{ csrf_token() }}'
            },
            body: JSON.stringify(datosProyecto)
        });

        // console.log('📥 Respuesta del servidor:', response.status, response.statusText);

        if (!response.ok) {
            const errorText = await response.text();
            console.error('❌ Error del servidor:', errorText);
            throw new Error(`HTTP ${response.status}: ${errorText}`);
        }

        const resultado = await response.json();
        // console.log('✅ Resultado:', resultado);

        if (resultado.success) {
            // Si era un nuevo proyecto, actualizar ID y ocultar botón
            if (!proyectoId && resultado.proyecto_id) {
                proyectoId = resultado.proyecto_id;
                window.proyectoData.id = proyectoId;
                window.proyectoData.isEditing = true;

                // Actualizar URL sin recargar página
                window.history.replaceState({}, '', `/diagramador/${proyectoId}`);

                // Ocultar botón de guardar y mostrar nombre del proyecto
                const btnGuardar = document.getElementById('btn-guardar');
                const displayElement = document.getElementById('nombre-proyecto-display');
                const textoElement = document.getElementById('nombre-proyecto-texto');

                if (btnGuardar) btnGuardar.style.display = 'none';
                if (displayElement) displayElement.style.display = 'flex';
                if (textoElement) textoElement.textContent = nombreProyecto;

                // Hacer el nombre editable
                if (displayElement) {
                    displayElement.onclick = editarNombreProyecto;
                    displayElement.className += ' cursor-pointer hover:bg-zinc-600';
                    displayElement.title = 'Haz clic para editar el nombre';
                }
            }

            ultimoEstadoGuardado = JSON.stringify(estadoActual);
            actualizarEstadoVisual('guardado');
            // console.log('Autoguardado exitoso:', resultado.message);
        } else {
            actualizarEstadoVisual('error');
            // console.error('Error en autoguardado:', resultado.message);
        }
    } catch (error) {
        actualizarEstadoVisual('error');
        console.error('Error en autoguardado:', error);
    } finally {
        guardandoEnProgreso = false;
    }
}

function actualizarEstadoVisual(estado) {
    const indicador = document.getElementById('indicador-estado');
    const texto = document.getElementById('texto-estado');

    if (!indicador || !texto) return;

    switch (estado) {
        case 'guardando':
            indicador.className = 'w-2 h-2 bg-yellow-400 rounded-full animate-pulse';
            texto.textContent = 'Guardando...';
            break;
        case 'guardado':
            indicador.className = 'w-2 h-2 bg-green-400 rounded-full';
            texto.textContent = 'Guardado';
            // Volver a estado autoguardado después de 2 segundos si hay proyecto
            setTimeout(() => {
                if (proyectoId) {
                    actualizarEstadoVisual('autoguardado-activo');
                } else {
                    actualizarEstadoVisual('sin-cambios');
                }
            }, 2000);
            break;
        case 'error':
            indicador.className = 'w-2 h-2 bg-red-400 rounded-full';
            texto.textContent = 'Error al guardar';
            break;
        case 'autoguardado-activo':
            indicador.className = 'w-2 h-2 bg-blue-400 rounded-full';
            texto.textContent = 'Autoguardado activo';
            break;
        case 'sin-cambios':
        default:
            indicador.className = 'w-2 h-2 bg-gray-400 rounded-full';
            texto.textContent = 'Sin cambios';
            break;
    }
}
function reemplazarTablaReferenciadaConId(tablas) {
    const mapaNombreAId = {};
    for (const tabla of tablas) {
        if (tabla.nombre && tabla.id) {
            mapaNombreAId[tabla.nombre] = tabla.id;
        }
    }

    for (const tabla of tablas) {
        if (!tabla.atributos) continue;
        for (const atributo of tabla.atributos) {
            if (atributo.is_fk && typeof atributo.tabla_id_referenciada === 'string') {
                const nombre = atributo.tabla_id_referenciada;
                atributo.tabla_id_referenciada = mapaNombreAId[nombre] || null;
            }
        }
    }

    return tablas;
}
