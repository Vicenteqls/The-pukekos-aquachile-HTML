const fs = require('fs');
const path = require('path');
const { get, run } = require('../data/db');
const {
    extraerTextoDeBuffer,
    analizarConGroq,
    parsearResultadoMarkdown,
    construirMarkdownLocal
} = require('../services/iaService');

const AVISO_ETICO_IA =
    'Herramienta de asistencia y apoyo orientativo para el analista de reclutamiento. ' +
    'Esta IA NO toma decisiones automatizadas de contratación o descarte. ' +
    'La evaluación y revisión humana es estrictamente obligatoria. ' +
    'No se utilizan datos personales sensibles (edad, género, estado civil, salud o religión) en el análisis.';

const METADATOS_IA_RESPONSABLE = {
    modeloGroq: process.env.GROQ_MODEL || 'qwen/qwen3.8-27b',
    modeloFallback: 'Motor heurístico local por palabras clave acuícolas (sin descarte automático)',
    criteriosAnalisis: [
        'Coincidencia de formación técnica/profesional y certificaciones (HACCP, SERNAPESCA, LOTO)',
        'Experiencia verificable en centros de cultivo, planta de procesos o logística',
        'Competencias técnicas y disponibilidad operacional declarada en el CV'
    ],
    sesgosYLimitaciones: [
        'Sesgo léxico: los CVs redactados con sinónimos no estándar pueden subestimarse en el motor local.',
        'Limitación de formato: PDFs escaneados como imagen o archivos .doc/.docx sin OCR pueden no extraer texto completo.',
        'Contexto humano: la IA no evalúa habilidades blandas, clima de equipo ni fit cultural; requiere entrevista psicolaboral humana.'
    ]
};

function calcularAdecuacion(cargo = '', requisitos = '', funciones = '', perfil = '') {
    const textoCargo = `${cargo} ${requisitos} ${funciones}`.toLowerCase();
    const textoPerfil = (perfil || '').toLowerCase();

    const palabrasClave = [
        'acuicultura', 'salmones', 'peces', 'veterinaria', 'biología', 'biologia',
        'calidad', 'producción', 'produccion', 'haccp', 'sernapesca', 'inocuidad',
        'mantenimiento', 'eléctrico', 'mecanico', 'mecánico', 'bombas', 'oxígeno',
        'seguridad', 'prevención', 'prevencion', 'liderazgo', 'equipo', 'terreno',
        'logística', 'logistica', 'planta', 'alimentación', 'alimentacion', 'sap'
    ];

    let coincidencias = 0;
    const criteriosDetectados = [];

    palabrasClave.forEach(palabra => {
        if (textoCargo.includes(palabra)) {
            if (textoPerfil.includes(palabra)) {
                coincidencias++;
                criteriosDetectados.push(`Coincidencia técnica clave: ${palabra.toUpperCase()}`);
            }
        }
    });

    let puntaje = 68 + (coincidencias * 5);
    if (puntaje > 96) puntaje = 96;
    if (puntaje < 50) puntaje = 55;

    return {
        puntaje,
        criteriosDetectados: criteriosDetectados.length > 0 ? criteriosDetectados : [
            'Alineación con perfil general de operaciones acuícolas',
            'Formación y competencias afines registradas en CV',
            'Disponibilidad para faena o centro de cultivo'
        ]
    };
}

