const request = require('supertest');
const app = require('../src/app');

describe('Módulo de Candidatos, Solicitudes Psicolaborales y Dashboard', () => {
    let tokenAnalista = '';
    let candidatoCreadoId = null;
    let solicitudCreadaId = null;

    beforeAll(async () => {
        const login = await request(app).post('/api/auth/login').send({
            correo: 'analista@aquachile.cl',
            clave: 'analista123'
        });
        tokenAnalista = login.body.token;
    });

    it('GET /api/health debe responder estado ok y motor SQLite', async () => {
        const res = await request(app).get('/api/health');
        expect(res.status).toBe(200);
        expect(res.body.status).toBe('ok');
        expect(res.body.database).toContain('SQLite');
    });

    it('GET /api/docs.json entrega la especificación OpenAPI 3.0', async () => {
        const res = await request(app).get('/api/docs.json');
        expect(res.status).toBe(200);
        expect(res.body.openapi).toBe('3.0.0');
        expect(res.body.info.title).toContain('AquaChile');
    });

    it('GET /api/dashboard entrega indicadores consolidados para el panel', async () => {
        const res = await request(app)
            .get('/api/dashboard')
            .set('Authorization', `Bearer ${tokenAnalista}`);

        expect(res.status).toBe(200);
        expect(res.body.totalCandidatos).toBeDefined();
        expect(res.body.pendientes).toBeDefined();
        expect(res.body.enProceso).toBeDefined();
        expect(res.body.finalizadas).toBeDefined();
    });

    it('GET /api/candidatos lista candidatos registrados', async () => {
        const res = await request(app)
            .get('/api/candidatos')
            .set('Authorization', `Bearer ${tokenAnalista}`);

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBeGreaterThan(0);
    });

    it('POST /api/candidatos valida campos requeridos', async () => {
        const res = await request(app)
            .post('/api/candidatos')
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({ nombre: 'Incompleto' });

        expect(res.status).toBe(400);
    });

    it('POST /api/candidatos crea un nuevo candidato', async () => {
        const res = await request(app)
            .post('/api/candidatos')
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({
                nombre: 'Carlos Navarrete',
                correo: 'carlos.navarrete@demo.cl',
                telefono: '+56 9 9988 7766',
                cargoPostula: 'Jefe de Centro de Engorda',
                familiaCargo: 'Operaciones / Acuicultura'
            });

        expect(res.status).toBe(201);
        expect(res.body.id).toBeDefined();
        expect(res.body.nombre).toBe('Carlos Navarrete');
        candidatoCreadoId = res.body.id;
    });

    it('PUT /api/candidatos/:id actualiza candidato existente', async () => {
        const res = await request(app)
            .put(`/api/candidatos/${candidatoCreadoId}`)
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({
                nombre: 'Carlos Navarrete Silva',
                correo: 'carlos.navarrete@demo.cl',
                telefono: '+56 9 9988 7700',
                cargoPostula: 'Jefe de Centro de Engorda Senior',
                familiaCargo: 'Operaciones / Acuicultura'
            });

        expect(res.status).toBe(200);
        expect(res.body.nombre).toBe('Carlos Navarrete Silva');
    });

    it('GET /api/solicitudes lista solicitudes de evaluación', async () => {
        const res = await request(app)
            .get('/api/solicitudes')
            .set('Authorization', `Bearer ${tokenAnalista}`);

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBeGreaterThan(0);
    });

    it('POST /api/solicitudes valida campos requeridos', async () => {
        const res = await request(app)
            .post('/api/solicitudes')
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({ candidatoId: 1 });

        expect(res.status).toBe(400);
    });

    it('POST /api/solicitudes crea nueva solicitud de evaluación psicolaboral', async () => {
        const res = await request(app)
            .post('/api/solicitudes')
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({
                candidatoId: candidatoCreadoId,
                cargo: 'Jefe de Centro de Engorda Senior',
                familiaCargo: 'Operaciones / Acuicultura',
                fechaSolicitud: '2026-11-13',
                responsable: 'Carla Morales',
                observaciones: 'Evaluación de liderazgo en centros aislados.'
            });

        expect(res.status).toBe(201);
        expect(res.body.id).toBeDefined();
        expect(res.body.estado).toBe('Pendiente');
        solicitudCreadaId = res.body.id;
    });

    it('PUT /api/solicitudes/:id/evaluacion actualiza estado y resultado de evaluación', async () => {
        const res = await request(app)
            .put(`/api/solicitudes/${solicitudCreadaId}/evaluacion`)
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({
                estado: 'Finalizada',
                fechaEvaluacion: '2026-11-14',
                resultadoEvaluacion: 'Recomendable con observaciones',
                observaciones: 'Perfil con excelente liderazgo situacional.'
            });

        expect(res.status).toBe(200);
        expect(res.body.estado).toBe('Finalizada');
        expect(res.body.resultadoEvaluacion).toContain('Recomendable');
    });

    it('GET /api/solicitudes/:id/bitacora entrega trazabilidad', async () => {
        const res = await request(app)
            .get(`/api/solicitudes/${solicitudCreadaId}/bitacora`)
            .set('Authorization', `Bearer ${tokenAnalista}`);

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
    });

    it('POST /api/solicitudes/:id/bitacora agrega una nota validada', async () => {
        const res = await request(app)
            .post(`/api/solicitudes/${solicitudCreadaId}/bitacora`)
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({ detalle: 'Entrevista completada; se requiere validación final.', accion: 'Observación' });

        expect(res.status).toBe(201);
        expect(res.body.detalle).toContain('Entrevista completada');
    });

    it('POST /api/solicitudes/:id/bitacora rechaza una nota vacía', async () => {
        const res = await request(app)
            .post(`/api/solicitudes/${solicitudCreadaId}/bitacora`)
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({ detalle: '   ' });

        expect(res.status).toBe(400);
        expect(res.body.error).toContain('obligatorio');
    });
});
