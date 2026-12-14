const request = require('supertest');
const app = require('../src/app');

describe('Módulo de Autenticación y Autorización (JWT)', () => {
    let tokenValido = '';

    it('POST /api/auth/login debe fallar si faltan credenciales', async () => {
        const res = await request(app).post('/api/auth/login').send({});
        expect(res.status).toBe(400);
        expect(res.body.error).toContain('correo y contraseña');
    });

    it('POST /api/auth/login debe fallar con correo inexistente', async () => {
        const res = await request(app).post('/api/auth/login').send({
            correo: 'noexiste@aquachile.cl',
            clave: '123456'
        });
        expect(res.status).toBe(401);
        expect(res.body.codigo).toBe('CREDENCIALES_INVALIDAS');
    });

    it('POST /api/auth/login debe fallar si la contraseña es errónea', async () => {
        const res = await request(app).post('/api/auth/login').send({
            correo: 'analista@aquachile.cl',
            clave: 'clave_incorrecta_xyz'
        });
        expect(res.status).toBe(401);
        expect(res.body.codigo).toBe('CREDENCIALES_INVALIDAS');
    });

    it('POST /api/auth/login debe fallar si el rol no coincide con el usuario', async () => {
        const res = await request(app).post('/api/auth/login').send({
            correo: 'analista@aquachile.cl',
            clave: 'analista123',
            rol: 'Administrador Académico'
        });
        expect(res.status).toBe(401);
        expect(res.body.codigo).toBe('ROL_INCORRECTO');
    });

    it('POST /api/auth/login debe autenticar con éxito a Camila Rojas y entregar JWT', async () => {
        const res = await request(app).post('/api/auth/login').send({
            correo: 'analista@aquachile.cl',
            clave: 'analista123',
            rol: 'Analista de Reclutamiento'
        });
        expect(res.status).toBe(200);
        expect(res.body.token).toBeDefined();
        expect(res.body.usuario.nombre).toBe('Camila Rojas');
        expect(res.body.usuario.rol).toBe('Analista de Reclutamiento');

        tokenValido = res.body.token;
    });

    it('GET /api/auth/me debe retornar datos del usuario autenticado', async () => {
        const res = await request(app)
            .get('/api/auth/me')
            .set('Authorization', `Bearer ${tokenValido}`);

        expect(res.status).toBe(200);
        expect(res.body.usuario.correo).toBe('analista@aquachile.cl');
    });

    it('GET /api/auth/me debe denegar acceso si no hay token (401)', async () => {
        const res = await request(app).get('/api/auth/me');
        expect(res.status).toBe(401);
        expect(res.body.codigo).toBe('TOKEN_FALTANTE');
    });

    it('GET /api/auth/me debe denegar acceso si el formato del header no es Bearer', async () => {
        const res = await request(app)
            .get('/api/auth/me')
            .set('Authorization', `TokenInvalido ${tokenValido}`);
        expect(res.status).toBe(401);
        expect(res.body.codigo).toBe('FORMATO_INVALIDO');
    });

    it('GET /api/auth/me debe denegar acceso si el token es falso o manipulado', async () => {
        const res = await request(app)
            .get('/api/auth/me')
            .set('Authorization', 'Bearer token_falsificado_123');
        expect(res.status).toBe(401);
        expect(res.body.codigo).toBe('TOKEN_INVALIDO');
    });

    it('GET /api/auth/usuarios permite listar usuarios internos a analistas y administradores', async () => {
        const res = await request(app)
            .get('/api/auth/usuarios')
            .set('Authorization', `Bearer ${tokenValido}`);

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBeGreaterThanOrEqual(4);
    });

    it('GET /api/auth/usuarios debe rechazar con 403 a usuarios con rol insuficiente', async () => {
        const loginEvaluador = await request(app).post('/api/auth/login').send({
            correo: 'evaluador@aquachile.cl',
            clave: 'evaluador123'
        });
        const tokenEvaluador = loginEvaluador.body.token;

        const res = await request(app)
            .get('/api/auth/usuarios')
            .set('Authorization', `Bearer ${tokenEvaluador}`);

        expect(res.status).toBe(403);
        expect(res.body.codigo).toBe('ROL_INSUFICIENTE');
    });

    it('SSO simulado exige correo corporativo', async () => {
        const res = await request(app).post('/api/auth/entra-simulado').send({
            correo: 'persona@correo-personal.cl'
        });
        expect(res.status).toBe(403);
        expect(res.body.codigo).toBe('DOMINIO_NO_CORPORATIVO');
    });

    it('SSO simulado rechaza una cuenta corporativa no aprovisionada', async () => {
        const res = await request(app).post('/api/auth/entra-simulado').send({
            correo: 'sin.cuenta@aquachile.cl'
        });
        expect(res.status).toBe(401);
        expect(res.body.codigo).toBe('USUARIO_NO_APROVISIONADO');
    });

    it('SSO simulado autentica una cuenta corporativa aprovisionada', async () => {
        const res = await request(app).post('/api/auth/entra-simulado').send({
            correo: 'analista@aquachile.cl',
            rol: 'Analista de Reclutamiento'
        });
        expect(res.status).toBe(200);
        expect(res.body.usuario.dominioCorporativoValido).toBe(true);
        expect(res.body.entraId.provider).toContain('Simulado');
    });
});