function generarPreguntasSugeridas(cargo = '') {
    const cargoLower = cargo.toLowerCase();

    if (cargoLower.includes('mantenimiento') || cargoLower.includes('eléctrico') || cargoLower.includes('mecánico')) {
        return [
            '¿Qué protocolos de seguridad y bloqueo (LOTO) aplica ante fallas de emergencia en generadores o sistemas de oxigenación?',
            'Describa una situación donde debió diagnosticar una falla crítica bajo condiciones climáticas adversas en pontón o planta.',
            '¿Cómo organiza las rondas de mantenimiento preventivo para minimizar tiempos de detención en faena?',
            '¿Cuál es su experiencia trabajando en sistemas de bombeo submarino o monitoreo remoto?'
        ];
    }

    if (cargoLower.includes('salud') || cargoLower.includes('veterin') || cargoLower.includes('biólog') || cargoLower.includes('calidad')) {
        return [
            '¿Cómo aborda la detección temprana de signos clínicos o patologías frecuentes en centros de engorda de salmón?',
            'Describa su experiencia en auditorías normativas de Sernapesca y gestión de tratamientos sanitarios.',
            '¿Cómo gestiona la comunicación técnica de indicadores sanitarios con los jefes de centro y el equipo de operaciones?',
            'Cuéntenos sobre una ocasión en que debió implementar una medida correctiva ante una desviación en calidad de agua o biomasa.'
        ];
    }

    if (cargoLower.includes('jefe') || cargoLower.includes('asistente de centro') || cargoLower.includes('operaciones')) {
        return [
            '¿Cómo coordina al equipo durante contingencias operativas o cambios repentinos en las condiciones del mar?',
            '¿Cuál es su estrategia para asegurar el cumplimiento estricto de las normas de bienestar animal y medio ambiente?',
            'Describa su experiencia liderando cuadrillas de trabajo en régimen de turnos residenciales.',
            '¿Cómo maneja la priorización de recursos y abastecimiento cuando hay demoras logísticas hacia el centro?'
        ];
    }

    return [
        'Describa su motivación para incorporarse a las operaciones acuícolas de AquaChile.',
        '¿Cómo se adapta al trabajo colaborativo en turnos rotativos y entornos de alta exigencia operacional?',
        'Cuéntenos una experiencia donde identificó una oportunidad de mejora continua en sus labores cotidianas.',
        '¿Qué medidas adopta habitualmente para resguardar la seguridad ocupacional propia y de sus compañeros de turno?'
    ];
}

function interpretarPuntaje(puntaje) {
    if (puntaje >= 80) return 'Alta compatibilidad de antecedentes';
    if (puntaje >= 50) return 'Compatibilidad media';
    return 'Compatibilidad baja o información parcial';
}

function puedeUsarGroq() {
    return (
        Boolean((process.env.GROQ_API_KEY || '').trim()) &&
        (!process.env.VITEST || process.env.IA_FORCE_GROQ === 'true')
    );
}

function construirCargoPrompt(postulacion) {
    return [
        `Cargo: ${postulacion.ofertaCargo}`,
        postulacion.ofertaUbicacion ? `Ubicación: ${postulacion.ofertaUbicacion}` : '',
        postulacion.ofertaModalidad ? `Modalidad: ${postulacion.ofertaModalidad}` : '',
        postulacion.ofertaDescripcion ? `Descripción: ${postulacion.ofertaDescripcion}` : '',
        postulacion.ofertaRequisitos ? `Requisitos:\n${postulacion.ofertaRequisitos}` : '',
        postulacion.ofertaFunciones ? `Funciones principales:\n${postulacion.ofertaFunciones}` : ''
    ]
        .filter(Boolean)
        .join('\n');
}

