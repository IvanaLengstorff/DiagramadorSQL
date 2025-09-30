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
            tablaReferenciada: attr.tabla_referenciada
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

// Exportar la función para usarla en otros archivos
if (typeof module !== "undefined" && module.exports) {
    module.exports = procesarDatosProyecto;
} else {
    window.procesarDatosProyecto = procesarDatosProyecto;
}

/**
 * Exportar diagrama como proyecto Spring Boot
 * @param {Object} opciones
 * @param {string} opciones.proyectoId
 * @param {string} opciones.nombreArchivo
 * @param {string} opciones.packageName
 */
// window.exportarSpringBoot = function (opciones) {
//     console.log('Iniciando exportación Spring Boot con opciones:', opciones);

//     if (!opciones) {
//         console.error('No se recibieron opciones para la exportación Spring Boot');
//         mostrarNotificacionError('No se recibieron opciones para la exportación Spring Boot');
//         return Promise.reject(new Error('Opciones requeridas'));
//     }

//     let proyectoId = opciones.proyectoId || opciones.proyecto_id || opciones.id;

//     if (!proyectoId && window.proyecto) {
//         proyectoId = window.proyecto.id;
//         console.log('Obteniendo proyecto ID desde contexto global:', proyectoId);
//     }

//     if (!proyectoId) {
//         const urlParts = window.location.pathname.split('/');
//         const createIndex = urlParts.indexOf('create');
//         if (createIndex !== -1 && urlParts[createIndex + 1]) {
//             proyectoId = urlParts[createIndex + 1];
//             console.log('Obteniendo proyecto ID desde URL:', proyectoId);
//         }
//     }

//     console.log('ID del proyecto final:', proyectoId, typeof proyectoId);

//     if (!proyectoId) {
//         console.error('ID del proyecto es requerido para la exportación Spring Boot');
//         mostrarNotificacionError('ID del proyecto es requerido para la exportación Spring Boot');
//         return Promise.reject(new Error('ID del proyecto requerido'));
//     }

//     const loadingIndicator = mostrarIndicadorCarga('Generando proyecto Spring Boot...');

//     return fetch(`/diagramador/proyecto/${proyectoId}/datos-sql`)
//         .then(response => {
//             if (!response.ok) {
//                 throw new Error(`Error HTTP: ${response.status}`);
//             }
//             return response.json();
//         })
//         .then(data => {
//             if (!data.success) {
//                 throw new Error(data.message || 'Error al obtener datos del proyecto');
//             }

//             console.log('Datos del proyecto obtenidos exitosamente:', data);
//             const proyecto = data.data;

//             // 🔧 Enriquecer relaciones (solo si existen)
//             if (proyecto.relaciones && proyecto.tablas) {
//                 try {
//                     proyecto.relaciones_enriquecidas = enriquecerRelaciones(
//                         proyecto.relaciones,
//                         proyecto.tablas,
//                         proyecto.tablas.flatMap(t => t.atributos || [])
//                     );
//                     console.log('📌 Relaciones enriquecidas:', proyecto.relaciones_enriquecidas);
//                 } catch (err) {
//                     console.warn('⚠️ No se pudieron enriquecer relaciones:', err.message);
//                 }
//             }

