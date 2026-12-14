const fs = require('fs');
const path = require('path');
const request = require('supertest');
const app = require('../src/app');
const {
    extraerTextoDeBuffer,
    analizarConGroq,
    parsearResultadoMarkdown,
    construirMarkdownLocal
} = require('../src/services/iaService');

describe('Módulo de Asistencia con Inteligencia Artificial (IA)', () => {
    let tokenAnalista = '';

    beforeAll(async () => {
        const login = await request(app).post('/api/auth/login').send({
            correo: 'analista@aquachile.cl',
            clave: 'analista123'
        });
        tokenAnalista = login.body.token;
    });

    it('POST /api/ia/analizar-cv debe fallar si falta postulacionId', async () => {
        const res = await request(app)
            .post('/api/ia/analizar-cv')
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({});

        expect(res.status).toBe(400);
        expect(res.body.codigo).toBe('PARAMETRO_FALTANTE');
    });

    it('POST /api/ia/analizar-cv debe retornar 404 si la postulación no existe', async () => {
        const res = await request(app)
            .post('/api/ia/analizar-cv')
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({ postulacionId: 99999 });

        expect(res.status).toBe(404);
        expect(res.body.codigo).toBe('POSTULACION_NO_ENCONTRADA');
    });

    it('POST /api/ia/analizar-cv analiza con éxito, calcula puntaje y entrega advertencia ética obligatoria', async () => {
        const res = await request(app)
            .post('/api/ia/analizar-cv')
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({ postulacionId: 1 });

        expect(res.status).toBe(200);
        expect(res.body.puntajeAdecuacion).toBeGreaterThanOrEqual(50);
        expect(res.body.puntajeAdecuacion).toBeLessThanOrEqual(100);
        expect(Array.isArray(res.body.criteriosUsados)).toBe(true);
        expect(Array.isArray(res.body.preguntasSugeridas)).toBe(true);
        expect(res.body.requiereRevisionHumana).toBe(true);
        expect(res.body.advertenciaEtica).toContain('NO toma decisiones automatizadas');
        expect(res.body.advertenciaEtica).toContain('revisión humana es estrictamente obligatoria');
    });

    it('POST /api/ia/preguntas-entrevista genera preguntas por competencias según el cargo', async () => {
        const res = await request(app)
            .post('/api/ia/preguntas-entrevista')
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({
                cargo: 'Médico Veterinario de Salud de Peces',
                familiaCargo: 'Técnica / Salud Animal'
            });

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body.preguntas)).toBe(true);
        expect(res.body.preguntas.length).toBeGreaterThanOrEqual(4);
        expect(res.body.requiereRevisionHumana).toBe(true);
    });

    it('POST /api/ia/preguntas-entrevista falla si no se especifica el cargo', async () => {
        const res = await request(app)
            .post('/api/ia/preguntas-entrevista')
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({});

        expect(res.status).toBe(400);
        expect(res.body.codigo).toBe('CARGO_REQUERIDO');
    });

    it('POST /api/ia/analizar falla si falta cargo o PDF (400)', async () => {
        const res = await request(app)
            .post('/api/ia/analizar')
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({ cargo: 'Jefe de Centro' });

        expect(res.status).toBe(400);
        expect(res.body.codigo).toBe('PARAMETRO_FALTANTE');
    });

    it('POST /api/ia/analizar extrae texto de PDF real (cv-ejemplo.pdf) y retorna análisis en Markdown', async () => {
        const pdfPath = path.join(__dirname, '..', '..', 'public', 'cv-ejemplo.pdf');
        const pdfBase64 = fs.readFileSync(pdfPath).toString('base64');

        const res = await request(app)
            .post('/api/ia/analizar')
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({
                cargo: 'Jefe de Centro de Cultivo. Requisitos: título en acuicultura, 3 años de experiencia.',
                pdf: pdfBase64
            });

        expect(res.status).toBe(200);
        expect(res.body.resultado).toContain('## Puntaje');
        expect(res.body.resultado).toContain('## Resumen');
        expect(res.body.resultado).toContain('## Preguntas');
        expect(res.body.requiereRevisionHumana).toBe(true);
    });

    it('iaService parsea Markdown de Groq y extrae texto de PDF correctamente', async () => {
        const pdfPath = path.join(__dirname, '..', '..', 'public', 'cv-ejemplo.pdf');
        const texto = await extraerTextoDeBuffer(fs.readFileSync(pdfPath), 'cv-ejemplo.pdf');
        expect(texto).toContain('Joaquín Pérez Rivas');

        const md = `## Puntaje
**84/100**

Buen ajuste general.

- \`cumple\` **Título en acuicultura:** Ingeniero en Acuicultura.
- \`parcial\` **Turnos:** Sin detalle exacto.

## Preguntas
1. **¿Cómo lidera equipos en centro?**
   _Objetivo: Verificar liderazgo_`;

        const parsed = parsearResultadoMarkdown(md);
        expect(parsed.puntaje).toBe(84);
        expect(parsed.criterios.length).toBe(2);
        expect(parsed.preguntas.length).toBe(1);
    });

    it('iaService devuelve texto para TXT y rechaza buffers vacíos o binarios', async () => {
        expect(await extraerTextoDeBuffer(Buffer.alloc(0), 'vacio.txt')).toBe('');
        expect(await extraerTextoDeBuffer(Buffer.from('Texto profesional de prueba'), 'cv.txt')).toContain('Texto profesional');
        expect(await extraerTextoDeBuffer(Buffer.from([0, 1, 2]), 'cv.bin')).toBe('');
    });

    it('iaService falla de manera controlada sin clave Groq', async () => {
        delete process.env.GROQ_API_KEY;
        await expect(analizarConGroq({
            cargo: 'Jefe de Centro',
            cvTexto: 'Experiencia acuícola'
        })).rejects.toMatchObject({ codigo: 'GROQ_KEY_MISSING' });
    });

    it('iaService procesa una respuesta válida de Groq', async () => {
        process.env.GROQ_API_KEY = 'gsk-prueba';
        global.fetch = vi.fn().mockResolvedValue({
            ok: true,
            status: 200,
            json: async () => ({
                choices: [{ message: { content: '## Puntaje\n**75/100**\n## Resumen\nDatos suficientes.\n## Preguntas\n1. **Pregunta**\n   _Objetivo: Validar competencias_' } }]
            })
        });

        const respuesta = await analizarConGroq({
            cargo: 'Técnico acuícola',
            cvTexto: 'Experiencia de prueba'
        });
        expect(respuesta).toContain('75/100');
    });

    it('iaService normaliza límites y construye Markdown local', () => {
        const parsedAlto = parsearResultadoMarkdown('## Puntaje\n**140/100**');
        const parsedSinPreguntas = parsearResultadoMarkdown('## Puntaje\n**20/100**');
        expect(parsedAlto.puntaje).toBe(100);
        expect(parsedSinPreguntas.puntaje).toBe(20);

        const local = construirMarkdownLocal({
            cargo: 'Analista de Calidad',
            candidato: 'Candidato de prueba',
            puntaje: 67,
            criterios: ['Título compatible', 'Experiencia parcial'],
            preguntas: ['Explique su experiencia en inocuidad']
        });
        expect(local).toContain('67/100');
        expect(local).toContain('Analista de Calidad');
        expect(local).toContain('inocuidad');
    });

    it('iaService gestiona límite de cuota de Groq', async () => {
        process.env.GROQ_API_KEY = 'gsk-prueba';
        global.fetch = vi.fn().mockResolvedValue({
            ok: false,
            status: 429,
            json: async () => ({ error: { message: 'Rate limit exceeded' } })
        });

        await expect(analizarConGroq({
            cargo: 'Analista',
            cvTexto: 'Experiencia'
        })).rejects.toMatchObject({ codigo: 'GROQ_RATE_LIMIT', status: 429 });
    });

    it('iaService gestiona error general de Groq', async () => {
        process.env.GROQ_API_KEY = 'gsk-prueba';
        global.fetch = vi.fn().mockResolvedValue({
            ok: false,
            status: 500,
            json: async () => ({ error: { message: 'Server error' } })
        });

        await expect(analizarConGroq({
            cargo: 'Analista',
            cvTexto: 'Experiencia'
        })).rejects.toMatchObject({ codigo: 'GROQ_API_ERROR', status: 502 });
    });

    it('iaService gestiona timeout de Groq', async () => {
        process.env.GROQ_API_KEY = 'gsk-prueba';
        global.fetch = vi.fn().mockRejectedValue({ name: 'AbortError' });

        await expect(analizarConGroq({
            cargo: 'Analista',
            cvTexto: 'Experiencia'
        })).rejects.toMatchObject({ codigo: 'GROQ_TIMEOUT', status: 504 });
    });
});
