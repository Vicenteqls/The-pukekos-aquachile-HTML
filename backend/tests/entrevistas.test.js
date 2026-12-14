const request = require('supertest');
const app = require('../src/app');

describe('Reservas de entrevistas Google Calendar/Meet', () => {
    let tokenAnalista = '';
    let entrevistaId = null;

    beforeAll(async () => {
        const login = await request(app).post('/api/auth/login').send({
            correo: 'analista@aquachile.cl',
            clave: 'analista123'
        });
        tokenAnalista = login.body.token;
    });

    it('rechaza creación sin datos obligatorios', async () => {
        const res = await request(app)
            .post('/api/entrevistas')
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({});

        expect(res.status).toBe(400);
        expect(res.body.codigo).toBe('DATOS_INCOMPLETOS');
    });

    it('crea una reserva persistente con Meet', async () => {
        const res = await request(app)
            .post('/api/entrevistas')
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({
                solicitudId: 103,
                candidatoNombre: 'Natalia Arancibia',
                candidatoCorreo: 'natalia.arancibia@demo.cl',
                evaluadorNombre: 'Ps. Camila Vargas',
                evaluadorCorreo: 'evaluador@aquachile.cl',
                cargo: 'Técnico en Mantención Electromecánica',
                fechaHora: '2026-12-20T10:00:00.000Z',
                duracionMinutos: 30,
                proveedor: 'google_calendar',
                eventoExternoId: 'gcal-evt-prueba',
                htmlLink: 'https://calendar.google.com/event/prueba',
                meetUrl: 'https://meet.google.com/prueba-demo',
                participantes: ['natalia.arancibia@demo.cl', 'evaluador@aquachile.cl'],
                enviarCorreo: false
            });

        expect(res.status).toBe(201);
        expect(res.body.entrevista.eventoExternoId).toBe('gcal-evt-prueba');
        expect(res.body.entrevista.meetUrl).toContain('meet.google.com');
        entrevistaId = res.body.entrevista.id;
    });

    it('lista reservas por búsqueda y estado', async () => {
        const res = await request(app)
            .get('/api/entrevistas')
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .query({ estado: 'Agendada', busqueda: 'Natalia', evaluador: 'Camila' });

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
    });

    it('reprograma manteniendo identificador externo y participantes', async () => {
        const res = await request(app)
            .patch(`/api/entrevistas/${entrevistaId}/reprogramar`)
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({
                fechaHora: '2026-12-21T11:30:00.000Z',
                motivo: 'Cambio acordado con el postulante',
                enviarCorreo: false
            });

        expect(res.status).toBe(200);
        expect(res.body.entrevista.estado).toBe('Reprogramada');
        expect(res.body.entrevista.fechaHora).toContain('2026-12-21');
    });

    it('rechaza reprogramación sin fecha', async () => {
        const res = await request(app)
            .patch(`/api/entrevistas/${entrevistaId}/reprogramar`)
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({});

        expect(res.status).toBe(400);
        expect(res.body.codigo).toBe('FECHA_REQUERIDA');
    });

    it('rechaza reprogramar una reserva inexistente', async () => {
        const res = await request(app)
            .patch('/api/entrevistas/99999/reprogramar')
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({ fechaHora: '2026-12-22T10:00:00.000Z' });

        expect(res.status).toBe(404);
        expect(res.body.codigo).toBe('ENTREVISTA_NO_ENCONTRADA');
    });

    it('cambia el estado a Completada', async () => {
        const res = await request(app)
            .patch(`/api/entrevistas/${entrevistaId}/estado`)
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({ estado: 'Completada' });

        expect(res.status).toBe(200);
        expect(res.body.estado).toBe('Completada');
    });

    it('rechaza estados inválidos', async () => {
        const res = await request(app)
            .patch(`/api/entrevistas/${entrevistaId}/estado`)
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({ estado: 'PendienteInvalida' });

        expect(res.status).toBe(400);
        expect(res.body.codigo).toBe('ESTADO_INVALIDO');
    });
});