//             // ✅ Generar el ZIP final
//             return generarZipSpringBoot(proyecto, opciones);
//         })
//         .catch(error => {
//             console.error('Error al exportar Spring Boot:', error);
//             mostrarNotificacionError('Error al exportar Spring Boot: ' + error.message);
//             throw error;
//         })
//         .finally(() => {
//             ocultarIndicadorCarga(loadingIndicator);
//         });
// };
window.exportarSpringBoot = function (opciones) {
    console.log('Iniciando exportación Spring Boot con opciones:', opciones);

    if (!opciones) {
        console.error('No se recibieron opciones para la exportación Spring Boot');
        mostrarNotificacionError('No se recibieron opciones para la exportación Spring Boot');
        return Promise.reject(new Error('Opciones requeridas'));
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

    if (!proyectoId || (typeof proyectoId !== 'string' && typeof proyectoId !== 'number')) {
        console.error('ID del proyecto es requerido y debe ser un valor válido para la exportación Spring Boot');
        mostrarNotificacionError('ID del proyecto es requerido y debe ser un valor válido para la exportación Spring Boot');
        return Promise.reject(new Error('ID del proyecto requerido y válido'));
    }

    console.log('ID del proyecto final:', proyectoId);

    const loadingIndicator = mostrarIndicadorCarga('Generando proyecto Spring Boot...');

    return recibirDatos(proyectoId)
        .then(proyecto => {
            if (!proyecto) {
                throw new Error('No se pudo obtener el proyecto');
            }

            // Enriquecer relaciones antes de generar el ZIP
            return enriquecerRelaciones(proyectoId).then(proyectoEnriquecido => {
                return generarZipSpringBoot(proyectoEnriquecido, opciones);
            });
        })
        .catch(error => {
            console.error('Error al exportar Spring Boot:', error);
            mostrarNotificacionError('Error al exportar Spring Boot: ' + error.message);
            throw error;
        })
        .finally(() => {
            ocultarIndicadorCarga(loadingIndicator);
        });
};

/**
 * Generar y descargar archivo ZIP con proyecto Spring Boot
 * @param {Object} proyecto
 * @param {Object} opciones
 * @returns {Promise}
 */
function generarZipSpringBoot(proyecto, opciones) {
    return new Promise((resolve, reject) => {
        try {
            // Importar JSZip dinámicamente si no está disponible
            if (typeof JSZip === 'undefined') {
                // Cargar JSZip desde CDN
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

/**
 * Crear ZIP con los datos del proyecto - estructura Spring Boot API REST completa
 * @param {Object} proyecto
 * @param {Object} opciones
 * @returns {Promise}
 */
function crearZipConDatos(proyecto, opciones) {
    return new Promise((resolve, reject) => {
        try {
            const zip = new JSZip();
            const packageName = opciones.packageName || `com.example.${proyecto.nombre.toLowerCase().replace(/[^a-zA-Z0-9]/g, '')}`;

            // Crear estructura de carpetas Spring Boot
            const carpetaEntities = zip.folder('entities');
            const carpetaRepositories = zip.folder('repositories');
            const carpetaServices = zip.folder('services');
            const carpetaControllers = zip.folder('controllers');
            const carpetaDTO = zip.folder('dto');
            const carpetaMigraciones = zip.folder('migrations');

            // Generar archivos para cada tabla
            if (proyecto.tablas && proyecto.tablas.length > 0) {
                proyecto.tablas.forEach(tabla => {
                    const className = capitalize(tabla.nombre);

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
                    const serviceContent = generarService(tabla, packageName);
                    carpetaServices.file(`${className}Service.java`, serviceContent);

                    // 4. Controller
                    const controllerContent = generarController(tabla, packageName);
                    carpetaControllers.file(`${className}Controller.java`, controllerContent);

                    // 5. DTO
                    const dtoContent = generarDTO(tabla, proyecto, packageName);
                    carpetaDTO.file(`${className}DTO.java`, dtoContent);
                });
            }


            // const { embeddable } = generarEmbeddableJPA(tabla, proyecto, packageName);
            // carpetaEntities.file(`/entities/${className}Id.java`, embeddable);


            // Otros archivos (Postman, migraciones, etc.)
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

            // Generar el ZIP
            zip.generateAsync({
                type: 'blob',
                compression: 'DEFLATE',
                compressionOptions: { level: 6 }
            }).then(content => {
                const nombreZip = `${opciones.filename || proyecto.nombre}-SpringBoot-API.zip`;
                descargarArchivo(content, nombreZip);
                console.log(`ZIP Spring Boot API generado: ${nombreZip}`);
                resolve(nombreZip);
            }).catch(reject);

        } catch (error) {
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

    // Crear carpeta por cada tabla
    (proyecto.tablas || []).forEach(tabla => {
        const tablaNombre = tabla.nombre.toLowerCase();
        const className = capitalize(tabla.nombre);

        const sampleBody = tabla.atributos?.reduce((obj, attr) => {
            if (!attr.is_pk) obj[attr.nombre] = "valor";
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

        // BUSCAR por texto (si tiene campo tipo String)
        const campoTexto = tabla.atributos?.find(a => mapearTipoSpringBoot(a.tipo_dato) === 'String');
        if (campoTexto) {
            folder.item.push({
                name: `GET - Buscar ${className} por texto`,
                request: {
                    method: "GET",
                    header: [],
                    url: {
                        raw: `http://localhost:${port}/api/${tablaNombre}/buscar?${campoTexto.nombre}=valor`,
                        protocol: "http",
                        host: hostParts,
                        port: port,
                        path: [...basePath, tablaNombre, "buscar"],
                        query: [{ key: campoTexto.nombre, value: "valor" }]
                    }
                }
            });
        }

        collection.item.push(folder);
    });

    return JSON.stringify(collection, null, 2);
}

function generarReadmePostman(proyecto) {
    let readme = `
# 📬 Instrucciones para consumir las APIs en Postman

## 📁 Archivos incluidos

- \`${proyecto.nombre}.postman_collection.json\`: Contiene todos los endpoints CRUD generados por entidad.
- \`${proyecto.nombre}.postman_environment.json\`: Define la variable \`{{base_url}}\` para apuntar dinámicamente al backend.

---

## ✅ Pasos para usar en Postman

1. Abre Postman.
2. Importa los archivos generados:
   - \`${proyecto.nombre}.postman_collection.json\`
   - (Opcional) \`${proyecto.nombre}.postman_environment.json\`
3. En la esquina superior derecha, selecciona el entorno:
   \`${proyecto.nombre} - Entorno Local\`
4. Prueba los endpoints.
   - Están organizados por entidad (cada tabla tiene su carpeta 📁).
   - La URL base por defecto es: **http://localhost:8080/api**

---

## 🌐 Endpoints generados por entidad
`;

    if (proyecto.tablas && proyecto.tablas.length > 0) {
        proyecto.tablas.forEach(tabla => {
            const tablaNombre = tabla.nombre.toLowerCase();
            const className = capitalize(tabla.nombre);
            readme += `
### 📁 ${className}

\`\`\`http
GET    http://localhost:8080/api/${tablaNombre}           # Listar todos
GET    http://localhost:8080/api/${tablaNombre}/:id       # Buscar por ID
POST   http://localhost:8080/api/${tablaNombre}           # Crear nuevo
PUT    http://localhost:8080/api/${tablaNombre}/:id       # Actualizar
DELETE http://localhost:8080/api/${tablaNombre}/:id       # Eliminar
GET    http://localhost:8080/api/${tablaNombre}/contar    # Contar registros
GET    http://localhost:8080/api/${tablaNombre}/:id/existe # Verificar existencia
\`\`\`
`;

            // Buscar por texto si hay campo tipo String
            const campoTexto = tabla.atributos?.find(
                a => mapearTipoSpringBoot(a.tipo_dato) === "String"
            );
            if (campoTexto) {
                readme += `\`\`\`http
GET    http://localhost:8080/api/${tablaNombre}/buscar?${campoTexto.nombre}=valor   # Buscar por texto
\`\`\`
`;
            }
        });
    }

    readme += `
---

### 💡 Recomendación
Si quieres usar la colección en otros entornos (staging, producción, etc.), ajusta el valor de \`base_url\` en el entorno de Postman.
`;

    return readme.trim();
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

/**
 * Generar README para proyectos que usan build.gradle
 * @param {Object} proyecto
 * @returns {string}
 */
function generarReadmeBuildGradle(proyecto) {
    const nombreProyecto = proyecto.nombre || "SpringBootAPI";
    const nombreDB = proyecto.nombre.replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase();

    let readme = `# ${nombreProyecto} - Proyecto Spring Boot con Gradle\n\n`;
    readme += `🚀 API REST generada automáticamente desde el Diagramador SQL usando **Spring Boot 3.5.6** y **Java 17**.\n\n`;

    readme += `## ▶️ Comandos principales\n\n`;
    readme += "```bash\n";
    readme += "./gradlew build       # Compilar proyecto\n";
    readme += "./gradlew bootRun     # Ejecutar la API\n";
    readme += "./gradlew test        # Ejecutar los tests\n";
    readme += "```\n\n";

    readme += `## 🛠️ Requisitos previos\n\n`;
    readme += `- **Java 17** (asegúrate de configurar el Gradle JVM a JDK 17 en tu IDE).\n`;
    readme += `- **Gradle Wrapper** ya está incluido en el proyecto, no necesitas instalar Gradle globalmente.\n`;
    readme += `- **MySQL 8+** con la base de datos creada para el proyecto.\n\n`;

    readme += `## ⚙️ Configuración de la Base de Datos\n\n`;
    readme += `Edita el archivo \`src/main/resources/application.properties\` con tus credenciales:\n\n`;
    readme += "```properties\n";
    readme += `spring.datasource.url=jdbc:mysql://localhost:3306/${nombreDB}\n`;
    readme += `spring.datasource.username=tu_usuario\n`;
    readme += `spring.datasource.password=tu_contraseña\n`;
    readme += "```\n\n";

    readme += `## 🌐 URL Base de la API\n\n`;
    readme += "```http\n";
    readme += "http://localhost:8080/api\n";
    readme += "```\n\n";

    readme += `## 📬 Postman\n\n`;
    readme += `En la raíz del proyecto encontrarás el archivo \`${nombreProyecto}.postman_collection.json\` que puedes importar en Postman para probar los endpoints generados automáticamente.\n\n`;

    readme += `## 📋 Características\n\n`;
    readme += `✅ **API REST completa** - CRUD generado automáticamente por entidad\n`;
    readme += `✅ **Validaciones automáticas** - Bean Validation en DTOs (Jakarta)\n`;
    readme += `✅ **Relaciones JPA** - Llaves foráneas mapeadas automáticamente\n`;
    readme += `✅ **Migración SQL** - Script \`create_all_tables.sql\` incluido\n`;
    readme += `✅ **CORS habilitado** - Listo para usar con Angular/React en local\n`;
    readme += `✅ **Documentación incluida** - README para Maven y Gradle\n\n`;

    readme += `¡Listo para compilar y ejecutar en Spring Boot con Gradle! 🎉\n`;

    return readme;
}



/**
 * Generar configuración de base de datos
 * @param {Object} proyecto
 * @returns {string}
 */
function generateDatabaseConfig(proyecto) {
    const nombreDB = proyecto.nombre.replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase();

    let config = `// application.yml - Configuración de base de datos\n`;
    config += `/*\n`;
    config += `spring:\n`;
    config += `  datasource:\n`;
    config += `    url: jdbc:mysql://localhost:3306/${nombreDB}\n`;
    config += `    username: root\n`;
    config += `    password: \n`;
    config += `    driver-class-name: com.mysql.cj.jdbc.Driver\n`;
    config += `  jpa:\n`;
    config += `    hibernate:\n`;
    config += `      ddl-auto: update\n`;
    config += `    show-sql: true\n`;
    config += `    properties:\n`;
    config += `      hibernate:\n`;
    config += `        dialect: org.hibernate.dialect.MySQLDialect\n`;
    config += `        format_sql: true\n`;
    config += `*/\n\n`;

    return config;
}





function recibirDatos(proyectoId) {
    if (!proyectoId || (typeof proyectoId !== 'string' && typeof proyectoId !== 'number')) {
        console.error("El ID del proyecto es inválido o no se proporcionó.");
        mostrarNotificacionError("Error: El ID del proyecto es inválido o no se proporcionó.");
        return Promise.reject(new Error("El ID del proyecto es inválido o no se proporcionó."));
    }

    // Realizar la solicitud al backend
    return fetch(`/diagramador/proyecto/${proyectoId}/datos-sql`)
        .then(response => {
            if (!response.ok) {
                throw new Error(`Error HTTP: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            if (!data.success || !data.data) {
                throw new Error(data.message || "Error al obtener los datos del proyecto.");
            }

            console.group("📦 Datos del proyecto recibidos");
            console.log("Objeto completo:", data);
            console.log("JSON formateado:\n", JSON.stringify(data, null, 2));
            console.groupEnd();

            // Procesar los datos del proyecto
            const proyectoProcesado = procesarDatosProyecto(data);

            if (!proyectoProcesado) {
                console.error("Error al procesar los datos del proyecto.");
                mostrarNotificacionError("Error al procesar los datos del proyecto.");
                return null;
            }

            console.group("⚙️ Datos del proyecto procesados");
            console.log("Objeto procesado:", proyectoProcesado);
            console.log("JSON formateado:\n", JSON.stringify(proyectoProcesado, null, 2));
            console.groupEnd();

            return proyectoProcesado;
        })
        .catch(error => {
            console.error("❌ Error al recibir los datos del proyecto:", error);
            mostrarNotificacionError("Error al recibir los datos del proyecto: " + error.message);
            return null;
        });
}

function limpiarAtributos(tabla) {
    return tabla.atributos.filter(attr => {
        if (!attr || !attr.nombre) return false;

        // Filtrar palabras reservadas
        if (esPalabraReservada(attr.nombre)) return false;

        // Filtrar atributos basura derivados de constraints
        const tipoDatoLower = (attr.tipoDato || "").toLowerCase();
        if (
            tipoDatoLower.includes("key") ||
            tipoDatoLower.includes("cascade") ||
            tipoDatoLower.includes("constraint") ||
            tipoDatoLower.includes("references")
        ) {
            return false;
        }

        return true;
    });
}

function esPalabraReservada(nombre) {
    const reservadas = ["primary", "foreign", "on", "key", "references", "constraint", "cascade"];
    return reservadas.includes(nombre.toLowerCase());
}

function capitalize(str) {
    if (!str || typeof str !== "string") return "";
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function camelize(str) {
    if (!str || typeof str !== "string") return "";
    return str.toLowerCase().replace(/_([a-z])/g, (m, l) => l.toUpperCase());
}


function enriquecerRelaciones(proyectoId) {
    console.log(`Iniciando enriquecimiento de relaciones para el proyecto con ID: ${proyectoId}`);
    return recibirDatos(proyectoId)
        .then(proyectoProcesado => {
            if (!proyectoProcesado) {
                console.error("No se pudo procesar el proyecto.");
                return null;
            }

            if (!proyectoProcesado.relaciones || !proyectoProcesado.tablas) {
                console.warn("El proyecto no tiene relaciones o tablas para enriquecer.");
                proyectoProcesado.relaciones_enriquecidas = [];
                proyectoProcesado.tablas_enriquecidas = proyectoProcesado.tablas || [];
                return proyectoProcesado;
            }

            // 1) Normalizar atributos, limpiar basura y marcar PK/FK
            (proyectoProcesado.tablas || []).forEach(tabla => {
                // Limpia atributos basura como (primary, foreign, on...) y constraints
                tabla.atributos = limpiarAtributos(tabla);

                // Estructuras auxiliares
                tabla.hijos = [];
                tabla.padres = [];
                tabla.esIntermedia = false;

                // Normaliza flags
                tabla.atributos.forEach(attr => {
                    attr.esPK = !!attr.esPK || !!attr.is_pk;
                    attr.esFK = !!attr.esFK || !!attr.is_fk;
                });
            });

            // 2) Asegurar tablaReferenciada en cada FK usando el SQL de la tabla hija
            (proyectoProcesado.relaciones || []).forEach(rel => {
                const tablaPadre = proyectoProcesado.tablas.find(t => t.id === rel.tabla1?.id);
                const tablaHijo = proyectoProcesado.tablas.find(t => t.id === rel.tabla2?.id);
                if (!tablaPadre || !tablaHijo) return;

                const sql = tablaHijo.sqlDescripcion || tablaHijo.sql_descripcion || "";
                tablaHijo.atributos.forEach(attr => {
                    if (attr.esFK && !attr.tablaReferenciada) {
                        // foreign key (...) references <NOMBRE_TABLA> ...
                        const re = new RegExp(`foreign\\s+key.*?\\b${attr.nombre}\\b.*?references\\s+([\\w"]+)`, "i");
                        const m = sql.match(re);
                        let ref = m ? m[1] : tablaPadre.nombre;
                        // Limpia comillas si vinieran
                        ref = (ref || "").replace(/^"+|"+$/g, "");
                        attr.tablaReferenciada = ref;
                        console.log(`Asignado tablaReferenciada='${attr.tablaReferenciada}' al FK '${attr.nombre}' en tabla '${tablaHijo.nombre}'`);
                    }
                });
            });

            // 3) Construir relaciones enriquecidas (con deduplicación ManyToMany)
            const relacionesEnriquecidas = [];
            const seenM2M = new Set(); // evita duplicados ManyToMany

            (proyectoProcesado.relaciones || []).forEach(rel => {
                const tabla1 = proyectoProcesado.tablas.find(t => t.id === rel.tabla1?.id);
                const tabla2 = proyectoProcesado.tablas.find(t => t.id === rel.tabla2?.id);
                if (!tabla1 || !tabla2) return;

                const fks1 = tabla1.atributos.filter(a => a.esFK);
                const fks2 = tabla2.atributos.filter(a => a.esFK);

                const esJoin1 = fks1.length > 1 && fks1.every(fk => fk.esPK);
                const esJoin2 = fks2.length > 1 && fks2.every(fk => fk.esPK);

                // --- Caso ManyToMany (tabla intermedia) ---
                if (esJoin1 || esJoin2) {
                    const joinTable = esJoin1 ? tabla1 : tabla2;
                    joinTable.esIntermedia = true;

                    const padres = joinTable.atributos.filter(a => a.esFK);
                    if (padres.length === 2) {
                        const [fk1, fk2] = padres;

                        const tablaPadre1 = proyectoProcesado.tablas.find(t => t.nombre === fk1.tablaReferenciada);
                        const tablaPadre2 = proyectoProcesado.tablas.find(t => t.nombre === fk2.tablaReferenciada);
                        if (!tablaPadre1 || !tablaPadre2 || tablaPadre1.nombre === tablaPadre2.nombre) return;

                        const pk1 = tablaPadre1.atributos.find(a => a.esPK);
                        const pk2 = tablaPadre2.atributos.find(a => a.esPK);
                        if (!pk1 || !pk2) {
                            console.warn(`⚠️ No se encontraron PKs válidas en ${tablaPadre1?.nombre} o ${tablaPadre2?.nombre}`);
                            return;
                        }

                        // Clave única de dedup (ordenada para que A|B == B|A)
                        const [a, b] = [tablaPadre1.nombre, tablaPadre2.nombre].sort();
                        const key = `${a}|${b}|${joinTable.nombre}`;
                        if (seenM2M.has(key)) return;
                        seenM2M.add(key);

                        console.log(`🔗 Detectada relación ManyToMany entre ${tablaPadre1.nombre} y ${tablaPadre2.nombre} usando ${joinTable.nombre}`);

                        relacionesEnriquecidas.push({
                            id: rel.id,
                            tipo: "ManyToMany",
                            tabla1: tablaPadre1.nombre,
                            tabla2: tablaPadre2.nombre,
                            tabla_intermedia: joinTable.nombre,
                            joinColumns: [{ nombre: fk1.nombre, referencia: `${tablaPadre1.nombre}.${pk1.nombre}` }],
                            inverseJoinColumns: [{ nombre: fk2.nombre, referencia: `${tablaPadre2.nombre}.${pk2.nombre}` }],
                            pkGetter: `get${capitalize(camelize(pk1.nombre))}`,
                            pkSetter: `set${capitalize(camelize(pk1.nombre))}`
                        });
                    }
                    return;
                }

                // --- Caso normal ManyToOne / OneToMany ---
                const pkAttr = tabla1.atributos.find(attr => attr.esPK);
                const fkAttr = tabla2.atributos.find(attr => attr.esFK && attr.tablaReferenciada === tabla1.nombre);

                if (!pkAttr || !fkAttr) {
                    console.warn(`No se encontraron PK o FK válidos en la relación: ${rel.id}`);
                    return;
                }

                const pkName = pkAttr.nombre;
                const relacion = {
                    id: rel.id,
                    tipo: "ManyToOne",
                    tablaPadre: tabla1.nombre,
                    tablaHijo: tabla2.nombre,
                    columna_pk: pkName,
                    columna_fk: fkAttr.nombre,
                    pkGetter: `get${capitalize(camelize(pkName))}`,
                    pkSetter: `set${capitalize(camelize(pkName))}`,
                    inversa: {
                        tipo: "OneToMany",
                        mappedBy: camelize(fkAttr.nombre) // mappedBy debe ser el nombre del campo en la hija
                    }
                };

                // guardar vínculos padre/hijo para referencia
                tabla2.padres.push({ tabla: tabla1.nombre, columna_pk: pkName, columna_fk: fkAttr.nombre });
                tabla1.hijos.push({ tabla: tabla2.nombre, columna_pk: pkName, columna_fk: fkAttr.nombre });

                relacionesEnriquecidas.push(relacion);
            });

            proyectoProcesado.relaciones_enriquecidas = relacionesEnriquecidas;
            proyectoProcesado.tablas_enriquecidas = proyectoProcesado.tablas;

            console.log("✅ Relaciones enriquecidas:", relacionesEnriquecidas);
            console.log("✅ Tablas enriquecidas:", proyectoProcesado.tablas_enriquecidas);

            return proyectoProcesado;
        })
        .catch(error => {
            console.error("❌ Error al enriquecer relaciones:", error);
            mostrarNotificacionError("Error al enriquecer relaciones: " + error.message);
            return null;
        });
}

function generarAtributoJPA(atributo, tabla, proyecto) {
    if (esPalabraReservada(atributo.nombre)) return '';

    if (!proyecto.relaciones_enriquecidas) return '';

    const tipoJava = mapearTipoSpringBoot(atributo.tipoDato || atributo.tipo_dato);
    const fieldName = camelize(atributo.nombre);
    let code = '';

    const esPK = atributo.esPK;
    const esFK = atributo.esFK;
    const esCompuesta = (tabla.atributos || []).filter(a => a.esPK).length > 1;

    // === 1. PK simple ===
    if (esPK && !esFK && !esCompuesta) {
        code += `    @Id\n`;
        if (atributo.auto_increment) {
            code += `    @GeneratedValue(strategy = GenerationType.IDENTITY)\n`;
        }
        code += `    @Column(name = "${atributo.nombre.toUpperCase()}", nullable = false)\n`;
        code += `    private ${tipoJava} ${fieldName};\n\n`;
        return code;
    }

    // === 2. FK ===
    if (esFK) {
        const rel = proyecto.relaciones_enriquecidas.find(rel =>
            rel.tablaHijo === tabla.nombre && rel.columna_fk === atributo.nombre
        );

        if (rel) {
            const classNameRef = capitalize(rel.tablaPadre);
            const fieldRef = camelize(classNameRef);

            code += `    @ManyToOne(fetch = FetchType.LAZY)\n`;

            if (esCompuesta && esPK) {
                code += `    @MapsId("${fieldName}")\n`;
            }

            code += `    @JoinColumn(name = "${rel.columna_fk}", referencedColumnName = "${rel.columna_pk}"${atributo.esNulo ? '' : ', nullable = false'})\n`;
            code += `    private ${classNameRef} ${fieldRef};\n\n`;
            return code;
        }
    }

    // === 3. Atributo normal ===
    code += `    @Column(name = "${atributo.nombre.toUpperCase()}"${atributo.esNulo ? '' : ', nullable = false'})\n`;
    code += `    private ${tipoJava} ${fieldName};\n\n`;
    return code;
}

function generarGetterSetter(atributo, tabla, proyecto) {
    if (esPalabraReservada(atributo.nombre)) return '';
    if (!proyecto.relaciones_enriquecidas) return '';

    const relacionesEnriquecidas = proyecto.relaciones_enriquecidas || [];
    const isPKCompuesta = (tabla.atributos || []).filter(a => a.esPK).length > 1;

    let tipoJava = mapearTipoSpringBoot(atributo.tipoDato || atributo.tipo_dato);
    let fieldName = camelize(atributo.nombre);
    let methodName = capitalize(fieldName);

    // Caso FK (relación ManyToOne)
    if (atributo.esFK) {
        const relacion = relacionesEnriquecidas.find(rel =>
            rel.tablaHijo === tabla.nombre && rel.columna_fk === atributo.nombre
        );
        if (relacion) {
            tipoJava = capitalize(relacion.tablaPadre);
            fieldName = camelize(tipoJava);
            methodName = capitalize(fieldName);
        }
    }

    // Caso EmbeddedId (omitimos getter/setter para atributos incluidos en la clase embeddable)
    if (isPKCompuesta && atributo.esPK && !atributo.esFK) {
        return '';
    }

    return `    public ${tipoJava} get${methodName}() {\n` +
        `        return ${fieldName};\n` +
        `    }\n\n` +
        `    public void set${methodName}(${tipoJava} ${fieldName}) {\n` +
        `        this.${fieldName} = ${fieldName};\n` +
        `    }\n\n`;
}

// function generarEntidadJPA(tabla, proyecto, packageName) {
//     const className = capitalize(tabla.nombre);
//     if (!proyecto.relaciones_enriquecidas) return { entidad: '', embeddable: null };

//     let entity = `package ${packageName}.entities;\n\n`;
//     entity += `import jakarta.persistence.*;\n`;
//     entity += `import java.util.*;\n`;
//     entity += `import java.time.*;\n`;
//     entity += `import java.math.BigDecimal;\n\n`;

//     entity += `@Entity\n`;
//     entity += `@Table(name = \"${tabla.nombre}\")\n`;
//     entity += `public class ${className} {\n\n`;

//     const pks = (tabla.atributos || []).filter(a => a.esPK);
//     let embeddable = null;

//     if (pks.length > 1) {
//         const classNameId = capitalize(tabla.nombre) + "Id";
//         entity += `    @EmbeddedId\n`;
//         entity += `    private ${classNameId} id;\n\n`;

//         tabla.atributos
//             .filter(a => a.esFK)
//             .forEach(attr => {
//                 const rel = proyecto.relaciones_enriquecidas.find(r =>
//                     r.tablaHijo === tabla.nombre && r.columna_fk === attr.nombre
//                 );
//                 if (rel) {
//                     const classNameRef = capitalize(rel.tablaPadre);
//                     const fieldRef = camelize(classNameRef);
//                     const campoMapsId = camelize(attr.nombre);
//                     entity += `    @ManyToOne(fetch = FetchType.LAZY)\n`;
//                     entity += `    @MapsId(\"${campoMapsId}\")\n`;
//                     entity += `    @JoinColumn(name = \"${attr.nombre.toUpperCase()}\", referencedColumnName = \"${rel.columna_pk}\"${attr.esNulo ? '' : ', nullable = false'})\n`;
//                     entity += `    private ${classNameRef} ${fieldRef};\n\n`;

//                     entity += `    public ${classNameRef} get${capitalize(fieldRef)}() {\n`;
//                     entity += `        return ${fieldRef};\n`;
//                     entity += `    }\n\n`;
//                     entity += `    public void set${capitalize(fieldRef)}(${classNameRef} ${fieldRef}) {\n`;
//                     entity += `        this.${fieldRef} = ${fieldRef};\n`;
//                     entity += `    }\n\n`;
//                 }
//             });

//         embeddable = generarClaseEmbeddable(tabla, packageName);
//     } else {
//         (tabla.atributos || []).forEach(atributo => {
//             entity += generarAtributoJPA(atributo, tabla, proyecto);
//         });
//     }

//     entity += generarRelacionesInversas(tabla, proyecto);
//     entity += `    public ${className}() {}\n\n`;

//     if (pks.length > 1) {
//         const classNameId = capitalize(tabla.nombre) + "Id";
//         entity += `    public ${classNameId} getId() {\n`;
//         entity += `        return id;\n`;
//         entity += `    }\n\n`;
//         entity += `    public void setId(${classNameId} id) {\n`;
//         entity += `        this.id = id;\n`;
//         entity += `    }\n\n`;
//     } else {
//         (tabla.atributos || []).forEach(atributo => {
//             entity += generarGetterSetter(atributo, tabla, proyecto);
//         });
//     }

//     entity += `}\n`;
//     return { entidad: entity, embeddable };
// }

function generarEntidadJPA(tabla, proyecto, packageName) {
    const className = capitalize(tabla.nombre);
    if (!proyecto.relaciones_enriquecidas) return { entidad: '', embeddable: null };

    let entity = `package ${packageName}.entities;\n\n`;
    entity += `import jakarta.persistence.*;\n`;
    entity += `import java.util.*;\n`;
    entity += `import java.time.*;\n`;
    entity += `import java.math.BigDecimal;\n\n`;

    entity += `@Entity\n`;
    entity += `@Table(name = "${tabla.nombre}")\n`;
    entity += `public class ${className} {\n\n`;

    const pks = (tabla.atributos || []).filter(a => a.esPK);
    let embeddable = null;

    if (pks.length > 1) {
        const classNameId = capitalize(tabla.nombre) + "Id";
        entity += `    @EmbeddedId\n`;
        entity += `    private ${classNameId} id;\n\n`;

        // Relaciones ManyToOne con MapsId
        tabla.atributos
            .filter(a => a.esFK)
            .forEach(attr => {
                const rel = proyecto.relaciones_enriquecidas.find(r =>
                    r.tablaHijo === tabla.nombre && r.columna_fk === attr.nombre
                );
                if (rel) {
                    const classNameRef = capitalize(rel.tablaPadre);
                    const fieldRef = camelize(classNameRef);
                    const campoMapsId = camelize(attr.nombre);

                    entity += `    @ManyToOne(fetch = FetchType.LAZY)\n`;
                    entity += `    @MapsId("${campoMapsId}")\n`;
                    entity += `    @JoinColumn(name = "${attr.nombre.toUpperCase()}", referencedColumnName = "${rel.columna_pk}"${attr.esNulo ? '' : ', nullable = false'})\n`;
                    entity += `    private ${classNameRef} ${fieldRef};\n\n`;

                    entity += `    public ${classNameRef} get${capitalize(fieldRef)}() {\n`;
                    entity += `        return ${fieldRef};\n`;
                    entity += `    }\n\n`;
                    entity += `    public void set${capitalize(fieldRef)}(${classNameRef} ${fieldRef}) {\n`;
                    entity += `        this.${fieldRef} = ${fieldRef};\n`;
                    entity += `    }\n\n`;
                }
            });

        embeddable = generarClaseEmbeddable(tabla, packageName);
    } else {
        // Genera atributos y relaciones si no hay PK compuesta
        (tabla.atributos || []).forEach(atributo => {
            entity += generarAtributoJPA(atributo, tabla, proyecto);
        });
    }

    // Relaciones inversas (OneToMany, ManyToMany bidireccional)
    entity += generarRelacionesInversas(tabla, proyecto);

    // Constructor vacío
    entity += `    public ${className}() {}\n\n`;

    // Getters/Setters según tipo de PK
    if (pks.length > 1) {
        const classNameId = capitalize(tabla.nombre) + "Id";
        entity += `    public ${classNameId} getId() {\n`;
        entity += `        return id;\n`;
        entity += `    }\n\n`;
        entity += `    public void setId(${classNameId} id) {\n`;
        entity += `        this.id = id;\n`;
        entity += `    }\n\n`;
        // Ya se generaron getters/setters específicos arriba
    } else {
        // Generar getters/setters solo una vez (ya están filtrados)
        (tabla.atributos || []).forEach(atributo => {
            entity += generarGetterSetter(atributo, tabla, proyecto);
        });
    }

    entity += `}\n`;
    return { entidad: entity, embeddable };
}

function generarRelacionesInversas(tabla, proyecto) {
    const relacionesEnriquecidas = proyecto.relaciones_enriquecidas || [];
    let resultado = '';

    relacionesEnriquecidas.forEach(rel => {
        // Caso OneToMany
        if (rel.tipo === "ManyToOne" && rel.tablaPadre === tabla.nombre) {
            const claseHija = capitalize(rel.tablaHijo);
            const listaNombre = camelize(rel.tablaHijo) + 's';
            const campoEnHija = camelize(rel.tablaPadre);

            resultado += `    @OneToMany(mappedBy = "${campoEnHija}", cascade = CascadeType.ALL, orphanRemoval = true)
`;
            resultado += `    private List<${claseHija}> ${listaNombre} = new ArrayList<>();

`;
            resultado += `    public List<${claseHija}> get${capitalize(listaNombre)}() {
`;
            resultado += `        return ${listaNombre};
`;
            resultado += `    }

`;
            resultado += `    public void set${capitalize(listaNombre)}(List<${claseHija}> ${listaNombre}) {
`;
            resultado += `        this.${listaNombre} = ${listaNombre};
`;
            resultado += `    }

`;
        }

        // Caso ManyToMany bidireccional
        if (rel.tipo === "ManyToMany" && rel.tabla1 === tabla.nombre && rel.joinColumns?.length && rel.inverseJoinColumns?.length) {
            const claseDestino = capitalize(rel.tabla2);
            const listaNombre = camelize(rel.tabla2) + 's';

            resultado += `    @ManyToMany
`;
            resultado += `    @JoinTable(
`;
            resultado += `        name = "${rel.tabla_intermedia}",
`;
            resultado += `        joinColumns = @JoinColumn(name = "${rel.joinColumns[0].nombre}", referencedColumnName = "${rel.joinColumns[0].referencia.split('.')[1]}"),
`;
            resultado += `        inverseJoinColumns = @JoinColumn(name = "${rel.inverseJoinColumns[0].nombre}", referencedColumnName = "${rel.inverseJoinColumns[0].referencia.split('.')[1]}")
`;
            resultado += `    )
`;
            resultado += `    private List<${claseDestino}> ${listaNombre} = new ArrayList<>();

`;
            resultado += `    public List<${claseDestino}> get${capitalize(listaNombre)}() {
`;
            resultado += `        return ${listaNombre};
`;
            resultado += `    }

`;
            resultado += `    public void set${capitalize(listaNombre)}(List<${claseDestino}> ${listaNombre}) {
`;
            resultado += `        this.${listaNombre} = ${listaNombre};
`;
            resultado += `    }

`;
        }
    });

    return resultado;
}

function generarClaseEmbeddable(tabla, packageName) {
    const classNameId = capitalize(tabla.nombre) + "Id";
    let code = `package ${packageName}.entities;

`;
    code += `import jakarta.persistence.*;
`;
    code += `import java.io.Serializable;
`;
    code += `import java.util.*;

`;
    code += `@Embeddable
`;
    code += `public class ${classNameId} implements Serializable {

`;

    // --- Campos PK ---
    tabla.atributos.filter(a => a.esPK).forEach(attr => {
        const tipoJava = mapearTipoSpringBoot(attr.tipoDato || attr.tipo_dato);
        const fieldName = camelize(attr.nombre);
        code += `    @Column(name = "${attr.nombre.toUpperCase()}")
`;
        code += `    private ${tipoJava} ${fieldName};

`;
    });

    // --- Constructor vacío ---
    code += `    public ${classNameId}() {}

`;

    // --- Getters y Setters ---
    tabla.atributos.filter(a => a.esPK).forEach(attr => {
        const tipoJava = mapearTipoSpringBoot(attr.tipoDato || attr.tipo_dato);
        const fieldName = camelize(attr.nombre);
        const methodName = capitalize(fieldName);

        code += `    public ${tipoJava} get${methodName}() {
`;
        code += `        return ${fieldName};
`;
        code += `    }

`;
        code += `    public void set${methodName}(${tipoJava} ${fieldName}) {
`;
        code += `        this.${fieldName} = ${fieldName};
`;
        code += `    }

`;
    });

    // --- equals ---
    code += `    @Override
`;
    code += `    public boolean equals(Object o) {
`;
    code += `        if (this == o) return true;
`;
    code += `        if (o == null || getClass() != o.getClass()) return false;
`;
    code += `        ${classNameId} that = (${classNameId}) o;
`;
    const equalsChecks = tabla.atributos
        .filter(a => a.esPK)
        .map(a => `Objects.equals(${camelize(a.nombre)}, that.${camelize(a.nombre)})`);
    code += `        return ` + equalsChecks.join(" && ") + `;
`;
    code += `    }

`;

    // --- hashCode ---
    code += `    @Override
`;
    code += `    public int hashCode() {
`;
    code += `        return Objects.hash(${tabla.atributos.filter(a => a.esPK).map(a => camelize(a.nombre)).join(", ")});
`;
    code += `    }

`;
    code += `}
`;
    return code;
}




function generarDTOInversa(tabla, proyecto) {
    const relaciones = proyecto.relaciones_enriquecidas || [];
    let campos = '';
    let gettersSetters = '';

    relaciones.forEach(rel => {
        // Inversa de ManyToMany (ej: Boleto.peliculas -> List<String> codigosPeliculas)
        if (rel.tipo === 'ManyToMany' && rel.tabla1 === tabla.nombre) {
            const nombreLista = camelize(rel.tabla2) + 'Ids';
            campos += `    private List<String> ${nombreLista} = new ArrayList<>();\n\n`;

            const metodo = capitalize(nombreLista);
            gettersSetters += `    public List<String> get${metodo}() {\n        return ${nombreLista};\n    }\n\n`;
            gettersSetters += `    public void set${metodo}(List<String> ${nombreLista}) {\n        this.${nombreLista} = ${nombreLista};\n    }\n\n`;
        }

        // Inversa de OneToMany (opcional, si quieres incluirlo como List<Integer>)
        // Por ejemplo: Cliente.boletos -> List<Integer> nrosBoletos
        if (rel.tipo === 'ManyToOne' && rel.tablaPadre === tabla.nombre) {
            const nombreLista = camelize(rel.tablaHijo) + 'Ids';
            campos += `    private List<Integer> ${nombreLista} = new ArrayList<>();\n\n`;

            const metodo = capitalize(nombreLista);
            gettersSetters += `    public List<Integer> get${metodo}() {\n        return ${nombreLista};\n    }\n\n`;
            gettersSetters += `    public void set${metodo}(List<Integer> ${nombreLista}) {\n        this.${nombreLista} = ${nombreLista};\n    }\n\n`;
        }
    });

    return { campos, gettersSetters };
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
        mapearTipoSpringBoot(attr.tipo_dato || attr.tipoDato) !== null &&
        !esPalabraReservada(attr.nombre)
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

    // --- Relaciones inversas como listas de IDs ---
    const dtoInversas = generarDTOInversa(tabla, proyecto);
    dto += dtoInversas.campos;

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

    // --- Getters y Setters de relaciones inversas ---
    dto += dtoInversas.gettersSetters;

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

    const pkField = tabla.atributos?.find(attr => attr.is_pk);
    const pkType = pkField ? mapearTipoSpringBoot(pkField.tipo_dato) : 'Long';

    let service = `package ${pkg}.services;\n\n`;
    service += `import ${pkg}.entities.${className};\n`;
    service += `import ${pkg}.repositories.${repoName};\n`;
    service += `import ${pkg}.dto.${dtoName};\n`;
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
    service += `    public Optional<${dtoName}> buscarPorId(${pkType} id) {\n`;
    service += `        return ${camelize(tabla.nombre)}Repository.findById(id)\n`;
    service += `                .map(this::convertirADTO);\n    }\n\n`;

    // --- Guardar
    service += `    public ${dtoName} guardar(${dtoName} dto) {\n`;
    service += `        ${className} entidad = convertirAEntidad(dto);\n`;
    service += `        entidad = ${camelize(tabla.nombre)}Repository.save(entidad);\n`;
    service += `        return convertirADTO(entidad);\n    }\n\n`;

    // --- Actualizar
    service += `    public Optional<${dtoName}> actualizar(${pkType} id, ${dtoName} dto) {\n`;
    service += `        Optional<${className}> opt = ${camelize(tabla.nombre)}Repository.findById(id);\n`;
    service += `        if (opt.isEmpty()) return Optional.empty();\n\n`;
    service += `        ${className} entidad = opt.get();\n`;

    tabla.atributos?.filter(attr =>
        !attr.is_pk && !esPalabraReservada(attr.nombre) && mapearTipoSpringBoot(attr.tipo_dato)
    ).forEach(attr => {
        const nombreAttr = capitalize(camelize(attr.nombre));
        if (attr.is_fk && attr.tabla_referenciada) {
            const relacion = (proyecto.relaciones_enriquecidas || [])
                .find(r => r.tabla1 === tabla.nombre && r.columna_fk === attr.nombre);
            if (relacion && relacion.tabla2 && relacion.pkSetter) {
                const refClass = capitalize(relacion.tabla2);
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

    const { codeEntidad } = generarInversasService(tabla, proyecto);
    service += codeEntidad;

    service += `        entidad = ${camelize(tabla.nombre)}Repository.save(entidad);\n`;
    service += `        return Optional.of(convertirADTO(entidad));\n    }\n\n`;

    // --- Eliminar
    service += `    public boolean eliminar(${pkType} id) {\n`;
    service += `        if (${camelize(tabla.nombre)}Repository.existsById(id)) {\n`;
    service += `            ${camelize(tabla.nombre)}Repository.deleteById(id);\n`;
    service += `            return true;\n        }\n`;
    service += `        return false;\n    }\n\n`;

    // --- Existe
    service += `    public boolean existe(${pkType} id) {\n`;
    service += `        return ${camelize(tabla.nombre)}Repository.existsById(id);\n    }\n\n`;

    // --- Contar
    service += `    public Long contar() {\n`;
    service += `        return ${camelize(tabla.nombre)}Repository.countTotal();\n    }\n\n`;

    // --- convertirADTO
    service += `    private ${dtoName} convertirADTO(${className} entidad) {\n`;
    service += `        ${dtoName} dto = new ${dtoName}();\n`;

    tabla.atributos?.filter(attr =>
        !esPalabraReservada(attr.nombre) && mapearTipoSpringBoot(attr.tipo_dato)
    ).forEach(attr => {
        const nombreAttr = capitalize(camelize(attr.nombre));
        if (attr.is_fk && attr.tabla_referenciada) {
            const relacion = (proyecto.relaciones_enriquecidas || [])
                .find(r => r.tabla1 === tabla.nombre && r.columna_fk === attr.nombre);
            if (relacion && relacion.tabla2 && relacion.pkGetter) {
                const refClass = capitalize(relacion.tabla2);
                service += `        if (entidad.get${refClass}() != null) {\n`;
                service += `            dto.set${nombreAttr}(entidad.get${refClass}().${relacion.pkGetter}());\n`;
                service += `        }\n`;
            }
        } else {
            service += `        dto.set${nombreAttr}(entidad.get${nombreAttr}());\n`;
        }
    });

    const { codeDTO } = generarInversasService(tabla, proyecto);
    service += codeDTO;
    service += `        return dto;\n    }\n\n`;

    // --- convertirAEntidad
    service += `    private ${className} convertirAEntidad(${dtoName} dto) {\n`;
    service += `        ${className} entidad = new ${className}();\n`;

    tabla.atributos?.filter(attr =>
        !attr.is_pk && !esPalabraReservada(attr.nombre) && mapearTipoSpringBoot(attr.tipo_dato)
    ).forEach(attr => {
        const nombreAttr = capitalize(camelize(attr.nombre));
        if (attr.is_fk && attr.tabla_referenciada) {
            const relacion = (proyecto.relaciones_enriquecidas || [])
                .find(r => r.tabla1 === tabla.nombre && r.columna_fk === attr.nombre);
            if (relacion && relacion.tabla2 && relacion.pkSetter) {
                const refClass = capitalize(relacion.tabla2);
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

    service += codeEntidad;
    service += `        return entidad;\n    }\n`;

    service += `}\n`;

    return service;
}

function generarInversasService(tabla, proyecto) {
    let codeDTO = '';
    let codeEntidad = '';

    const relaciones = (proyecto && proyecto.relaciones_enriquecidas) || [];

    relaciones.forEach(rel => {
        const esPadre = rel.tablaPadre === tabla.nombre;
        const hijo = rel.tablaHijo;
        const clase = capitalize(hijo);
        const campo = camelize(pluralize(hijo));
        const getter = `get${capitalize(campo)}`;
        const setter = `set${capitalize(campo)}`;
        const pkGetter = rel.pkGetterHijo;
        const pkSetter = rel.pkSetterHijo;
        const tipoColumna = rel.tipoColumnaHijo;

        if (rel.tipo === 'ManyToMany' && esPadre) {
            // convertirADTO: lista de IDs
            codeDTO += `        if (entidad.${getter}() != null) {\n`;
            codeDTO += `            dto.${setter}(entidad.${getter}()\n`;
            codeDTO += `                .stream().map(e -> e.${pkGetter}())\n`;
            codeDTO += `                .collect(Collectors.toList()));\n`;
            codeDTO += `        }\n\n`;

            // convertirAEntidad: lista de entidades
            codeEntidad += `        if (dto.${getter}() != null) {\n`;
            codeEntidad += `            List<${clase}> ${campo} = dto.${getter}()\n`;
            codeEntidad += `                .stream().map(id -> {\n`;
            codeEntidad += `                    ${clase} e = new ${clase}();\n`;
            codeEntidad += `                    e.${pkSetter}(id);\n`;
            codeEntidad += `                    return e;\n`;
            codeEntidad += `                }).collect(Collectors.toList());\n`;
            codeEntidad += `            entidad.${setter}(${campo});\n`;
            codeEntidad += `        }\n\n`;
        }

        if (rel.tipo === 'OneToMany' && esPadre) {
            // convertirADTO: lista de IDs
            codeDTO += `        if (entidad.${getter}() != null) {\n`;
            codeDTO += `            dto.${setter}(entidad.${getter}()\n`;
            codeDTO += `                .stream().map(e -> e.${pkGetter}())\n`;
            codeDTO += `                .collect(Collectors.toList()));\n`;
            codeDTO += `        }\n\n`;

            // convertirAEntidad: lista de hijos desde IDs
            codeEntidad += `        if (dto.${getter}() != null) {\n`;
            codeEntidad += `            List<${clase}> ${campo} = dto.${getter}()\n`;
            codeEntidad += `                .stream().map(id -> {\n`;
            codeEntidad += `                    ${clase} e = new ${clase}();\n`;
            codeEntidad += `                    e.${pkSetter}(id);\n`;
            codeEntidad += `                    return e;\n`;
            codeEntidad += `                }).collect(Collectors.toList());\n`;
            codeEntidad += `            entidad.${setter}(${campo});\n`;
            codeEntidad += `        }\n\n`;
        }
    });

    return { codeDTO, codeEntidad };
}


function generarRepository(tabla, packageName) {
    const className = capitalize(tabla.nombre);
    const repoName = `${className}Repository`;
    const nombreUsuario = obtenerNombreUsuarioActual();
    const pkg = packageName.toLowerCase();

    const pkField = tabla.atributos?.find(attr => attr.is_pk);
    const pkType = pkField ? mapearTipoSpringBoot(pkField.tipo_dato) : 'Long';

    let repo = `package ${pkg}.repositories;\n\n`;
    repo += `import ${pkg}.entities.${className};\n`;
    repo += `import org.springframework.data.jpa.repository.JpaRepository;\n`;
    repo += `import org.springframework.data.jpa.repository.Query;\n`;
    repo += `import org.springframework.data.repository.query.Param;\n`;
    repo += `import org.springframework.stereotype.Repository;\n`;
    repo += `import java.util.*;\n\n`;

    repo += `/**\n`;
    repo += ` * Repository: ${repoName}\n`;
    repo += ` * Generado por: ${nombreUsuario}\n`;
    repo += ` * Fecha: ${new Date().toLocaleString('es-ES')}\n`;
    repo += ` */\n`;
    repo += `@Repository\n`;
    repo += `public interface ${repoName} extends JpaRepository<${className}, ${pkType}> {\n\n`;

    // Agregar funciones útiles generadas automáticamente
    repo += generarConsultasCustomRepository(tabla, className, pkType);

    repo += `}\n`;
    return repo;
}

function generarConsultasCustomRepository(tabla, className, pkType) {
    let code = '';
    const pkField = tabla.atributos?.find(attr => attr.is_pk);

    // Buscar por texto (solo el primero de tipo String que no sea PK)
    const primerTexto = (tabla.atributos || []).find(attr => {
        const tipo = mapearTipoSpringBoot(attr.tipo_dato);
        return tipo === 'String' && !attr.is_pk && !esPalabraReservada(attr.nombre);
    });

    if (primerTexto) {
        const campo = camelize(primerTexto.nombre);
        code += `    // Buscar por texto en campo ${campo}\n`;
        code += `    @Query("SELECT e FROM ${className} e WHERE LOWER(e.${campo}) LIKE LOWER(CONCAT('%', :${campo}, '%'))")\n`;
        code += `    List<${className}> findBy${capitalize(campo)}ContainingIgnoreCase(@Param("${campo}") String ${campo});\n\n`;
    }

    if (pkField) {
        const pkNombre = capitalize(camelize(pkField.nombre));
        const pkParam = camelize(pkField.nombre);
        code += `    // Verificar existencia por ID\n`;
        code += `    boolean existsBy${pkNombre}(${pkType} ${pkParam});\n\n`;

        code += `    // Encontrar todos ordenados por ID descendente\n`;
        code += `    @Query("SELECT e FROM ${className} e ORDER BY e.${pkParam} DESC")\n`;
        code += `    List<${className}> findAllOrderById();\n\n`;
    }

    code += `    // Contar total de registros\n`;
    code += `    @Query("SELECT COUNT(e) FROM ${className} e")\n`;
    code += `    Long countTotal();\n\n`;

    return code;
}

function generarController(tabla, packageName, proyecto) {
    const className = capitalize(tabla.nombre);
    const controllerName = `${className}Controller`;
    const serviceName = `${className}Service`;
    const dtoName = `${className}DTO`;
    const nombreUsuario = obtenerNombreUsuarioActual();
    const pkg = packageName.toLowerCase();

    const pkField = tabla.atributos?.find(attr => attr.is_pk);
    const pkType = pkField ? mapearTipoSpringBoot(pkField.tipo_dato || attr.tipoDato) : 'Long';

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

    controller += generarControladorDTO(tabla, dtoName, pkType);

    controller += `}\n`;
    return controller;
}

function generarControladorDTO(tabla, dtoName, pkType) {
    const nombreCamel = camelize(tabla.nombre);
    let code = '';

    // === Listar ===
    code += `    @GetMapping\n`;
    code += `    public ResponseEntity<List<${dtoName}>> listar() {\n`;
    code += `        return ResponseEntity.ok(${nombreCamel}Service.listar());\n`;
    code += `    }\n\n`;

    // === Buscar por ID ===
    code += `    @GetMapping("/{id}")\n`;
    code += `    public ResponseEntity<${dtoName}> buscarPorId(@PathVariable ${pkType} id) {\n`;
    code += `        return ${nombreCamel}Service.buscarPorId(id)\n`;
    code += `                .map(ResponseEntity::ok)\n`;
    code += `                .orElse(ResponseEntity.notFound().build());\n`;
    code += `    }\n\n`;

    // === Guardar ===
    code += `    @PostMapping\n`;
    code += `    public ResponseEntity<${dtoName}> guardar(@Valid @RequestBody ${dtoName} ${nombreCamel}DTO) {\n`;
    code += `        ${dtoName} guardado = ${nombreCamel}Service.guardar(${nombreCamel}DTO);\n`;
    code += `        return ResponseEntity.status(201).body(guardado);\n`;
    code += `    }\n\n`;

    // === Actualizar ===
    code += `    @PutMapping("/{id}")\n`;
    code += `    public ResponseEntity<${dtoName}> actualizar(@PathVariable ${pkType} id, @Valid @RequestBody ${dtoName} ${nombreCamel}DTO) {\n`;
    code += `        return ${nombreCamel}Service.actualizar(id, ${nombreCamel}DTO)\n`;
    code += `                .map(ResponseEntity::ok)\n`;
    code += `                .orElse(ResponseEntity.notFound().build());\n`;
    code += `    }\n\n`;

    // === Eliminar ===
    code += `    @DeleteMapping("/{id}")\n`;
    code += `    public ResponseEntity<Void> eliminar(@PathVariable ${pkType} id) {\n`;
    code += `        boolean eliminado = ${nombreCamel}Service.eliminar(id);\n`;
    code += `        return eliminado ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();\n`;
    code += `    }\n\n`;

    // === Contar ===
    code += `    @GetMapping("/contar")\n`;
    code += `    public ResponseEntity<Long> contar() {\n`;
    code += `        return ResponseEntity.ok(${nombreCamel}Service.contar());\n`;
    code += `    }\n\n`;

    // === Existe ===
    code += `    @GetMapping("/{id}/existe")\n`;
    code += `    public ResponseEntity<Boolean> existe(@PathVariable ${pkType} id) {\n`;
    code += `        return ResponseEntity.ok(${nombreCamel}Service.existe(id));\n`;
    code += `    }\n`;

    return code;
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
    migracion += `CREATE DATABASE ${nombreDB};\n`;
    migracion += `USE ${nombreDB};\n\n`;

    // Ordenar tablas por dependencias (ordenamiento topológico)
    const tablasOrdenadas = ordenarTablasPorDependencias(proyecto.tablas, proyecto.relaciones || []);

    migracion += `-- ====================================================\n`;
    migracion += `-- CREACIÓN DE TABLAS\n`;
    migracion += `-- Orden: ${tablasOrdenadas.map(t => t.nombre).join(' → ')}\n`;
    migracion += `-- ====================================================\n\n`;

    // Generar SQL para cada tabla en el orden correcto
    tablasOrdenadas.forEach((tabla, index) => {
        migracion += `-- ${index + 1}. Tabla: ${tabla.nombre}\n`;
        migracion += `${tabla.sqlDescripcion.trim()}\n\n`;
    });

    return migracion;
}

function ordenarTablasPorDependencias(tablas, relaciones) {
    const grafo = new Map();
    const inDegree = new Map();

    // Inicializar grafo y grados de entrada
    tablas.forEach(tabla => {
        grafo.set(tabla.nombre, []);
        inDegree.set(tabla.nombre, 0);
    });

    // La tabla hija depende de la tabla padre (la hija apunta a la padre)
    relaciones.forEach(rel => {
        const tablaPadre = rel.tabla1.nombre; // Referenciada (debe existir antes)
        const tablaHija = rel.tabla2.nombre;  // Tiene la FK (depende de la padre)
        if (grafo.has(tablaHija) && grafo.has(tablaPadre)) {
            grafo.get(tablaHija).push(tablaPadre); // La hija depende de la padre
            inDegree.set(tablaPadre, (inDegree.get(tablaPadre) || 0) + 1);
        }
    });

    // Buscar nodos sin dependencias (grado de entrada 0)
    const cola = [];
    inDegree.forEach((grado, tabla) => {
        if (grado === 0) cola.push(tabla);
    });

    const orden = [];
    while (cola.length > 0) {
        const tabla = cola.shift();
        orden.push(tablas.find(t => t.nombre === tabla));

        grafo.get(tabla).forEach(adyacente => {
            inDegree.set(adyacente, inDegree.get(adyacente) - 1);
            if (inDegree.get(adyacente) === 0) {
                cola.push(adyacente);
            }
        });
    }

    if (orden.length !== tablas.length) {
        console.error('Error: Dependencias cíclicas detectadas entre las tablas.');
        throw new Error('No se puede ordenar las tablas debido a dependencias cíclicas.');
    }

    return orden;
}


/**
 * Generar application.properties
 * @param {Object} proyecto
 * @returns {string}
 */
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
    properties += `server.port=8080\n`;
    properties += `server.servlet.context-path=/api\n\n`;

    // Configuración de la base de datos MySQL
    properties += `# Configuración de la base de datos MySQL\n`;
    // properties += `spring.datasource.url=jdbc:mysql://localhost:3306/${nombreDB}\n`;
    properties += `spring.datasource.url=jdbc:mysql://localhost:3306/${nombreDB}?createDatabaseIfNotExist=true&allowPublicKeyRetrieval=true&useSSL=false\n`;
    properties += `spring.datasource.username=root\n`;
    properties += `spring.datasource.password=\n\n`;

    // Configuración de JPA / Hibernate
    properties += `# Configuración de JPA / Hibernate\n`;
    properties += `spring.jpa.hibernate.ddl-auto=update\n`;
    properties += `spring.jpa.show-sql=true\n`;
    properties += `spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQL8Dialect\n`;
    properties += `spring.jpa.properties.hibernate.format_sql=true\n\n`;

    // Configuración de logging
    properties += `# Configuración de logging\n`;
    properties += `logging.level.org.springframework.web=DEBUG\n`;
    properties += `logging.level.org.hibernate.SQL=DEBUG\n`;
    properties += `logging.level.org.hibernate.type.descriptor.sql.BasicBinder=TRACE\n\n`;

    // Configuración de CORS (para frontend Angular/React en local)
    properties += `# Configuración de CORS (para frontend Angular/React en local)\n`;
    properties += `cors.allowed-origins=http://localhost:3000,http://localhost:4200\n`;
    properties += `cors.allowed-methods=GET,POST,PUT,DELETE,OPTIONS\n`;
    properties += `cors.allowed-headers=*\n\n`;

    // Configuración de serialización/deserialización JSON
    properties += `# Configuración de serialización/deserialización JSON\n`;
    properties += `spring.jackson.deserialization.fail-on-unknown-properties=false\n`;
    properties += `spring.jackson.serialization.fail-on-empty-beans=false\n\n`;

    return properties;
}



function generarDatabaseInitializer(proyecto, packageName) {
    const nombreDB = proyecto.nombre.replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase();
    const nombreUsuario = obtenerNombreUsuarioActual();

    return `package ${packageName}.config;

import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.Statement;

/**
 * DatabaseInitializer
 * Verifica si la base de datos existe y la crea en caso contrario.
 * Proyecto: ${proyecto.nombre}
 * Generado por: ${nombreUsuario}
 * Fecha: ${new Date().toLocaleString('es-ES')}
 */
@Component
public class DatabaseInitializer {

    @Value("\${spring.datasource.url}")
    private String dbUrl;

    @Value("\${spring.datasource.username}")
    private String dbUser;

    @Value("\${spring.datasource.password}")
    private String dbPassword;

    @PostConstruct
    public void init() {
        try {
            // Conectar al servidor sin especificar la base (ej: jdbc:mysql://localhost:3306)
            String baseUrl = dbUrl.contains("/") ? dbUrl.substring(0, dbUrl.lastIndexOf("/")) : dbUrl;
            Connection conn = DriverManager.getConnection(baseUrl, dbUser, dbPassword);
            Statement stmt = conn.createStatement();

            // Crear base si no existe
            stmt.executeUpdate("CREATE DATABASE IF NOT EXISTS ${nombreDB}");
            stmt.close();
            conn.close();

            System.out.println("✅ Base de datos '${nombreDB}' verificada/creada correctamente.");

        } catch (Exception e) {
            System.err.println("❌ Error al inicializar base de datos: " + e.getMessage());
        }
    }
}
`;
}





/**
 * Generar pom.xml con todas las dependencias necesarias
 * @param {Object} proyecto
 * @param {string} packageName
 * @returns {string}
 */
function generarPomXML(proyecto, packageName) {
    const nombreArtifact = proyecto.nombre.toLowerCase().replace(/[^a-zA-Z0-9]/g, '');

    return `
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.5.6</version>
        <relativePath/>
    </parent>

    <groupId>${packageName}</groupId>
    <artifactId>${nombreArtifact}</artifactId>
    <version>1.0.0</version>
    <name>${proyecto.nombre}</name>
    <description>API REST generada automáticamente para ${proyecto.nombre}</description>

    <properties>
        <java.version>17</java.version>
    </properties>

       <dependencies>

        <!-- Web + JPA -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa</artifactId>
        </dependency>

        <!-- MySQL -->
        <dependency>
            <groupId>com.mysql</groupId>
            <artifactId>mysql-connector-j</artifactId>
            <scope>runtime</scope>
        </dependency>

        <!-- Devtools -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-devtools</artifactId>
            <scope>runtime</scope>
            <optional>true</optional>
        </dependency>

        <!-- Tests -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>

    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
            </plugin>
        </plugins>
    </build>
</project>
`.trim();
}


/**
 * Generar README para la API Spring Boot
 * @param {Object} proyecto
 * @param {Object} opciones
 * @returns {string}
 */
function generarReadmeSpringBootAPI(proyecto, opciones) {
    const packageName = opciones.packageName || `com.example.${proyecto.nombre.toLowerCase()}`;
    const nombreDB = proyecto.nombre.replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase();

    let readme = `# ${proyecto.nombre} - API REST Spring Boot\n\n`;
    readme += `🚀 API REST generada automáticamente desde el Diagramador SQL.\n\n`;

    readme += `## 📁 Estructura del Proyecto\n\n`;
    readme += `\`\`\`\n`;
    readme += `├── entities/          # Entidades JPA\n`;
    readme += `├── repositories/      # Repositorios Spring Data\n`;
    readme += `├── services/          # Lógica de negocio\n`;
    readme += `├── controllers/       # Controladores REST\n`;
    readme += `├── dto/              # Data Transfer Objects\n`;
    readme += `├── migrations/       # Scripts de migración SQL\n`;
    readme += `├── pom.xml           # Dependencias Maven\n`;
    readme += `└── application.properties\n`;
    readme += `\`\`\`\n\n`;

    readme += `## 🗃️ Tablas y Endpoints\n\n`;
    if (proyecto.tablas && proyecto.tablas.length > 0) {
        proyecto.tablas.forEach(tabla => {
            const baseUrl = `/api/${tabla.nombre.toLowerCase()}`;
            readme += `### ${tabla.nombre}\n\n`;
            readme += `| Método | Endpoint | Descripción |\n`;
            readme += `|--------|----------|-------------|\n`;
            readme += `| GET | \`${baseUrl}\` | Listar todos |\n`;
            readme += `| GET | \`${baseUrl}/{id}\` | Buscar por ID |\n`;
            readme += `| GET | \`${baseUrl}/buscar?campo=valor\` | Buscar por texto |\n`;
            readme += `| POST | \`${baseUrl}\` | Crear nuevo |\n`;
            readme += `| PUT | \`${baseUrl}/{id}\` | Actualizar |\n`;
            readme += `| DELETE | \`${baseUrl}/{id}\` | Eliminar |\n`;
            readme += `| GET | \`${baseUrl}/contar\` | Contar total |\n`;
            readme += `| GET | \`${baseUrl}/{id}/existe\` | Verificar existencia |\n\n`;
        });
    }

    readme += `## 🚀 Configuración e Instalación\n\n`;
    readme += `### 1. Prerrequisitos\n`;
    readme += `- Java 11 o superior\n`;
    readme += `- Maven 3.6+\n`;
    readme += `- MySQL 8.0+\n\n`;

    readme += `### 2. Base de Datos\n`;
    readme += `\`\`\`sql\n`;
    readme += `-- Ejecutar el script de migración\n`;
    readme += `mysql -u root -p < migrations/create_all_tables.sql\n`;
    readme += `\`\`\`\n\n`;

    readme += `### 3. Configuración\n`;
    readme += `Edita \`application.properties\`:\n`;
    readme += `\`\`\`properties\n`;
    readme += `spring.datasource.username=tu_usuario\n`;
    readme += `spring.datasource.password=tu_contraseña\n`;
    readme += `\`\`\`\n\n`;

    readme += `### 4. Ejecutar\n`;
    readme += `\`\`\`bash\n`;
    readme += `# Compilar\n`;
    readme += `mvn clean compile\n\n`;
    readme += `# Ejecutar\n`;
    readme += `mvn spring-boot:run\n\n`;
    readme += `# O crear JAR\n`;
    readme += `mvn clean package\n`;
    readme += `java -jar target/${proyecto.nombre.toLowerCase()}-1.0.0.jar\n`;
    readme += `\`\`\`\n\n`;

    readme += `## 🧪 Ejemplos de Uso\n\n`;
    if (proyecto.tablas && proyecto.tablas.length > 0) {
        const primeraTabla = proyecto.tablas[0];
        const baseUrl = `/api/${primeraTabla.nombre.toLowerCase()}`;

        readme += `### Ejemplo con ${primeraTabla.nombre}\n\n`;
        readme += `\`\`\`bash\n`;
        readme += `# Listar todos\n`;
        readme += `curl -X GET http://localhost:8080${baseUrl}\n\n`;

        readme += `# Crear nuevo\n`;
        readme += `curl -X POST http://localhost:8080${baseUrl} \\\n`;
        readme += `  -H "Content-Type: application/json" \\\n`;
        readme += `  -d '{\n`;

        const atributosEjemplo = primeraTabla.atributos?.filter(attr =>
            mapearTipoSpringBoot(attr.tipo_dato) !== null && !attr.is_pk
        ).slice(0, 3) || [];

        atributosEjemplo.forEach((attr, index) => {
            const valor = mapearTipoSpringBoot(attr.tipo_dato) === 'String' ? '"Ejemplo"' :
                mapearTipoSpringBoot(attr.tipo_dato) === 'Integer' ? '123' : 'true';
            const comma = index < atributosEjemplo.length - 1 ? ',' : '';
            readme += `    "${camelize(attr.nombre)}": ${valor}${comma}\n`;
        });

        readme += `  }'\n\n`;
        readme += `# Buscar por ID\n`;
        readme += `curl -X GET http://localhost:8080${baseUrl}/1\n\n`;
        readme += `# Actualizar\n`;
        readme += `curl -X PUT http://localhost:8080${baseUrl}/1 \\\n`;
        readme += `  -H "Content-Type: application/json" \\\n`;
        readme += `  -d '{"campo": "valor_actualizado"}'\n\n`;
        readme += `# Eliminar\n`;
        readme += `curl -X DELETE http://localhost:8080${baseUrl}/1\n`;
        readme += `\`\`\`\n\n`;
    }

    readme += `## 📋 Características\n\n`;
    readme += `✅ **API REST completa** - CRUD para todas las entidades\n`;
    readme += `✅ **Validaciones automáticas** - Bean Validation en DTOs\n`;
    readme += `✅ **Relaciones JPA** - Foreign Keys mapeadas automáticamente\n`;
    readme += `✅ **Migración SQL** - Script completo para crear BD\n`;
    readme += `✅ **Documentación** - Endpoints documentados\n`;
    readme += `✅ **CORS habilitado** - Lista para frontend\n`;
    readme += `✅ **Manejo de errores** - Respuestas HTTP apropiadas\n`;
    readme += `✅ **Transacciones** - @Transactional en servicios\n\n`;

    readme += `## 🌐 URL Base\n`;
    readme += `\`http://localhost:8080/api\`\n\n`;

    readme += `¡Tu API REST está lista para usar! 🎉\n`;

    return readme;
}

/**
 * Generar configuración de base de datos en JavaScript
 * @param {Object} proyecto
 * @param {Object} opciones
 * @returns {string}
 */
function generarConfiguracionBD(proyecto, opciones) {
    const nombreDB = proyecto.nombre.replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase();
    const nombreUsuario = obtenerNombreUsuarioActual();

    let config = `/**\n`;
    config += ` * Configuración de Base de Datos\n`;
    config += ` * Proyecto: ${proyecto.nombre}\n`;
    config += ` * Generado por: ${nombreUsuario}\n`;
    config += ` * Fecha: ${new Date().toLocaleString('es-ES')}\n`;
    config += ` */\n\n`;

    config += `const DatabaseConfig = {\n`;
    config += `    // Configuración para MySQL\n`;
    config += `    mysql: {\n`;
    config += `        host: 'localhost',\n`;
    config += `        port: 3306,\n`;
    config += `        database: '${nombreDB}',\n`;
    config += `        username: 'root',\n`;
    config += `        password: '',\n`;
    config += `        dialect: 'mysql',\n`;
    config += `        pool: {\n`;
    config += `            max: 10,\n`;
    config += `            min: 0,\n`;
    config += `            acquire: 30000,\n`;
    config += `            idle: 10000\n`;
    config += `        }\n`;
    config += `    },\n\n`;

    config += `    // Configuración para PostgreSQL\n`;
    config += `    postgresql: {\n`;
    config += `        host: 'localhost',\n`;
    config += `        port: 5432,\n`;
    config += `        database: '${nombreDB}',\n`;
    config += `        username: 'postgres',\n`;
    config += `        password: '',\n`;
    config += `        dialect: 'postgres'\n`;
    config += `    },\n\n`;

    config += `    // Configuración para SQLite\n`;
    config += `    sqlite: {\n`;
    config += `        storage: './${nombreDB}.sqlite',\n`;
    config += `        dialect: 'sqlite'\n`;
    config += `    }\n`;
    config += `};\n\n`;

    config += `// Exportar configuración\n`;
    config += `if (typeof module !== 'undefined' && module.exports) {\n`;
    config += `    module.exports = DatabaseConfig;\n`;
    config += `} else {\n`;
    config += `    window.DatabaseConfig = DatabaseConfig;\n`;
    config += `}\n`;

    return config;
}

/**
 * Generar README actualizado para estructura modular
 * @param {Object} proyecto
 * @param {Object} opciones
 * @returns {string}
 */
function generarReadmeSpringBootModular(proyecto, opciones) {
    const packageName = opciones.packageName || `com.example.${proyecto.nombre.toLowerCase()}`;

    let readme = `# ${proyecto.nombre} - API REST con Spring Boot\n\n`;
    readme += `Proyecto generado automáticamente desde el Diagramador SQL.\n\n`;

    readme += `## 📁 Estructura del Proyecto\n\n`;
    readme += "```plaintext\n";
    readme += `src/main/java/${packageName.replace(/\./g, "/")}/\n`;
    readme += `│   ├── controller/\n`;
    readme += `│   ├── entity/\n`;
    readme += `│   ├── repository/\n`;
    readme += `│   └── service/\n`;
    readme += `src/main/resources/\n`;
    readme += `│   ├── application.properties\n`;
    readme += `└── pom.xml\n`;
    readme += "```\n\n";

    readme += `## 🗃️ Tablas del Proyecto\n\n`;
    if (proyecto.tablas?.length > 0) {
        proyecto.tablas.forEach(tabla => {
            readme += `### ${tabla.nombre}\n`;
            if (tabla.atributos?.length > 0) {
                readme += `| Campo | Tipo | Restricciones |\n`;
                readme += `|-------|------|---------------|\n`;
                tabla.atributos.forEach(attr => {
                    const tipoJava = mapearTipoSpringBoot(attr.tipo_dato);
                    const restricciones = [];
                    if (attr.is_pk) restricciones.push('PK');
                    if (attr.is_fk) restricciones.push('FK');
                    if (!attr.is_nulo) restricciones.push('NOT NULL');
                    readme += `| ${attr.nombre} | ${tipoJava} | ${restricciones.join(', ') || '-'} |\n`;
                });
            }
            readme += "\n";
        });
    }

    readme += `## 🚀 Ejecución del Proyecto\n\n`;
    readme += `1. Crea la base de datos en MySQL:\n`;
    readme += "```sql\n";
    readme += `CREATE DATABASE ${proyecto.nombre.toLowerCase()};\n`;
    readme += "```\n\n";
    readme += `2. Configura \`src/main/resources/application.properties\` con tu usuario y contraseña de MySQL.\n\n`;
    readme += `3. Compila y ejecuta:\n`;
    readme += "```bash\n";
    readme += "mvn spring-boot:run\n";
    readme += "```\n\n";

    readme += `## 📬 Postman Collection\n\n`;
    readme += `En la raíz del proyecto encontrarás el archivo \`${proyecto.nombre}.postman_collection.json\`, que puedes importar en Postman para probar los endpoints.\n\n`;

    readme += `## 📋 Características\n\n`;
    readme += `✅ **Entidades JPA** - Cada tabla como clase Java\n`;
    readme += `✅ **Repositorios CRUD** - Interfaces que extienden JpaRepository\n`;
    readme += `✅ **Servicios y Controladores REST** - Endpoints listos para usar\n`;
    readme += `✅ **Configuración de BD en application.properties**\n`;
    readme += `✅ **Colección Postman incluida**\n\n`;

    readme += `¡Listo para compilar y ejecutar en Spring Boot! 🎉\n`;

    return readme;
}


/**
 * Mapear tipos de datos SQL a tipos Java/Spring Boot
 * Maneja todos los tipos de datos SQL comunes automáticamente
 * @param {string} tipoDato
 * @returns {string}
 */
function mapearTipoSpringBoot(tipoDato) {
    if (!tipoDato) return 'String';

    // Convertir a string y limpiar
    let tipo = tipoDato.toString().toLowerCase().trim();

    // Lista de palabras reservadas que deben ser ignoradas
    const palabrasReservadas = [
        'primary', 'foreign', 'on', 'key', 'references',
        'constraint', 'cascade', 'not', 'null', 'unique',
        'default', 'auto_increment', 'check', 'index',
        'using', 'fulltext', 'spatial', 'delete', 'update',
    ];

    // Ignorar palabras reservadas
    if (palabrasReservadas.includes(tipo)) {
        return null; // Retornar null para ignorar completamente
    }

    // TIPOS ENTEROS
    if (tipo.match(/\b(int|integer|tinyint|smallint|mediumint|bigint)\b/)) {
        return 'Integer';
    }

    // TIPOS DECIMALES Y FLOTANTES
    if (tipo.match(/\b(float|double|real)\b/)) {
        return 'Float';
    }
    if (tipo.match(/\b(decimal|numeric|money)\b/)) {
        return 'BigDecimal';
    }

    // TIPOS DE TEXTO Y CARACTERES
    if (tipo.match(/\b(varchar|char|nvarchar|nchar|character)\b/)) {
        return 'String';
    }
    if (tipo.match(/\b(text|longtext|mediumtext|tinytext|clob|memo)\b/)) {
        return 'String';
    }
    if (tipo.match(/\bstring\b/)) {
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

    // TIPOS UUID/GUID
    if (tipo.match(/\b(uuid|guid|uniqueidentifier)\b/)) {
        return 'String';
    }

    // TIPOS JSON
    if (tipo.match(/\bjson\b/)) {
        return 'String';
    }

    // Si no se reconoce el tipo, usar String por defecto
    return 'String';
}

/**
 * Generar README con instrucciones
 * @param {Object} proyecto
 * @param {Object} opciones
 * @returns {string}
 */
function generarReadmeSpringBoot(proyecto, opciones) {
    const packageName = opciones.packageName || `com.example.${proyecto.nombre.toLowerCase()}`;

    let readme = `# ${proyecto.nombre} - Proyecto Spring Boot\n\n`;
    readme += `Proyecto generado automáticamente desde el Diagramador SQL.\n\n`;

    readme += `## 📦 Contenido\n\n`;
    readme += `- \`src/main/java/${packageName.replace(/\./g, '/')}/entity/\`: Entidades JPA\n`;
    readme += `- \`src/main/java/${packageName.replace(/\./g, '/')}/repository/\`: Repositorios JPA\n`;
    readme += `- \`src/main/java/${packageName.replace(/\./g, '/')}/controller/\`: Controladores REST\n`;
    readme += `- \`src/main/java/${packageName.replace(/\./g, '/')}/service/\`: Servicios de negocio\n`;
    readme += `- \`src/main/resources/application.properties\`: Configuración de la base de datos y del proyecto\n`;
    readme += `- \`pom.xml\`: Dependencias de Maven\n`;
    readme += `- Total de tablas generadas: ${proyecto.tablas ? proyecto.tablas.length : 0}\n\n`;

    readme += `## ⚙️ Configuración\n\n`;
    readme += `1. Asegúrate de tener creado un proyecto Spring Boot en [Spring Initializr](https://start.spring.io/).\n`;
    readme += `2. Selecciona las dependencias necesarias:\n`;
    readme += `   - Spring Web\n`;
    readme += `   - Spring Data JPA\n`;
    readme += `   - Validation\n`;
    readme += `   - MySQL Driver (o tu base de datos preferida)\n\n`;
    readme += `3. Copia los archivos generados a tu proyecto:\n`;
    readme += `   - Entidades → \`src/main/java/${packageName.replace(/\./g, '/')}/entity/\`\n`;
    readme += `   - Repositorios → \`src/main/java/${packageName.replace(/\./g, '/')}/repository/\`\n`;
    readme += `   - Controladores → \`src/main/java/${packageName.replace(/\./g, '/')}/controller/\`\n`;
    readme += `   - Servicios → \`src/main/java/${packageName.replace(/\./g, '/')}/service/\`\n`;
    readme += `   - Configuración → \`src/main/resources/application.properties\`\n\n`;

    readme += `## 🗄️ Base de Datos\n\n`;
    readme += `Edita el archivo \`application.properties\` con las credenciales de tu base de datos MySQL.\n\n`;
    readme += "```properties\n";
    readme += `spring.datasource.username=tu_usuario\n`;
    readme += `spring.datasource.password=tu_contraseña\n`;
    readme += "```\n\n";

    readme += `## ▶️ Ejecución\n\n`;
    readme += "```bash\n";
    readme += "mvn spring-boot:run\n";
    readme += "```\n\n";

    readme += `## 📬 Postman Collection\n\n`;
    readme += `En la raíz del proyecto encontrarás el archivo \`${proyecto.nombre}.postman_collection.json\`, que puedes importar en Postman para probar los endpoints.\n\n`;

    readme += `¡Listo para usar y extender! 🚀\n`;

    return readme;
}


/**
 * Capitalizar primera letra
 * @param {string} str
 * @returns {string}
 */

function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

function camelize(str) {
    return str
        .toLowerCase()
        .replace(/_([a-z])/g, (m, l) => l.toUpperCase());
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

/**
 * Descargar archivo
 * @param {Blob} content
 * @param {string} filename
 */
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

/**
 * Mostrar indicador de carga
 * @param {string} mensaje
 * @returns {HTMLElement}
 */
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
 * Mostrar notificación de error con estilo Spring Boot
 * @param {string} mensaje
 */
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
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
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

function exportarSpringBoot(proyectoId) {
    mostrarNotificacionSpringBoot('Iniciando exportación a Spring Boot...', 'info');

    const loadingElement = mostrarLoading('Generando proyecto Spring Boot...');

    obtenerDatosProyecto(proyectoId)
        .then(proyecto => {
            if (!proyecto || !proyecto.tablas || proyecto.tablas.length === 0) {
                throw new Error('El proyecto no tiene tablas para exportar');
            }

            return crearZipConDatos(proyecto);
        })
        .then(zip => {
            const filename = `spring_boot_api_${Date.now()}.zip`;
            zip.generateAsync({ type: "blob" })
                .then(content => {
                    descargarArchivo(content, filename);
                    mostrarNotificacionSpringBoot('¡Proyecto Spring Boot generado exitosamente! 🚀', 'success');
                })
                .catch(error => {
                    console.error('Error generando ZIP:', error);
                    mostrarNotificacionSpringBoot('Error al generar el archivo ZIP', 'error');
                });
        })
        .catch(error => {
            console.error('Error en exportación:', error);
            mostrarNotificacionSpringBoot(error.message || 'Error al exportar proyecto', 'error');
        })
        .finally(() => {
            ocultarLoading(loadingElement);
        });
}

window.exportarSpringBoot = exportarSpringBoot;
