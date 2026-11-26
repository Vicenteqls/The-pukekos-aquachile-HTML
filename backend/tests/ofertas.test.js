const request = require('supertest');
const app = require('../src/app');

describe('Módulo de Ofertas Laborales (Portal Público y Administración)', () => {
    let tokenAnalista = '';
    let ofertaCreadaId = null;

    beforeAll(async () => {
        const loginRes = await request(app).post('/api/auth/login').send({
            correo: 'analista@aquachile.cl',
            clave: 'analista123'
        });
        tokenAnalista = loginRes.body.token;
    });

    it('GET /api/ofertas público debe listar solo ofertas publicadas', async () => {
        const res = await request(app).get('/api/ofertas');
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBeGreaterThan(0);
        res.body.forEach(o => {
            expect(o.estado).toBe('Publicada');
        });
    });

    it('GET /api/ofertas con filtros por categoría y búsqueda', async () => {
        const res = await request(app)
            .get('/api/ofertas')
            .query({ categoria: 'Operaciones Centros de Cultivo', busqueda: 'Cultivo' });

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBeGreaterThan(0);
        expect(res.body[0].cargo).toContain('Cultivo');
    });

    it('GET /api/ofertas/:id debe retornar detalle completo de la oferta', async () => {
        const res = await request(app).get('/api/ofertas/1');
        expect(res.status).toBe(200);
        expect(res.body.id).toBe(1);
        expect(res.body.cargo).toBeDefined();
        expect(res.body.funcionesPrincipales).toBeDefined();
        expect(res.body.requisitos).toBeDefined();
        expect(res.body.beneficios).toBeDefined();
    });

    it('GET /api/ofertas/:id con id inexistente debe retornar 404', async () => {
        const res = await request(app).get('/api/ofertas/99999');
        expect(res.status).toBe(404);
        expect(res.body.codigo).toBe('OFERTA_NO_ENCONTRADA');
    });

    it('POST /api/ofertas debe rechazar creación sin autenticación (401)', async () => {
        const res = await request(app).post('/api/ofertas').send({ cargo: 'Nuevo Cargo' });
        expect(res.status).toBe(401);
    });

    it('POST /api/ofertas debe validar campos requeridos', async () => {
        const res = await request(app)
            .post('/api/ofertas')
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({ cargo: 'Incompleto' });

        expect(res.status).toBe(400);
        expect(res.body.codigo).toBe('CAMPOS_FALTANTES');
    });

    it('POST /api/ofertas crea con éxito una oferta laboral válida', async () => {
        const nuevaOferta = {
            cargo: 'Supervisor de Aseguramiento de Calidad',
            categoriaFamilia: 'Gestión / Calidad',
            ubicacion: 'Planta Calbuco, Región de Los Lagos',
            modalidad: 'Presencial',
            cupos: 2,
            descripcion: 'Responsable de verificar estándares HACCP y trazabilidad en planta de proceso.',
            funcionesPrincipales: 'Auditar puntos críticos de control y supervisar muestreos de calidad.',
            requisitos: 'Ingeniería en Alimentos o Acuicultura, 2 años de experiencia.',
            beneficios: 'Casino en planta, seguro complementario y movilización.',
            rangoSalarial: '$1.400.000 - $1.700.000 líquidos',
            estado: 'Publicada'
        };

        const res = await request(app)
            .post('/api/ofertas')
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send(nuevaOferta);

        expect(res.status).toBe(201);
        expect(res.body.id).toBeDefined();
        expect(res.body.cargo).toBe(nuevaOferta.cargo);
        ofertaCreadaId = res.body.id;
    });

    it('PUT /api/ofertas/:id actualiza los datos de la oferta', async () => {
        const res = await request(app)
            .put(`/api/ofertas/${ofertaCreadaId}`)
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({
                cargo: 'Supervisor de Aseguramiento de Calidad Senior',
                cupos: 3
            });

        expect(res.status).toBe(200);
        expect(res.body.cargo).toBe('Supervisor de Aseguramiento de Calidad Senior');
        expect(res.body.cupos).toBe(3);
    });

    it('PATCH /api/ofertas/:id/estado permite despublicar y cambiar estado', async () => {
        const res = await request(app)
            .patch(`/api/ofertas/${ofertaCreadaId}/estado`)
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({ estado: 'Despublicada' });

        expect(res.status).toBe(200);
        expect(res.body.estado).toBe('Despublicada');
    });

    it('PATCH /api/ofertas/:id/estado rechaza estado no admitido', async () => {
        const res = await request(app)
            .patch(`/api/ofertas/${ofertaCreadaId}/estado`)
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({ estado: 'EstadoInexistente' });

        expect(res.status).toBe(400);
        expect(res.body.codigo).toBe('ESTADO_INVALIDO');
    });

    it('DELETE /api/ofertas/:id elimina la oferta creada', async () => {
        const res = await request(app)
            .delete(`/api/ofertas/${ofertaCreadaId}`)
            .set('Authorization', `Bearer ${tokenAnalista}`);

        expect(res.status).toBe(200);
        expect(res.body.mensaje).toContain('eliminada con éxito');

        const check = await request(app).get(`/api/ofertas/${ofertaCreadaId}`);
        expect(check.status).toBe(404);
    });
});
