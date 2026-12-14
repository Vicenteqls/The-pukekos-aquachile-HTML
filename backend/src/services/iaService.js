const { PDFParse } = require('pdf-parse');

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = process.env.GROQ_MODEL || 'qwen/qwen3.8-27b';
const GROQ_TIMEOUT_MS = Number(process.env.GROQ_TIMEOUT_MS || 25000);
const MAX_CV_CHARS = 12000;

const INSTRUCCIONES_GROQ = `Eres un asistente para entrevistadores de AquaChile.
Recibirás un CARGO y el CV de un candidato. Responde en español, en Markdown,
siguiendo EXACTAMENTE esta plantilla (sin texto antes ni después):

## Puntaje
**NN/100**

Una frase que resuma el ajuste del candidato al cargo.

- \`cumple\` **Título en acuicultura:** explicación breve (ejemplo de un requisito que cumple)
- \`parcial\` **Liderazgo de equipos:** explicación breve (ejemplo de uno que cumple en parte)
- \`no\` **Licencia clase B:** explicación breve (ejemplo de uno que no cumple o sin información)
(Usa una línea por cada requisito real del CARGO, con su nombre en negrita.
Empieza cada línea con \`cumple\`, \`parcial\` o \`no\` entre comillas invertidas. No uses emojis.)

## Resumen
### Formación
- título, institución y año
### Experiencia
- **cargo** — empresa (años): lo más importante que hizo
### Habilidades
- habilidad
### Datos pendientes
- información importante para el cargo que no aparece en el CV

## Preguntas
1. **Pregunta para la entrevista**
   _Objetivo: qué busca verificar_

(Escribe 5 preguntas basadas en el cargo y en lo que falta en el CV.)

Reglas: sé breve (máximo 1 línea por punto). No inventes datos. No consideres edad, género, estado civil, nacionalidad,
salud, religión ni otros datos personales sensibles.`;

async function extraerTextoDeBuffer(buffer, nombreArchivo = '') {
    if (!buffer || buffer.length === 0) return '';

    const esCabeceraPdf = buffer.subarray(0, 5).toString('utf8') === '%PDF-';
    if (esCabeceraPdf) {
        const lector = new PDFParse({ data: buffer });
        try {
            const parsed = await lector.getText();
            return (parsed?.text || '').trim();
        } finally {
            await lector.destroy().catch(() => {});
        }
    }

    const ext = (nombreArchivo.split('.').pop() || '').toLowerCase();
    if (ext === 'txt' || ext === 'pdf') {
        const texto = buffer.toString('utf8').trim();
        if (texto && !texto.includes('\u0000')) {
            return texto;
        }
    }

    return '';
}

