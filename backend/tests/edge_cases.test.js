const request = require('supertest');
const app = require('../src/app');

describe('Pruebas de Casos Borde, Filtros y Manejo de Errores', () => {
    let tokenAnalista = '';

    beforeAll(async () => {
        const login = await request(app).post('/api/auth/login').send({
            correo: 'analista@aquachile.cl',
            clave: 'analista123'
        });
        tokenAnalista = login.body.token;
    });

    it('Filtro de ofertas por modalidad y estado específico', async () => {
        const res = await request(app)
            .get('/api/ofertas')
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .query({ modalidad: 'Presencial', estado: 'Publicada' });

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
    });

    it('Filtro de postulaciones por estado y por texto de búsqueda', async () => {
        const res = await request(app)
            .get('/api/postulaciones')
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .query({ estado: 'Recibida', busqueda: 'Rodrigo' });

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
    });

    it('GET /api/postulaciones/:id con ID inexistente retorna 404', async () => {
        const res = await request(app)
            .get('/api/postulaciones/99999')
            .set('Authorization', `Bearer ${tokenAnalista}`);

        expect(res.status).toBe(404);
        expect(res.body.codigo).toBe('POSTULACION_NO_ENCONTRADA');
    });

    it('GET /api/postulaciones/:id/cv con ID inexistente retorna 404', async () => {
        const res = await request(app)
            .get('/api/postulaciones/99999/cv')
            .set('Authorization', `Bearer ${tokenAnalista}`);

        expect(res.status).toBe(404);
        expect(res.body.codigo).toBe('POSTULACION_NO_ENCONTRADA');
    });

    it('Rechazar subida de archivo con extensión prohibida (.exe)', async () => {
        const res = await request(app)
            .post('/api/postulaciones')
            .attach('cv', Buffer.from('script malicioso'), 'curriculum.exe')
            .field('ofertaId', 1)
            .field('nombre', 'Pedro Tester')
            .field('correo', 'pedro@test.cl')
            .field('telefono', '+56 9 1122 3344');

        expect(res.status).toBe(500);
        expect(res.body.error).toContain('Tipo de archivo no permitido');
    });

    it('IA genera preguntas para perfil de Operaciones / Jefatura', async () => {
        const res = await request(app)
            .post('/api/ia/preguntas-entrevista')
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({ cargo: 'Jefe de Centro de Cultivo', familiaCargo: 'Operaciones Centros de Cultivo' });

        expect(res.status).toBe(200);
        expect(res.body.preguntas.length).toBeGreaterThan(0);
        expect(res.body.preguntas[0]).toContain('contingencias operativas');
    });

    it('IA genera preguntas para perfil de Mantenimiento Electromecánico', async () => {
        const res = await request(app)
            .post('/api/ia/preguntas-entrevista')
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({ cargo: 'Técnico de Mantenimiento Electromecánico' });

        expect(res.status).toBe(200);
        expect(res.body.preguntas[0]).toContain('LOTO');
    });

    it('IA genera preguntas para perfil general / administrativo', async () => {
        const res = await request(app)
            .post('/api/ia/preguntas-entrevista')
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({ cargo: 'Analista de Control de Gestión' });

        expect(res.status).toBe(200);
        expect(res.body.preguntas[0]).toContain('AquaChile');
    });

    it('DELETE /api/postulaciones/:id con ID inexistente retorna 404', async () => {
        const loginAdmin = await request(app).post('/api/auth/login').send({
            correo: 'admin@duoc.cl',
            clave: 'admin123'
        });
        const tokenAdmin = loginAdmin.body.token;

        const res = await request(app)
            .delete('/api/postulaciones/99999')
            .set('Authorization', `Bearer ${tokenAdmin}`);

        expect(res.status).toBe(404);
        expect(res.body.codigo).toBe('POSTULACION_NO_ENCONTRADA');
    });

    it('Manejo de errores generales captura excepciones en middleware errorHandler', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .set('Content-Type', 'application/json')
            .send('{"correo": "malformado",');

        expect([400, 500]).toContain(res.status);
        expect(res.body.error).toBeDefined();
    });
});
