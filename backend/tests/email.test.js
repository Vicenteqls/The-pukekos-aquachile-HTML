const request = require('supertest');
const app = require('../src/app');
const emailService = require('../src/services/emailService');

describe('Servicio de Notificaciones y Correos con Resend', () => {
    let tokenAnalista = '';

    beforeAll(async () => {
        const login = await request(app).post('/api/auth/login').send({
            correo: 'analista@aquachile.cl',
            clave: 'analista123'
        });
        tokenAnalista = login.body.token;
    });

    afterEach(() => {
        emailService.setResendClient(null);
    });

    it('enviarConfirmacionPostulacion simula correctamente cuando no hay RESEND_API_KEY', async () => {
        emailService.setResendClient(null);
        const res = await emailService.enviarConfirmacionPostulacion({
            nombre: 'Juan Candidato',
            correo: 'juan.candidato@test.cl',
            cargo: 'Técnico de Mantención'
        });

        expect(res.ok).toBe(true);
        expect(res.simulado).toBe(true);
        expect(res.id).toBeDefined();
    });

    it('enviarConfirmacionPostulacion procesa envío exitoso cuando hay cliente Resend', async () => {
        const mockClient = {
            emails: {
                send: vi.fn().mockResolvedValue({ data: { id: 'msg_12345' }, error: null })
            }
        };
        emailService.setResendClient(mockClient);

        const res = await emailService.enviarConfirmacionPostulacion({
            nombre: 'Valeria Castro',
            correo: 'valeria@demo.cl',
            cargo: 'Bióloga Marina'
        });

        expect(res.ok).toBe(true);
        expect(res.id).toBe('msg_12345');
        expect(mockClient.emails.send).toHaveBeenCalled();
    });

    it('enviarConfirmacionPostulacion maneja error retornado por Resend sin lanzar excepción', async () => {
        const mockClient = {
            emails: {
                send: vi.fn().mockResolvedValue({ data: null, error: { message: 'Invalid API Key' } })
            }
        };
        emailService.setResendClient(mockClient);

        const res = await emailService.enviarConfirmacionPostulacion({
            nombre: 'Pedro Test',
            correo: 'pedro@demo.cl',
            cargo: 'Operario'
        });

        expect(res.ok).toBe(false);
        expect(res.error).toBe('Invalid API Key');
    });

    it('enviarConfirmacionPostulacion maneja excepción de red de Resend de forma segura', async () => {
        const mockClient = {
            emails: {
                send: vi.fn().mockRejectedValue(new Error('Network timeout'))
            }
        };
        emailService.setResendClient(mockClient);

        const res = await emailService.enviarConfirmacionPostulacion({
            nombre: 'Pedro Test',
            correo: 'pedro@demo.cl',
            cargo: 'Operario'
        });

        expect(res.ok).toBe(false);
        expect(res.simulado).toBe(true);
        expect(res.error).toBe('Network timeout');
    });

    it('enviarInvitacionEntrevista simula correctamente cuando no hay RESEND_API_KEY', async () => {
        emailService.setResendClient(null);
        const res = await emailService.enviarInvitacionEntrevista({
            nombre: 'Juan Candidato',
            correo: 'juan.candidato@test.cl',
            cargo: 'Técnico de Mantención',
            fechaHora: '2026-11-28 10:00',
            enlaceMeet: 'https://meet.google.com/abc-defg-hij',
            evaluador: 'Ps. Valentina Soto'
        });

        expect(res.ok).toBe(true);
        expect(res.simulado).toBe(true);
    });

    it('enviarInvitacionEntrevista envía con éxito y maneja errores cuando hay cliente Resend', async () => {
        const mockClientOk = {
            emails: {
                send: vi.fn().mockResolvedValue({ data: { id: 'invite_99' }, error: null })
            }
        };
        emailService.setResendClient(mockClientOk);

        const resOk = await emailService.enviarInvitacionEntrevista({
            nombre: 'Mariana Almonacid',
            correo: 'mariana@demo.cl',
            cargo: 'Jefe de Centro',
            fechaHora: '2026-11-29 15:00',
            enlaceMeet: 'https://meet.google.com/abc-xyz',
            evaluador: 'Ps. Carla Morales'
        });
        expect(resOk.ok).toBe(true);
        expect(resOk.id).toBe('invite_99');

        const mockClientErr = {
            emails: {
                send: vi.fn().mockResolvedValue({ data: null, error: { message: 'Quota exceeded' } })
            }
        };
        emailService.setResendClient(mockClientErr);
        const resErr = await emailService.enviarInvitacionEntrevista({
            nombre: 'Mariana',
            correo: 'mariana@demo.cl',
            cargo: 'Jefe',
            fechaHora: '2026-11-29'
        });
        expect(resErr.ok).toBe(false);

        const mockClientThrow = {
            emails: {
                send: vi.fn().mockRejectedValue(new Error('Connection failed'))
            }
        };
        emailService.setResendClient(mockClientThrow);
        const resThrow = await emailService.enviarInvitacionEntrevista({
            nombre: 'Mariana',
            correo: 'mariana@demo.cl',
            cargo: 'Jefe',
            fechaHora: '2026-11-29'
        });
        expect(resThrow.ok).toBe(false);
    });

    it('POST /api/postulaciones/notificar-entrevista rechaza campos incompletos (400)', async () => {
        const res = await request(app)
            .post('/api/postulaciones/notificar-entrevista')
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({
                nombre: 'Mariana Almonacid'
            });

        expect(res.status).toBe(400);
        expect(res.body.codigo).toBe('DATOS_INCOMPLETOS');
    });

    it('POST /api/postulaciones/notificar-entrevista procesa la notificación exitosamente (200)', async () => {
        const res = await request(app)
            .post('/api/postulaciones/notificar-entrevista')
            .set('Authorization', `Bearer ${tokenAnalista}`)
            .send({
                nombre: 'Mariana Almonacid',
                correo: 'mariana.almonacid@demo.cl',
                cargo: 'Bióloga Marina',
                fechaHora: '2026-11-29 11:30',
                enlaceMeet: 'https://meet.google.com/xyz-uvwx-rst',
                evaluador: 'Ps. Carla Morales'
            });

        expect(res.status).toBe(200);
        expect(res.body.resultado).toBeDefined();
        expect(res.body.resultado.ok).toBe(true);
    });
});
