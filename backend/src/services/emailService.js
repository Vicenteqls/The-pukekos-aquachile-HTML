const { Resend } = require('resend');

let resendInstance = null;
const DEFAULT_FROM = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';
const TEST_EMAIL = process.env.RESEND_TEST_EMAIL || 'vi.paredest@duocuc.cl';

function getResendClient() {
    if (!resendInstance && process.env.RESEND_API_KEY) {
        resendInstance = new Resend(process.env.RESEND_API_KEY);
    }
    return resendInstance;
}

function setResendClient(instancia) {
    resendInstance = instancia;
}

function resolverDestinatario(correoOriginal) {
    if (DEFAULT_FROM.includes('onboarding@resend.dev')) {
        return TEST_EMAIL;
    }
    return correoOriginal;
}

async function enviarConfirmacionPostulacion({ nombre, correo, cargo, empresa = 'AquaChile' }) {
    const asunto = `Confirmación de Postulación · ${cargo} - ${empresa}`;
    const fecha = new Date().toLocaleDateString('es-CL', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    const destinatarioReal = resolverDestinatario(correo);
    const avisoSandbox = destinatarioReal !== correo
        ? `<div style="background-color: #fef3c7; color: #92400e; padding: 8px 12px; margin-bottom: 16px; border-radius: 4px; font-size: 12px;">
             <strong>Modo Demo Resend:</strong> Correo dirigido originalmente a <em>${correo}</em>. Entregado en <em>${destinatarioReal}</em> (cuenta autorizada).
           </div>`
        : '';

    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333; line-height: 1.6; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
      <div style="background: linear-gradient(135deg, #0d3b66 0%, #001e3d 100%); color: white; padding: 24px 20px; text-align: center;">
        <h1 style="margin: 0; font-size: 22px; font-weight: bold; letter-spacing: 0.5px;">AquaChile</h1>
        <p style="margin: 6px 0 0 0; font-size: 14px; opacity: 0.85;">Área de Reclutamiento y Selección Psicolaboral</p>
      </div>
      <div style="padding: 24px 20px;">
        ${avisoSandbox}
        <h2 style="font-size: 18px; color: #0d3b66; margin-top: 0;">¡Hola, ${nombre}!</h2>
        <p>Hemos recibido correctamente tu postulación y currículum vitae para el proceso de selección del cargo:</p>
        <div style="background-color: #f8fafc; border-left: 4px solid #0d3b66; padding: 12px 16px; margin: 18px 0; border-radius: 4px;">
          <p style="margin: 0; font-weight: bold; font-size: 16px; color: #0f172a;">${cargo}</p>
          <p style="margin: 4px 0 0 0; font-size: 13px; color: #64748b;">Fecha de recepción: ${fecha} | Estado: Recibida</p>
        </div>
        <p>Tus antecedentes ya están en nuestra plataforma. El equipo de selección revisará tu perfil y, en caso de avanzar a la etapa de evaluación psicolaboral o entrevista, nos pondremos en contacto contigo.</p>
        <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b;">
          <p style="margin: 0;"><strong>Privacidad y Ética:</strong> Toda la información enviada es de carácter confidencial y se gestiona exclusivamente para fines de evaluación laboral interna.</p>
        </div>
      </div>
      <div style="background-color: #f1f5f9; padding: 12px 20px; text-align: center; font-size: 12px; color: #64748b;">
        AquaChile S.A. · Puerto Montt, Región de Los Lagos, Chile
      </div>
    </div>
  `;

    const client = getResendClient();
    if (!client) {
        console.log(`[Resend SIMULADO] Email de confirmación enviado a: ${destinatarioReal} | Cargo: ${cargo}`);
        return {
            ok: true,
            simulado: true,
            id: `sim_${Date.now()}`,
            mensaje: 'Correo simulado exitosamente (sin RESEND_API_KEY configurada)'
        };
    }

    try {
        const respuesta = await client.emails.send({
            from: DEFAULT_FROM,
            to: destinatarioReal,
            subject: asunto,
            html
        });

        if (respuesta && respuesta.error) {
            console.warn('[Resend AVISO]', respuesta.error);
            return {
                ok: false,
                simulado: true,
                error: respuesta.error.message,
                mensaje: 'Aviso: No se pudo enviar vía Resend, se continúa sin interrumpir el flujo.'
            };
        }

        return {
            ok: true,
            simulado: false,
            id: respuesta?.data?.id || `res_${Date.now()}`,
            destinatario: destinatarioReal,
            mensaje: `Correo enviado exitosamente vía Resend a ${destinatarioReal}`
        };
    } catch (err) {
        console.warn('[Resend ERROR]', err.message);
        return {
            ok: false,
            simulado: true,
            error: err.message
        };
    }
}

async function enviarInvitacionEntrevista({ nombre, correo, cargo, fechaHora, enlaceMeet, plataforma, evaluador }) {
    const nombrePlataforma = plataforma || (enlaceMeet && enlaceMeet.includes('teams.microsoft.com') ? 'Microsoft Teams' : 'Google Meet');
    const asunto = `Citación a Entrevista Psicolaboral · ${cargo} - AquaChile`;
    const destinatarioReal = resolverDestinatario(correo);
    const avisoSandbox = destinatarioReal !== correo
        ? `<div style="background-color: #fef3c7; color: #92400e; padding: 8px 12px; margin-bottom: 16px; border-radius: 4px; font-size: 12px;">
             <strong>Modo Demo Resend:</strong> Citación para <em>${correo}</em> enviada a <em>${destinatarioReal}</em>.
           </div>`
        : '';

    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333; line-height: 1.6; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
      <div style="background: linear-gradient(135deg, #0d3b66 0%, #001e3d 100%); color: white; padding: 24px 20px; text-align: center;">
        <h1 style="margin: 0; font-size: 22px; font-weight: bold;">AquaChile</h1>
        <p style="margin: 6px 0 0 0; font-size: 14px; opacity: 0.85;">Citación a Entrevista Psicolaboral</p>
      </div>
      <div style="padding: 24px 20px;">
        ${avisoSandbox}
        <h2 style="font-size: 18px; color: #0d3b66; margin-top: 0;">Estimado/a ${nombre},</h2>
        <p>Te invitamos a participar en la entrevista de evaluación psicolaboral para el cargo de <strong>${cargo}</strong>.</p>
        <div style="background-color: #f8fafc; border: 1px solid #cbd5e1; padding: 16px; margin: 18px 0; border-radius: 6px;">
          <p style="margin: 0 0 8px 0;"><strong>Fecha y Hora:</strong> ${fechaHora}</p>
          <p style="margin: 0 0 8px 0;"><strong>Evaluador(a):</strong> ${evaluador || 'Psicólogo Laboral AquaChile'}</p>
          ${enlaceMeet ? `<p style="margin: 0;"><strong>Plataforma:</strong> ${nombrePlataforma}</p><p style="margin: 6px 0 0 0;"><strong>Enlace de Videollamada:</strong> <a href="${enlaceMeet}" style="color: #0284c7; font-weight: bold;">${enlaceMeet}</a></p>` : ''}
        </div>
        ${enlaceMeet ? `
        <div style="text-align: center; margin: 20px 0;">
          <a href="${enlaceMeet}" style="background-color: ${nombrePlataforma === 'Microsoft Teams' ? '#5b5fc7' : '#0d3b66'}; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
            Ingresar a la Videollamada ${nombrePlataforma}
          </a>
        </div>` : ''}
        <p style="font-size: 13px; color: #64748b;">Te recomendamos conectarte 5 minutos antes con cámara y micrófono habilitados.</p>
      </div>
    </div>
  `;

    const client = getResendClient();
    if (!client) {
        console.log(`[Resend SIMULADO] Invitación enviada a: ${destinatarioReal} | Meet: ${enlaceMeet || 'Sin link'}`);
        return {
            ok: true,
            simulado: true,
            id: `sim_${Date.now()}`
        };
    }

    try {
        const respuesta = await client.emails.send({
            from: DEFAULT_FROM,
            to: destinatarioReal,
            subject: asunto,
            html
        });
        if (respuesta && respuesta.error) {
            return { ok: false, error: respuesta.error.message };
        }
        return {
            ok: true,
            id: respuesta?.data?.id || `res_${Date.now()}`,
            destinatario: destinatarioReal
        };
    } catch (err) {
        return { ok: false, simulado: true, error: err.message };
    }
}

module.exports = {
    enviarConfirmacionPostulacion,
    enviarInvitacionEntrevista,
    resolverDestinatario,
    getResendClient,
    setResendClient,
    DEFAULT_FROM
};
