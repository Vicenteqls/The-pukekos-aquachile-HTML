const request = require('supertest');
const app = require('../src/app');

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
});
