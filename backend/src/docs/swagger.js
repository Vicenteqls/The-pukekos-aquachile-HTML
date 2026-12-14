const swaggerDocument = {
    openapi: '3.0.0',
    info: {
        title: 'AquaChile - API Monolítica de Gestión y Selección Psicolaboral',
        version: '1.0.0',
        description:
            'Documentación interactiva de la API REST para el Portal de Empleos y la Plataforma Interna de Selección Psicolaboral de AquaChile. ' +
            'Incluye autenticación JWT, administración de ofertas, postulaciones con almacenamiento de CVs, evaluación psicológica e integración de IA orientativa.',
        contact: {
            name: 'Equipo de Desarrollo VCM AquaChile',
            email: 'contacto@aquachile.cl'
        }
    },
    servers: [
        {
            url: 'http://localhost:3001',
            description: 'Servidor Local de Desarrollo'
        }
    ],
    components: {
        securitySchemes: {
            BearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
                description: 'Ingrese el token JWT obtenido en /api/auth/login'
            }
        },
        schemas: {
            ErrorRespuesta: {
                type: 'object',
                properties: {
                    error: { type: 'string', example: 'Descripción detallada del error' },
                    codigo: { type: 'string', example: 'CODIGO_ERROR' }
                }
            },
            Usuario: {
                type: 'object',
                properties: {
                    id: { type: 'integer', example: 1 },
                    nombre: { type: 'string', example: 'Valeria Castro' },
                    correo: { type: 'string', example: 'valeria.castro@aquachile.cl' },
                    rol: {
                        type: 'string',
                        enum: ['Analista de Reclutamiento', 'Profesional Evaluador', 'Administrador Académico', 'Jefatura / Contraparte'],
                        example: 'Analista de Reclutamiento'
                    }
                }
            },
            Oferta: {
                type: 'object',
                properties: {
                    id: { type: 'integer', example: 1 },
                    cargo: { type: 'string', example: 'Técnico de Mantenimiento Piscicultura' },
                    categoriaFamilia: { type: 'string', example: 'Técnica / Operaciones' },
                    ubicacion: { type: 'string', example: 'Piscicultura Río Pescado, Puerto Varas' },
                    modalidad: { type: 'string', enum: ['Presencial', 'Híbrida', 'Remota'], example: 'Presencial' },
                    fechaPublicacion: { type: 'string', format: 'date', example: '2026-11-10' },
                    cupos: { type: 'integer', example: 2 },
                    descripcion: { type: 'string' },
                    funcionesPrincipales: { type: 'string' },
                    requisitos: { type: 'string' },
                    beneficios: { type: 'string' },
                    rangoSalarial: { type: 'string', example: '$950.000 - $1.200.000 líquidos' },
                    estado: { type: 'string', enum: ['Publicada', 'Borrador', 'Despublicada', 'Cerrada'], example: 'Publicada' },
                    motivoCierre: { type: 'string', example: 'Vacante cerrada por cupos cubiertos' }
                }
            },
            Postulacion: {
                type: 'object',
                properties: {
                    id: { type: 'integer', example: 1 },
                    ofertaId: { type: 'integer', example: 1 },
                    candidatoId: { type: 'integer', example: 1 },
                    fechaPostulacion: { type: 'string', format: 'date', example: '2026-11-12' },
                    estado: { type: 'string', example: 'Recibida' },
                    cvPath: { type: 'string', example: 'uploads/postulantes/1_rodrigo_fuentes/CV_Rodrigo_Fuentes.txt' },
                    cvOriginalName: { type: 'string', example: 'CV_Rodrigo_Fuentes.pdf' },
                    cvFolder: { type: 'string', example: 'uploads/postulantes/1_rodrigo_fuentes' },
                    adecuacionPuntaje: { type: 'integer', example: 88 },
                    notasIa: { type: 'string' }
                }
            },
            SolicitudEvaluacion: {
                type: 'object',
                properties: {
                    id: { type: 'integer', example: 1 },
                    candidatoId: { type: 'integer', example: 1 },
                    postulacionId: { type: 'integer', example: 1 },
                    cargo: { type: 'string', example: 'Técnico de Mantenimiento Piscicultura' },
                    familiaCargo: { type: 'string', example: 'Técnica / Operaciones' },
                    fechaSolicitud: { type: 'string', format: 'date', example: '2026-11-12' },
                    estado: { type: 'string', enum: ['Pendiente', 'En proceso', 'Finalizada'], example: 'Pendiente' },
                    responsable: { type: 'string', example: 'Carla Morales' },
                    fechaEvaluacion: { type: 'string', example: '2026-11-14' },
                    resultadoEvaluacion: { type: 'string', example: 'Recomendable' },
                    observaciones: { type: 'string', example: 'Excelente manejo de protocolos LOTO' }
                }
            }
        }
    },
    paths: {
        '/api/health': {
            get: {
                summary: 'Estado de salud del servidor',
                tags: ['General'],
                responses: {
                    200: {
                        description: 'Servicio en línea',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        status: { type: 'string', example: 'ok' },
                                        database: { type: 'string', example: 'SQLite' }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },
        '/api/auth/login': {
            post: {
                summary: 'Iniciar sesión y obtener token JWT',
                tags: ['Autenticación'],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['correo', 'clave'],
                                properties: {
                                    correo: { type: 'string', example: 'valeria.castro@aquachile.cl' },
                                    clave: { type: 'string', example: 'analista123' },
                                    rol: { type: 'string', example: 'Analista de Reclutamiento' }
                                }
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: 'Autenticación exitosa',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        mensaje: { type: 'string' },
                                        token: { type: 'string' },
                                        usuario: { $ref: '#/components/schemas/Usuario' }
                                    }
                                }
                            }
                        }
                    },
                    401: {
                        description: 'Credenciales inválidas',
                        content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorRespuesta' } } }
                    }
                }
            }
        },
        '/api/auth/entra-simulado': {
            post: {
                summary: 'Simulación funcional de acceso corporativo Microsoft Entra ID (@aquachile.cl)',
                tags: ['Autenticación'],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['correo'],
                                properties: {
                                    correo: { type: 'string', example: 'analista@aquachile.cl' },
                                    rol: { type: 'string', example: 'Analista de Reclutamiento' }
                                }
                            }
                        }
                    }
                },
                responses: {
                    200: { description: 'JWT emitido tras validar dominio corporativo @aquachile.cl' },
                    403: { description: 'Dominio no corporativo' }
                }
            }
        },
        '/api/auth/me': {
            get: {
                summary: 'Obtener información del usuario autenticado actual',
                tags: ['Autenticación'],
                security: [{ BearerAuth: [] }],
                responses: {
                    200: {
                        description: 'Datos del usuario',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        usuario: { $ref: '#/components/schemas/Usuario' }
                                    }
                                }
                            }
                        }
                    },
                    401: { description: 'Token faltante o expirado' }
                }
            }
        },
        '/api/auth/usuarios': {
            get: {
                summary: 'Listar usuarios internos (Analistas y Administradores)',
                tags: ['Autenticación'],
                security: [{ BearerAuth: [] }],
                responses: {
                    200: { description: 'Lista de usuarios internos sin contraseñas' },
                    403: { description: 'Rol insuficiente' }
                }
            }
        },
        '/api/ofertas': {
            get: {
                summary: 'Listar ofertas de trabajo (públicas o todas según sesión)',
                tags: ['Ofertas Laborales'],
                parameters: [
                    { name: 'busqueda', in: 'query', schema: { type: 'string' }, description: 'Término de búsqueda' },
                    { name: 'categoria', in: 'query', schema: { type: 'string' }, description: 'Familia o categoría' },
                    { name: 'modalidad', in: 'query', schema: { type: 'string' }, description: 'Modalidad de trabajo' },
                    { name: 'estado', in: 'query', schema: { type: 'string' }, description: 'Filtrar por estado' }
                ],
                responses: {
                    200: {
                        description: 'Listado de ofertas laborales',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'array',
                                    items: { $ref: '#/components/schemas/Oferta' }
                                }
                            }
                        }
                    }
                }
            },
            post: {
                summary: 'Crear una nueva oferta laboral (Analistas y Administradores)',
                tags: ['Ofertas Laborales'],
                security: [{ BearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['cargo', 'categoriaFamilia', 'ubicacion', 'modalidad', 'descripcion', 'requisitos'],
                                properties: {
                                    cargo: { type: 'string' },
                                    categoriaFamilia: { type: 'string' },
                                    ubicacion: { type: 'string' },
                                    modalidad: { type: 'string' },
                                    cupos: { type: 'integer', default: 1 },
                                    descripcion: { type: 'string' },
                                    funcionesPrincipales: { type: 'string' },
                                    requisitos: { type: 'string' },
                                    beneficios: { type: 'string' },
                                    rangoSalarial: { type: 'string' },
                                    estado: { type: 'string', default: 'Publicada' }
                                }
                            }
                        }
                    }
                },
                responses: {
                    201: {
                        description: 'Oferta creada exitosamente',
                        content: { 'application/json': { schema: { $ref: '#/components/schemas/Oferta' } } }
                    },
                    403: { description: 'Permisos insuficientes' }
                }
            }
        },
        '/api/ofertas/{id}': {
            get: {
                summary: 'Obtener detalle de una oferta laboral por ID',
                tags: ['Ofertas Laborales'],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
                responses: {
                    200: { description: 'Detalle de la oferta', content: { 'application/json': { schema: { $ref: '#/components/schemas/Oferta' } } } },
                    404: { description: 'Oferta no encontrada' }
                }
            },
            put: {
                summary: 'Actualizar una oferta laboral existente',
                tags: ['Ofertas Laborales'],
                security: [{ BearerAuth: [] }],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
                requestBody: {
                    required: true,
                    content: { 'application/json': { schema: { $ref: '#/components/schemas/Oferta' } } }
                },
                responses: {
                    200: { description: 'Oferta actualizada', content: { 'application/json': { schema: { $ref: '#/components/schemas/Oferta' } } } }
                }
            },
            delete: {
                summary: 'Eliminar una oferta laboral',
                tags: ['Ofertas Laborales'],
                security: [{ BearerAuth: [] }],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
                responses: {
                    200: { description: 'Oferta eliminada' }
                }
            }
        },
        '/api/ofertas/{id}/estado': {
            patch: {
                summary: 'Cambiar el estado de una oferta (Publicada, Borrador, Despublicada, Cerrada)',
                tags: ['Ofertas Laborales'],
                security: [{ BearerAuth: [] }],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['estado'],
                                properties: {
                                    estado: { type: 'string', enum: ['Publicada', 'Borrador', 'Despublicada', 'Cerrada'] },
                                    motivoCierre: { type: 'string' }
                                }
                            }
                        }
                    }
                },
                responses: {
                    200: { description: 'Estado modificado exitosamente' }
                }
            }
        },
        '/api/postulaciones': {
            post: {
                summary: 'Registrar postulación con archivo CV adjunto (Público)',
                tags: ['Postulaciones'],
                description: 'Crea automáticamente la carpeta persistente del postulante bajo uploads/postulantes/{id}_{nombre}/ y vincula la solicitud.',
                requestBody: {
                    required: true,
                    content: {
                        'multipart/form-data': {
                            schema: {
                                type: 'object',
                                required: ['ofertaId', 'nombre', 'correo', 'telefono', 'cv'],
                                properties: {
                                    ofertaId: { type: 'integer' },
                                    nombre: { type: 'string' },
                                    correo: { type: 'string', format: 'email' },
                                    telefono: { type: 'string' },
                                    cv: { type: 'string', format: 'binary', description: 'Archivo PDF, DOCX, DOC o TXT (máx 5MB)' }
                                }
                            }
                        }
                    }
                },
                responses: {
                    201: { description: 'Postulación registrada exitosamente y correo de confirmación enviado con Resend' },
                    400: { description: 'Datos o archivo no válidos' }
                }
            },
            get: {
                summary: 'Listar postulaciones con filtros (Personal interno autorizado)',
                tags: ['Postulaciones'],
                security: [{ BearerAuth: [] }],
                parameters: [
                    { name: 'ofertaId', in: 'query', schema: { type: 'integer' } },
                    { name: 'estado', in: 'query', schema: { type: 'string' } },
                    { name: 'busqueda', in: 'query', schema: { type: 'string' } }
                ],
                responses: {
                    200: {
                        description: 'Listado de postulaciones',
                        content: {
                            'application/json': {
                                schema: { type: 'array', items: { $ref: '#/components/schemas/Postulacion' } }
                            }
                        }
                    }
                }
            }
        },
        '/api/postulaciones/notificar-entrevista': {
            post: {
                summary: 'Enviar citación/notificación de entrevista por correo vía Resend',
                tags: ['Postulaciones'],
                security: [{ BearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['nombre', 'correo', 'cargo', 'fechaHora'],
                                properties: {
                                    nombre: { type: 'string', example: 'Rodrigo Fuentes' },
                                    correo: { type: 'string', example: 'rodrigo.fuentes@ejemplo.cl' },
                                    cargo: { type: 'string', example: 'Técnico de Mantenimiento Piscicultura' },
                                    fechaHora: { type: 'string', example: '2026-11-28 10:00' },
                                    enlaceMeet: { type: 'string', example: 'https://meet.google.com/abc-defg-hij' },
                                    plataforma: { type: 'string', example: 'Google Meet' },
                                    evaluador: { type: 'string', example: 'Ps. Valentina Soto' }
                                }
                            }
                        }
                    }
                },
                responses: {
                    200: { description: 'Notificación enviada exitosamente por email' },
                    400: { description: 'Faltan parámetros requeridos' },
                    401: { description: 'No autenticado' }
                }
            }
        },
        '/api/postulaciones/{id}': {
            get: {
                summary: 'Ver detalle de una postulación por ID',
                tags: ['Postulaciones'],
                security: [{ BearerAuth: [] }],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
                responses: {
                    200: { description: 'Detalle de la postulación' }
                }
            },
            delete: {
                summary: 'Eliminar una postulación y su carpeta privada (Administrador)',
                tags: ['Postulaciones'],
                security: [{ BearerAuth: [] }],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
                responses: {
                    200: { description: 'Postulación eliminada' }
                }
            }
        },
        '/api/postulaciones/{id}/archivos': {
            get: {
                summary: 'Consultar carpeta privada del postulante (CV, informe psicolaboral, anotaciones/transcripción)',
                tags: ['Postulaciones'],
                security: [{ BearerAuth: [] }],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
                responses: { 200: { description: 'Listado de archivos de la carpeta privada' } }
            },
            post: {
                summary: 'Agregar informe psicolaboral, anotaciones o transcripción autorizada a la carpeta privada',
                tags: ['Postulaciones'],
                security: [{ BearerAuth: [] }],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
                responses: {
                    201: { description: 'Documento guardado en carpeta privada' },
                    400: { description: 'Falta autorización para transcripción o datos requeridos' }
                }
            }
        },
        '/api/postulaciones/notificaciones/historial': {
            get: {
                summary: 'Historial persistente de envíos y errores de Resend',
                tags: ['Postulaciones'],
                security: [{ BearerAuth: [] }],
                responses: { 200: { description: 'Registro de notificaciones enviadas/simuladas/errores' } }
            }
        },
        '/api/postulaciones/{id}/cv': {
            get: {
                summary: 'Descargar el archivo CV del postulante almacenado de forma persistente',
                tags: ['Postulaciones'],
                security: [{ BearerAuth: [] }],
                parameters: [
                    { name: 'id', in: 'path', required: true, schema: { type: 'integer' } },
                    { name: 'token', in: 'query', schema: { type: 'string' }, description: 'Token JWT opcional para descarga directa en navegador' }
                ],
                responses: {
                    200: { description: 'Archivo binario del currículum vitae (PDF/DOCX/TXT)' },
                    404: { description: 'Archivo no encontrado' }
                }
            }
        },
        '/api/postulaciones/{id}/estado': {
            patch: {
                summary: 'Actualizar el estado del flujo de postulación',
                tags: ['Postulaciones'],
                security: [{ BearerAuth: [] }],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['estado'],
                                properties: { estado: { type: 'string', enum: ['Recibida', 'En revisión', 'En evaluación', 'Finalizada', 'Descartada'] } }
                            }
                        }
                    }
                },
                responses: {
                    200: { description: 'Estado actualizado' }
                }
            }
        },
        '/api/ia/analizar': {
            post: {
                summary: 'Analizar CV en PDF y descripción de cargo directamente con Groq IA',
                tags: ['Inteligencia Artificial'],
                security: [{ BearerAuth: [] }],
                description: 'Extrae el texto del PDF con pdf-parse y consulta a Groq IA devolviendo puntaje, resumen y preguntas sugeridas en Markdown.',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    cargo: { type: 'string', example: 'Jefe de Centro de Cultivo. Requisitos: título en acuicultura, 3 años de experiencia.' },
                                    pdf: { type: 'string', description: 'Archivo PDF codificado en Base64' },
                                    cvTexto: { type: 'string', description: 'Texto plano alternativo del CV' }
                                }
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: 'Resultado del análisis en Markdown',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        resultado: { type: 'string' },
                                        puntajeAdecuacion: { type: 'integer' },
                                        fuenteIa: { type: 'string' },
                                        advertenciaEtica: { type: 'string' },
                                        requiereRevisionHumana: { type: 'boolean' }
                                    }
                                }
                            }
                        }
                    },
                    400: { description: 'Falta cargo o PDF' }
                }
            }
        },
        '/api/ia/analizar-cv': {
            post: {
                summary: 'Asistencia con IA: Calcular adecuación de CV y generar preguntas',
                tags: ['Inteligencia Artificial'],
                security: [{ BearerAuth: [] }],
                description: 'Modelo de asistencia para el analista. NO toma decisiones de contratación y exige revisión humana obligatoria.',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['postulacionId'],
                                properties: { postulacionId: { type: 'integer', example: 1 } }
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: 'Análisis orientativo de IA',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        postulacionId: { type: 'integer' },
                                        candidato: { type: 'string' },
                                        cargo: { type: 'string' },
                                        puntajeAdecuacion: { type: 'integer', example: 88 },
                                        criteriosUsados: { type: 'array', items: { type: 'string' } },
                                        preguntasSugeridas: { type: 'array', items: { type: 'string' } },
                                        advertenciaEtica: { type: 'string' },
                                        requiereRevisionHumana: { type: 'boolean', example: true }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },
        '/api/ia/preguntas-entrevista': {
            post: {
                summary: 'Generar preguntas para entrevistas por competencias con IA',
                tags: ['Inteligencia Artificial'],
                security: [{ BearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['cargo'],
                                properties: {
                                    cargo: { type: 'string', example: 'Médico Veterinario de Salud de Peces' },
                                    familiaCargo: { type: 'string', example: 'Técnica / Salud Animal' }
                                }
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: 'Preguntas generadas',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        cargo: { type: 'string' },
                                        preguntas: { type: 'array', items: { type: 'string' } },
                                        advertenciaEtica: { type: 'string' }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },
        '/api/candidatos': {
            get: {
                summary: 'Listar candidatos registrados',
                tags: ['Candidatos'],
                security: [{ BearerAuth: [] }],
                responses: { 200: { description: 'Listado de candidatos' } }
            },
            post: {
                summary: 'Crear candidato manualmente',
                tags: ['Candidatos'],
                security: [{ BearerAuth: [] }],
                responses: { 201: { description: 'Candidato creado' } }
            }
        },
        '/api/candidatos/{id}': {
            put: {
                summary: 'Actualizar candidato existente',
                tags: ['Candidatos'],
                security: [{ BearerAuth: [] }],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
                responses: { 200: { description: 'Candidato actualizado' } }
            }
        },
        '/api/solicitudes': {
            get: {
                summary: 'Listar solicitudes de evaluación psicolaboral',
                tags: ['Solicitudes de Evaluación'],
                security: [{ BearerAuth: [] }],
                responses: { 200: { description: 'Listado de solicitudes' } }
            },
            post: {
                summary: 'Crear una solicitud de evaluación',
                tags: ['Solicitudes de Evaluación'],
                security: [{ BearerAuth: [] }],
                responses: { 201: { description: 'Solicitud creada' } }
            }
        },
        '/api/solicitudes/{id}/evaluacion': {
            put: {
                summary: 'Actualizar informe o estado de evaluación psicolaboral (Bloqueado para Jefatura)',
                tags: ['Solicitudes de Evaluación'],
                security: [{ BearerAuth: [] }],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
                responses: { 200: { description: 'Evaluación actualizada' }, 403: { description: 'Solo lectura para Jefatura' } }
            }
        },
        '/api/solicitudes/{id}': {
            patch: {
                summary: 'Mover estado en Kanban o reasignar evaluador con registro en bitácora',
                tags: ['Solicitudes de Evaluación'],
                security: [{ BearerAuth: [] }],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
                responses: { 200: { description: 'Solicitud actualizada' } }
            }
        },
        '/api/solicitudes/{id}/bitacora': {
            get: {
                summary: 'Consultar bitácora de trazabilidad de la solicitud',
                tags: ['Solicitudes de Evaluación'],
                security: [{ BearerAuth: [] }],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
                responses: { 200: { description: 'Historial de eventos y notas' } }
            },
            post: {
                summary: 'Registrar nueva entrada en bitácora',
                tags: ['Solicitudes de Evaluación'],
                security: [{ BearerAuth: [] }],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
                responses: { 201: { description: 'Nota registrada' } }
            }
        },
        '/api/entrevistas': {
            get: {
                summary: 'Consultar reservas de entrevistas Google Calendar / Meet persistidas',
                tags: ['Entrevistas Calendar y Meet'],
                security: [{ BearerAuth: [] }],
                responses: { 200: { description: 'Listado de reservas' } }
            },
            post: {
                summary: 'Registrar reserva de entrevista con ID de evento, participantes y URL de Meet',
                tags: ['Entrevistas Calendar y Meet'],
                security: [{ BearerAuth: [] }],
                responses: { 201: { description: 'Reserva persistida' } }
            }
        },
        '/api/entrevistas/{id}/reprogramar': {
            patch: {
                summary: 'Reprogramar entrevista manteniendo consistencia con solicitud y notificación Resend',
                tags: ['Entrevistas Calendar y Meet'],
                security: [{ BearerAuth: [] }],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
                responses: { 200: { description: 'Reserva reprogramada' } }
            }
        },
        '/api/entrevistas/{id}/estado': {
            patch: {
                summary: 'Cambiar estado de reserva de entrevista (Agendada, Reprogramada, Completada, Cancelada)',
                tags: ['Entrevistas Calendar y Meet'],
                security: [{ BearerAuth: [] }],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
                responses: { 200: { description: 'Estado actualizado' } }
            }
        },
        '/api/dashboard': {
            get: {
                summary: 'Métricas e indicadores reales para el panel de jefatura y gestión',
                tags: ['Dashboard'],
                security: [{ BearerAuth: [] }],
                parameters: [{ name: 'responsable', in: 'query', schema: { type: 'string' }, description: 'Filtrar indicadores por evaluador' }],
                responses: { 200: { description: 'Contadores, carga por evaluador, casos atrasados y desglose por familia' } }
            }
        }
    }
};

module.exports = swaggerDocument;