async function analizarConGroq({ cargo, cvTexto }) {
    const apiKey = (process.env.GROQ_API_KEY || '').trim();
    if (!apiKey) {
        const err = new Error('GROQ_API_KEY no configurada en el servidor.');
        err.codigo = 'GROQ_KEY_MISSING';
        throw err;
    }

    const cvRecortado = String(cvTexto || '').slice(0, MAX_CV_CHARS);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), GROQ_TIMEOUT_MS);

    let respuesta;
    try {
        respuesta = await fetch(GROQ_API_URL, {
            method: 'POST',
            signal: controller.signal,
            headers: {
                Authorization: `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: GROQ_MODEL,
                reasoning_format: 'hidden',
                temperature: 0.2,
                max_completion_tokens: 950,
                messages: [
                    { role: 'system', content: INSTRUCCIONES_GROQ },
                    { role: 'user', content: `CARGO:\n${cargo}\n\nCV:\n${cvRecortado}` }
                ]
            })
        });
    } catch (err) {
        if (err.name === 'AbortError') {
            const timeoutErr = new Error('Tiempo de espera agotado al consultar la IA. Intenta nuevamente.');
            timeoutErr.codigo = 'GROQ_TIMEOUT';
            timeoutErr.status = 504;
            throw timeoutErr;
        }
        throw err;
    } finally {
        clearTimeout(timer);
    }

    const datos = await respuesta.json();

    if (!respuesta.ok) {
        if (respuesta.status === 429 && datos.error?.message?.includes('Request too large')) {
            const err = new Error(
                'La consulta es demasiado grande para el plan gratuito de la IA. Prueba con un texto de cargo más corto.'
            );
            err.codigo = 'GROQ_REQUEST_TOO_LARGE';
            err.status = 429;
            throw err;
        }
        if (respuesta.status === 429) {
            const err = new Error(
                'Se alcanzó el límite gratuito de la IA. Espera un minuto y vuelve a intentar.'
            );
            err.codigo = 'GROQ_RATE_LIMIT';
            err.status = 429;
            throw err;
        }
        const err = new Error('Error de Groq: revisa la clave o el modelo.');
        err.codigo = 'GROQ_API_ERROR';
        err.status = 502;
        throw err;
    }

    return datos.choices?.[0]?.message?.content || '';
}

function parsearResultadoMarkdown(markdown = '') {
    const matchPuntaje = markdown.match(/(\d+)\s*\/\s*100/);
    const puntajeRaw = matchPuntaje ? Number(matchPuntaje[1]) : null;
    const puntaje = puntajeRaw !== null && !Number.isNaN(puntajeRaw)
        ? Math.min(100, Math.max(0, puntajeRaw))
        : null;

    const criterios = [];
    const regexCriterio = /^-\s*`(cumple|parcial|no)`\s*(.+)$/gim;
    let matchCrit;
    while ((matchCrit = regexCriterio.exec(markdown)) !== null) {
        const estado = matchCrit[1].toLowerCase();
        const detalle = matchCrit[2].replace(/\*\*/g, '').trim();
        criterios.push(`[${estado.toUpperCase()}] ${detalle}`);
    }

    const preguntas = [];
    const seccionPreguntas = markdown.split(/^##\s*Preguntas/im)[1];
    if (seccionPreguntas) {
        const regexPreg = /^\d+\.\s*\*\*(.+?)\*\*(?:\s*\n\s*_(.+?)_)?/gm;
        let matchPreg;
        while ((matchPreg = regexPreg.exec(seccionPreguntas)) !== null) {
            const pregunta = matchPreg[1].trim();
            const objetivo = matchPreg[2] ? ` (${matchPreg[2].trim()})` : '';
            preguntas.push(`${pregunta}${objetivo}`);
        }
        if (preguntas.length === 0) {
            const lineas = seccionPreguntas
                .split('\n')
                .map((l) => l.trim())
                .filter((l) => /^\d+\.\s+/.test(l));
            for (const l of lineas) {
                preguntas.push(l.replace(/^\d+\.\s+/, '').replace(/\*\*/g, '').trim());
            }
        }
    }

    return { puntaje, criterios, preguntas };
}

function construirMarkdownLocal({ cargo, candidato, puntaje, criterios, preguntas }) {
    const lineasCriterios = (criterios || []).map((c) => `- \`cumple\` **Criterio evaluado:** ${c}`);
    const lineasPreguntas = (preguntas || []).map(
        (p, idx) => `${idx + 1}. **${p}**\n   _Objetivo: Verificar experiencia y competencias clave para ${cargo}._`
    );

    return [
        '## Puntaje',
        `**${puntaje}/100**`,
        '',
        `Análisis orientativo generado localmente para ${candidato || 'el candidato'} respecto al cargo de ${cargo}.`,
        '',
        ...lineasCriterios,
        '',
        '## Resumen',
        '### Formación',
        '- Revisar títulos y certificaciones en el CV adjunto.',
        '### Experiencia',
        `- Antecedentes asociados al perfil de ${cargo}.`,
        '### Habilidades',
        '- Competencias técnicas y operacionales detectadas en la postulación.',
        '### Datos pendientes',
        '- Confirmar disponibilidad, turnos y referencias durante la entrevista.',
        '',
        '## Preguntas',
        ...lineasPreguntas
    ].join('\n');
}

module.exports = {
    INSTRUCCIONES_GROQ,
    extraerTextoDeBuffer,
    analizarConGroq,
    parsearResultadoMarkdown,
    construirMarkdownLocal
};
