const request = require('supertest');
const app = require('../src/app');

describe('Módulo de Postulaciones y Almacenamiento Persistente de CVs', () => {
    let tokenAnalista = '';
    let tokenAdmin = '';
    let postulacionCreadaId = null;

    beforeAll(async () => {
        const loginAnalista = await request(app).post('/api/auth/login').send({
            correo: 'analista@aquachile.cl',
            clave: 'analista123'
        });
        tokenAnalista = loginAnalista.body.token;

        const loginAdmin = await request(app).post('/api/auth/login').send({
            correo: 'admin@duoc.cl',
            clave: 'admin123'
        });
        tokenAdmin = loginAdmin.body.token;
    });

    it('POST /api/postulaciones debe fallar si no se adjunta CV', async () => {
        const res = await request(app)
            .post('/api/postulaciones')
            .field('ofertaId', 1)
            .field('nombre', 'Juan Pérez')
            .field('correo', 'juan.perez@test.cl')
            .field('telefono', '+56 9 1234 5678');

        expect(res.status).toBe(400);
        expect(res.body.codigo).toBe('CV_FALTANTE');
    });

    it('POST /api/postulaciones debe fallar si faltan campos obligatorios', async () => {
        const res = await request(app)
            .post('/api/postulaciones')
            .attach('cv', Buffer.from('Contenido de prueba'), 'cv.pdf')
            .field('nombre', 'Juan Incompleto');

        expect(res.status).toBe(400);
        expect(res.body.codigo).toBe('CAMPOS_FALTANTES');
    });

    it('POST /api/postulaciones debe fallar si la oferta no existe', async () => {
        const res = await request(app)
            .post('/api/postulaciones')
            .attach('cv', Buffer.from('Contenido de prueba'), 'cv.pdf')
            .field('ofertaId', 99999)
            .field('nombre', 'Juan Pérez')
            .field('correo', 'juan.perez@test.cl')
            .field('telefono', '+56 9 1234 5678');

        expect(res.status).toBe(404);
        expect(res.body.codigo).toBe('OFERTA_NO_ENCONTRADA');
    });

    it('POST /api/postulaciones crea la postulación y carpeta persistente del postulante', async () => {
        const cvFakeContent = 'CURRICULUM VITAE DE PRUEBA\nNombre: Mariana Almonacid\nTítulo: Bióloga Marina\nExperiencia: 3 años en patologías de peces.';

        const res = await request(app)
            .post('/api/postulaciones')
            .attach('cv', Buffer.from(cvFakeContent), 'CV_Mariana_Almonacid.pdf')
            .field('ofertaId', 2)
            .field('nombre', 'Mariana Almonacid')
            .field('correo', 'mariana.almonacid@demo.cl')
            .field('telefono', '+56 9 8765 4321');

        expect(res.status).toBe(201);
        expect(res.body.postulacion).toBeDefined();
        expect(res.body.postulacion.candidatoNombre).toBe('Mariana Almonacid');
        expect(res.body.postulacion.cvFolder).toContain('mariana_almonacid');
        expect(res.body.postulacion.cvPath).toContain('.pdf');

        postulacionCreadaId = res.body.postulacion.id;
    });

    it('GET /api/postulaciones lista postulaciones protegidas con token', async () => {
        const res = await request(app)
            .get('/api/postulaciones')
            .set('Authorization', `Bearer ${tokenAnalista}`);

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBeGreaterThan(0);
    });

    it('GET /api/postulaciones con filtro por ofertaId', async () => {
        const res = await request(app)
            .get('/api/postulaciones')
            .query({ ofertaId: 2 })
            .set('Authorization', `Bearer ${tokenAnalista}`);

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        res.body.forEach(p => {
            expect(p.ofertaId).toBe(2);
        });
    });

    it('GET /api/postulaciones/:id retorna detalle completo', async () => {
        const res = await request(app)
            .get(`/api/postulaciones/${postulacionCreadaId}`)
            .set('Authorization', `Bearer ${tokenAnalista}`);

        expect(res.status).toBe(200);
        expect(res.body.id).toBe(postulacionCreadaId);
        expect(res.body.candidatoNombre).toBe('Mariana Almonacid');
    });

    it('GET /api/postulaciones/:id/cv descarga el archivo de CV con Bearer token', async () => {
        const res = await request(app)
            .get(`/api/postulaciones/${postulacionCreadaId}/cv`)
            .set('Authorization', `Bearer ${tokenAnalista}`);

        expect(res.status).toBe(200);
        expect(res.header['content-disposition']).toBeDefined();
        const content = res.text || (Buffer.isBuffer(res.body) ? res.body.toString() : '');
        expect(content).toContain('CURRICULUM VITAE DE PRUEBA');
    });

    it('GET /api/postulaciones/:id/cv descarga con query param token', async () => {
        const res = await request(app)
            .get(`/api/postulaciones/${postulacionCreadaId}/cv?token=${tokenAnalista}`);

        expect(res.status).toBe(200);
        const content = res.text || (Buffer.isBuffer(res.body) ? res.body.toString() : '');
        expect(content).toContain('CURRICULUM VITAE DE PRUEBA');
    });

    it('PATCH /api/postulaciones/:id/estado actualiza el estado', async () => {
        const res = await request(app)
            .patch(`/api/postulaciones/${postulacionCreadaId}/estado`)
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({ estado: 'En evaluación' });

        expect(res.status).toBe(200);
        expect(res.body.estado).toBe('En evaluación');
    });

    it('PATCH /api/postulaciones/:id/estado rechaza estado inválido', async () => {
        const res = await request(app)
            .patch(`/api/postulaciones/${postulacionCreadaId}/estado`)
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({ estado: 'EstadoInvalido' });

        expect(res.status).toBe(400);
        expect(res.body.codigo).toBe('ESTADO_INVALIDO');
    });

    it('POST /api/postulaciones/notificar-entrevista valida datos obligatorios', async () => {
        const res = await request(app)
            .post('/api/postulaciones/notificar-entrevista')
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({ nombre: 'Postulante de prueba' });

        expect(res.status).toBe(400);
        expect(res.body.codigo).toBe('DATOS_INCOMPLETOS');
    });

    it('POST /api/postulaciones/notificar-entrevista procesa una citación', async () => {
        const res = await request(app)
            .post('/api/postulaciones/notificar-entrevista')
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({
                nombre: 'Mariana Almonacid',
                correo: 'mariana.almonacid@demo.cl',
                cargo: 'Supervisor(a) de Calidad',
                fechaHora: '2026-12-20T10:00:00.000Z',
                enlaceMeet: 'https://meet.google.com/prueba',
                plataforma: 'Google Meet',
                evaluador: 'Ps. Camila Vargas'
            });

        expect(res.status).toBe(200);
        expect(res.body.mensaje).toContain('Notificación');
    });

    it('DELETE /api/postulaciones/:id elimina la postulación (admin)', async () => {
        const res = await request(app)
            .delete(`/api/postulaciones/${postulacionCreadaId}`)
            .set('Authorization', `Bearer ${tokenAdmin}`);

        expect(res.status).toBe(200);
        expect(res.body.mensaje).toContain('eliminada con éxito');
    });
});