async function analizarPostulacion(req, res, next) {
    try {
        const { postulacionId } = req.body;

        if (!postulacionId) {
            return res.status(400).json({
                error: 'Debe especificar el postulacionId para realizar el análisis.',
                codigo: 'PARAMETRO_FALTANTE'
            });
        }

        const postulacion = await get(
            `SELECT p.*, o.cargo as ofertaCargo, o.ubicacion as ofertaUbicacion, o.modalidad as ofertaModalidad,
              o.descripcion as ofertaDescripcion, o.requisitos as ofertaRequisitos, o.funcionesPrincipales as ofertaFunciones,
              c.nombre as candidatoNombre, c.cargoPostula, c.familiaCargo
       FROM postulaciones p
       JOIN ofertas o ON o.id = p.ofertaId
       JOIN candidatos c ON c.id = p.candidatoId
       WHERE p.id = ?`,
            [Number(postulacionId)]
        );

        if (!postulacion) {
            return res.status(404).json({
                error: `No se encontró la postulación con ID ${postulacionId}`,
                codigo: 'POSTULACION_NO_ENCONTRADA'
            });
        }

        let cvTexto = '';
        if (postulacion.cvPath) {
            const absoluteCvPath = path.isAbsolute(postulacion.cvPath)
                ? postulacion.cvPath
                : path.join(__dirname, '..', '..', postulacion.cvPath);

            if (fs.existsSync(absoluteCvPath)) {
                try {
                    const buffer = await fs.promises.readFile(absoluteCvPath);
                    cvTexto = await extraerTextoDeBuffer(buffer, postulacion.cvOriginalName || absoluteCvPath);
                } catch {
                    cvTexto = '';
                }
            }
        }

        const perfilRespaldo = `${postulacion.candidatoNombre} ${postulacion.cargoPostula} ${postulacion.familiaCargo} ${postulacion.cvOriginalName}`;
        const textoParaCalculoLocal = cvTexto ? `${cvTexto} ${perfilRespaldo}` : perfilRespaldo;

        const calculoLocal = calcularAdecuacion(
            postulacion.ofertaCargo,
            postulacion.ofertaRequisitos,
            postulacion.ofertaFunciones,
            textoParaCalculoLocal
        );
        const preguntasLocales = generarPreguntasSugeridas(postulacion.ofertaCargo);

        let puntajeFinal = calculoLocal.puntaje;
        let criteriosFinales = calculoLocal.criteriosDetectados;
        let preguntasFinales = preguntasLocales;
        let resultadoMarkdown = construirMarkdownLocal({
            cargo: postulacion.ofertaCargo,
            candidato: postulacion.candidatoNombre,
            puntaje: puntajeFinal,
            criterios: criteriosFinales,
            preguntas: preguntasFinales
        });
        let fuenteIa = 'local';
        let avisoIa = null;

        if (puedeUsarGroq()) {
            const cargoPrompt = construirCargoPrompt(postulacion);
            const cvPrompt = cvTexto || `Postulante: ${postulacion.candidatoNombre}\nCargo al que postula: ${postulacion.cargoPostula}\nArchivo: ${postulacion.cvOriginalName}`;

            try {
                const markdownGroq = await analizarConGroq({ cargo: cargoPrompt, cvTexto: cvPrompt });
                if (markdownGroq) {
                    const parsed = parsearResultadoMarkdown(markdownGroq);
                    resultadoMarkdown = markdownGroq;
                    if (parsed.puntaje !== null) puntajeFinal = parsed.puntaje;
                    if (parsed.criterios.length > 0) criteriosFinales = parsed.criterios;
                    if (parsed.preguntas.length > 0) preguntasFinales = parsed.preguntas;
                    fuenteIa = 'groq';
                }
            } catch (errGroq) {
                avisoIa = errGroq.message;
                console.warn('[IA Groq Fallback]', errGroq.message);
            }
        }

        const resumenIa =
            `Puntaje de adecuación calculado: ${puntajeFinal}%. ` +
            `Criterios analizados: ${criteriosFinales.slice(0, 2).join('; ')}. ` +
            `Preguntas clave sugeridas para la entrevista técnica/psicolaboral.`;

        await run(
            `UPDATE postulaciones SET adecuacionPuntaje = ?, notasIa = ? WHERE id = ?`,
            [puntajeFinal, resumenIa, postulacion.id]
        );

        return res.json({
            postulacionId: postulacion.id,
            candidato: postulacion.candidatoNombre,
            cargo: postulacion.ofertaCargo,
            puntajeAdecuacion: puntajeFinal,
            escala: '0 - 100%',
            interpretacion: interpretarPuntaje(puntajeFinal),
            criteriosUsados: criteriosFinales,
            preguntasSugeridas: preguntasFinales,
            resultadoMarkdown,
            fuenteIa,
            cvLeido: Boolean(cvTexto),
            avisoIa,
            advertenciaEtica: AVISO_ETICO_IA,
            requiereRevisionHumana: true,
            transparenciaIa: {
                modeloUtilizado: fuenteIa === 'groq' ? METADATOS_IA_RESPONSABLE.modeloGroq : METADATOS_IA_RESPONSABLE.modeloFallback,
                criterios: METADATOS_IA_RESPONSABLE.criteriosAnalisis,
                sesgosYLimitaciones: METADATOS_IA_RESPONSABLE.sesgosYLimitaciones
            }
        });
    } catch (error) {
        next(error);
    }
}

async function analizarDirecto(req, res, next) {
    try {
        const { cargo = '', pdf = '', cvTexto: cvTextoBody = '' } = req.body || {};

        if (!cargo.trim() || (!pdf && !cvTextoBody.trim())) {
            return res.status(400).json({
                error: 'Debe ingresar la descripción del cargo y adjuntar el CV en PDF.',
                codigo: 'PARAMETRO_FALTANTE'
            });
        }

        let cvTexto = cvTextoBody.trim();
        if (pdf && !cvTexto) {
            const base64Limpio = String(pdf).replace(/^data:application\/pdf;base64,/i, '');
            const archivo = Buffer.from(base64Limpio, 'base64');
            cvTexto = await extraerTextoDeBuffer(archivo, 'cv.pdf');

            if (!cvTexto) {
                return res.json({
                    resultado: 'No se encontró texto en el PDF (¿es un escaneo/imagen?).',
                    esErrorPdf: true,
                    fuenteIa: 'pdf-parse',
                    advertenciaEtica: AVISO_ETICO_IA,
                    requiereRevisionHumana: true
                });
            }
        }

        if (puedeUsarGroq()) {
            try {
                const resultado = await analizarConGroq({ cargo: cargo.trim(), cvTexto });
                const parsed = parsearResultadoMarkdown(resultado);
                return res.json({
                    resultado,
                    puntajeAdecuacion: parsed.puntaje,
                    fuenteIa: 'groq',
                    advertenciaEtica: AVISO_ETICO_IA,
                    requiereRevisionHumana: true,
                    transparenciaIa: {
                        modeloUtilizado: METADATOS_IA_RESPONSABLE.modeloGroq,
                        criterios: METADATOS_IA_RESPONSABLE.criteriosAnalisis,
                        sesgosYLimitaciones: METADATOS_IA_RESPONSABLE.sesgosYLimitaciones
                    }
                });
            } catch (errGroq) {
                console.warn('[IA Directo Groq Error]', errGroq.message);
                return res.json({
                    resultado: errGroq.message,
                    errorIa: true,
                    codigo: errGroq.codigo,
                    fuenteIa: 'groq-error',
                    advertenciaEtica: AVISO_ETICO_IA,
                    requiereRevisionHumana: true
                });
            }
        }

        const calculo = calcularAdecuacion(cargo, cargo, '', cvTexto);
        const preguntas = generarPreguntasSugeridas(cargo);
        const resultadoLocal = construirMarkdownLocal({
            cargo: cargo.split('\n')[0].replace(/^Cargo:\s*/i, '').trim() || 'Cargo evaluado',
            candidato: 'Candidato (CV adjunto)',
            puntaje: calculo.puntaje,
            criterios: calculo.criteriosDetectados,
            preguntas
        });

        return res.json({
            resultado: resultadoLocal,
            puntajeAdecuacion: calculo.puntaje,
            fuenteIa: 'local',
            advertenciaEtica: AVISO_ETICO_IA,
            requiereRevisionHumana: true,
            transparenciaIa: {
                modeloUtilizado: METADATOS_IA_RESPONSABLE.modeloFallback,
                criterios: METADATOS_IA_RESPONSABLE.criteriosAnalisis,
                sesgosYLimitaciones: METADATOS_IA_RESPONSABLE.sesgosYLimitaciones
            }
        });
    } catch (error) {
        next(error);
    }
}

async function preguntasEntrevista(req, res, next) {
    try {
        const { cargo = '', familiaCargo = '' } = req.body;

        if (!cargo) {
            return res.status(400).json({
                error: 'Debe ingresar el cargo para generar las preguntas sugeridas.',
                codigo: 'CARGO_REQUERIDO'
            });
        }

        const preguntas = generarPreguntasSugeridas(cargo, familiaCargo);

        return res.json({
            cargo,
            familiaCargo,
            preguntas,
            advertenciaEtica: AVISO_ETICO_IA,
            requiereRevisionHumana: true
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    analizarPostulacion,
    analizarDirecto,
    preguntasEntrevista,
    AVISO_ETICO_IA
};
