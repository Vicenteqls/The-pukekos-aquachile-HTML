const { Resend } = require('resend');
const { run, all } = require('../data/db');

let resendInstance = null;
const DEFAULT_FROM = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';
const TEST_EMAIL = process.env.RESEND_TEST_EMAIL || 'vi.paredest@duocuc.cl';
const ANALYST_EMAIL = process.env.RESEND_ANALYST_EMAIL || 'analista@aquachile.cl';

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

async function registrarLogEmail({
    tipo,
    destinatarioOriginal,
    destinatarioReal,
    asunto,
    estadoEnvio,
    resendId = '',
    errorMensaje = '',
    referenciaTipo = '',
    referenciaId = null
}) {
    try {
        await run(
            `INSERT INTO notificaciones_email (
                tipo, destinatarioOriginal, destinatarioReal, asunto, estadoEnvio, resendId, errorMensaje, referenciaTipo, referenciaId
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                tipo,
                destinatarioOriginal || '',
                destinatarioReal || '',
                asunto || '',
                estadoEnvio || 'simulado',
                resendId || '',
                errorMensaje || '',
                referenciaTipo || '',
                referenciaId
            ]
        );
    } catch {
        // En pruebas unitarias aisladas puede no haber tabla inicializada
    }
}

async function despacharCorreo({
    tipo,
    destinatarioOriginal,
    asunto,
    html,
    logSimulado,
    referenciaTipo = '',
    referenciaId = null
}) {
    const destinatarioReal = resolverDestinatario(destinatarioOriginal);
    const client = getResendClient();

    if (!client) {
        console.log(logSimulado || `[Resend SIMULADO] ${tipo} enviado a: ${destinatarioReal}`);
        const simId = `sim_${Date.now()}`;
        await registrarLogEmail({
            tipo,
            destinatarioOriginal,
            destinatarioReal,
            asunto,
            estadoEnvio: 'simulado',
            resendId: simId,
            referenciaTipo,
            referenciaId
        });
        return {
            ok: true,
            simulado: true,
            id: simId,
            destinatario: destinatarioReal,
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
            await registrarLogEmail({
                tipo,
                destinatarioOriginal,
                destinatarioReal,
                asunto,
                estadoEnvio: 'error',
                errorMensaje: respuesta.error.message || 'Error Resend',
                referenciaTipo,
                referenciaId
            });
            return {
                ok: false,
                simulado: true,
                error: respuesta.error.message,
                mensaje: 'Aviso: No se pudo enviar vía Resend, se continúa sin interrumpir el flujo.'
            };
        }

        const resendId = respuesta?.data?.id || `res_${Date.now()}`;
        await registrarLogEmail({
            tipo,
            destinatarioOriginal,
            destinatarioReal,
            asunto,
            estadoEnvio: 'enviado',
            resendId,
            referenciaTipo,
            referenciaId
        });
        return {
            ok: true,
            simulado: false,
            id: resendId,
            destinatario: destinatarioReal,
            mensaje: `Correo enviado exitosamente vía Resend a ${destinatarioReal}`
        };
    } catch (err) {
        console.warn('[Resend ERROR]', err.message);
        await registrarLogEmail({
            tipo,
            destinatarioOriginal,
            destinatarioReal,
            asunto,
            estadoEnvio: 'error',
            errorMensaje: err.message,
            referenciaTipo,
            referenciaId
        });
        return {
            ok: false,
            simulado: true,
            error: err.message
        };
    }
}

function plantillaAquaChile({ subtitulo, avisoSandbox, cuerpoHtml }) {
    return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333; line-height: 1.6; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
      <div style="background: linear-gradient(135deg, #0d3b66 0%, #001e3d 100%); color: white; padding: 24px 20px; text-align: center;">
        <h1 style="margin: 0; font-size: 22px; font-weight: bold; letter-spacing: 0.5px;">AquaChile</h1>
        <p style="margin: 6px 0 0 0; font-size: 14px; opacity: 0.85;">${subtitulo}</p>
      </div>
      <div style="padding: 24px 20px;">
        ${avisoSandbox}
        ${cuerpoHtml}
        <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b;">
          <p style="margin: 0;"><strong>Privacidad y Ética:</strong> Este correo no adjunta currículums ni informes confidenciales. Toda la documentación se resguarda en la carpeta privada de la plataforma.</p>
        </div>
      </div>
      <div style="background-color: #f1f5f9; padding: 12px 20px; text-align: center; font-size: 12px; color: #64748b;">
        AquaChile S.A. · Puerto Montt, Región de Los Lagos, Chile
      </div>
    </div>
  `;
}

function construirAvisoSandbox(correoOriginal, etiqueta = 'Correo dirigido originalmente a') {
    const destinatarioReal = resolverDestinatario(correoOriginal);
    if (destinatarioReal === correoOriginal) return '';
    return `<div style="background-color: #fef3c7; color: #92400e; padding: 8px 12px; margin-bottom: 16px; border-radius: 4px; font-size: 12px;">
             <strong>Modo Demo Resend:</strong> ${etiqueta} <em>${correoOriginal}</em>. Entregado en <em>${destinatarioReal}</em> (cuenta de prueba autorizada).
           </div>`;
}

async function enviarConfirmacionPostulacion({ nombre, correo, cargo, carpetaCodigo = '', postulacionId = null }) {
    const asunto = `Confirmación de Postulación · ${cargo} - AquaChile`;
    const fecha = new Date().toLocaleDateString('es-CL', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    const destinatarioReal = resolverDestinatario(correo);
    const html = plantillaAquaChile({
        subtitulo: 'Área de Reclutamiento y Selección Psicolaboral',
        avisoSandbox: construirAvisoSandbox(correo),
        cuerpoHtml: `
        <h2 style="font-size: 18px; color: #0d3b66; margin-top: 0;">¡Hola, ${nombre}!</h2>
        <p>Hemos recibido correctamente tu postulación y currículum vitae para el proceso de selección del cargo:</p>
        <div style="background-color: #f8fafc; border-left: 4px solid #0d3b66; padding: 12px 16px; margin: 18px 0; border-radius: 4px;">
          <p style="margin: 0; font-weight: bold; font-size: 16px; color: #0f172a;">${cargo}</p>
          <p style="margin: 4px 0 0 0; font-size: 13px; color: #64748b;">Fecha de recepción: ${fecha} | Estado: Recibida</p>
          ${carpetaCodigo ? `<p style="margin: 4px 0 0 0; font-size: 12px; color: #0284c7;">Código de seguimiento: <strong>${carpetaCodigo}</strong></p>` : ''}
        </div>
        <p>Tus antecedentes quedaron resguardados en una carpeta privada de acceso restringido. El equipo de selección revisará tu perfil y te notificará los avances del proceso.</p>`
    });

    return despacharCorreo({
        tipo: 'confirmacion_postulacion',
        destinatarioOriginal: correo,
        asunto,
        html,
        logSimulado: `[Resend SIMULADO] Email de confirmación enviado a: ${destinatarioReal} | Cargo: ${cargo}`,
        referenciaTipo: 'postulacion',
        referenciaId: postulacionId
    });
}

async function enviarAvisoNuevaPostulacionAnalista({
    postulanteNombre,
    postulanteCorreo,
    cargo,
    carpetaCodigo,
    correoAnalista = ANALYST_EMAIL,
    postulacionId = null
}) {
    const asunto = `Nueva Postulación Recibida · ${cargo} - ${postulanteNombre}`;
    const destinatarioReal = resolverDestinatario(correoAnalista);
    const html = plantillaAquaChile({
        subtitulo: 'Aviso Interno al Analista de Reclutamiento',
        avisoSandbox: construirAvisoSandbox(correoAnalista, 'Aviso interno dirigido a'),
        cuerpoHtml: `
        <h2 style="font-size: 18px; color: #0d3b66; margin-top: 0;">Nueva postulación registrada</h2>
        <p>Se ha ingresado una nueva postulación desde el Portal Público de Empleos:</p>
        <div style="background-color: #f8fafc; border: 1px solid #cbd5e1; padding: 14px 16px; margin: 16px 0; border-radius: 6px;">
          <p style="margin: 0 0 6px 0;"><strong>Postulante:</strong> ${postulanteNombre} (${postulanteCorreo})</p>
          <p style="margin: 0 0 6px 0;"><strong>Cargo:</strong> ${cargo}</p>
          <p style="margin: 0;"><strong>Carpeta privada asignada:</strong> ${carpetaCodigo || 'Generada automáticamente'}</p>
        </div>
        <p>Ingresa a la intranet con tu cuenta corporativa <strong>@aquachile.cl</strong> para consultar el CV de forma segura y asignar un evaluador.</p>`
    });

    return despacharCorreo({
        tipo: 'aviso_analista',
        destinatarioOriginal: correoAnalista,
        asunto,
        html,
        logSimulado: `[Resend SIMULADO] Aviso a analista enviado a: ${destinatarioReal} | Postulante: ${postulanteNombre}`,
        referenciaTipo: 'postulacion',
        referenciaId: postulacionId
    });
}

async function enviarInvitacionEntrevista({
    nombre,
    correo,
    cargo,
    fechaHora,
    enlaceMeet,
    plataforma,
    evaluador,
    esReprogramacion = false,
    solicitudId = null
}) {
    const nombrePlataforma = plataforma || (enlaceMeet && enlaceMeet.includes('teams.microsoft.com') ? 'Microsoft Teams' : 'Google Meet');
    const prefijo = esReprogramacion ? 'Reprogramación de Entrevista Psicolaboral' : 'Citación a Entrevista Psicolaboral';
    const asunto = `${prefijo} · ${cargo} - AquaChile`;
    const destinatarioReal = resolverDestinatario(correo);
    const html = plantillaAquaChile({
        subtitulo: prefijo,
        avisoSandbox: construirAvisoSandbox(correo, 'Citación dirigida a'),
        cuerpoHtml: `
        <h2 style="font-size: 18px; color: #0d3b66; margin-top: 0;">Estimado/a ${nombre},</h2>
        <p>${esReprogramacion ? 'Te informamos la nueva fecha y hora para tu entrevista de evaluación psicolaboral' : 'Te invitamos a participar en la entrevista de evaluación psicolaboral'} para el cargo de <strong>${cargo}</strong>.</p>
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
        <p style="font-size: 13px; color: #64748b;">Te recomendamos conectarte 5 minutos antes con cámara y micrófono habilitados.</p>`
    });

    return despacharCorreo({
        tipo: esReprogramacion ? 'reprogramacion_entrevista' : 'entrevista',
        destinatarioOriginal: correo,
        asunto,
        html,
        logSimulado: `[Resend SIMULADO] Invitación enviada a: ${destinatarioReal} | Meet: ${enlaceMeet || 'Sin link'}`,
        referenciaTipo: 'solicitud',
        referenciaId: solicitudId
    });
}

async function enviarNotificacionAsignacion({
    evaluadorNombre,
    evaluadorCorreo = 'evaluador@aquachile.cl',
    candidatoNombre,
    cargo,
    solicitudId = null
}) {
    const asunto = `Nueva Evaluación Asignada (#${solicitudId || '-'}) · ${cargo}`;
    const destinatarioReal = resolverDestinatario(evaluadorCorreo);
    const html = plantillaAquaChile({
        subtitulo: 'Asignación de Evaluación Psicolaboral',
        avisoSandbox: construirAvisoSandbox(evaluadorCorreo, 'Asignación dirigida a'),
        cuerpoHtml: `
        <h2 style="font-size: 18px; color: #0d3b66; margin-top: 0;">Hola ${evaluadorNombre},</h2>
        <p>Se te ha asignado una nueva solicitud de evaluación psicolaboral para revisión y agendamiento:</p>
        <div style="background-color: #f8fafc; border-left: 4px solid #0284c7; padding: 12px 16px; margin: 16px 0;">
          <p style="margin: 0 0 6px 0;"><strong>Candidato(a):</strong> ${candidatoNombre}</p>
          <p style="margin: 0 0 6px 0;"><strong>Cargo:</strong> ${cargo}</p>
          <p style="margin: 0;"><strong>ID Solicitud:</strong> #${solicitudId || 'N/A'}</p>
        </div>`
    });

    return despacharCorreo({
        tipo: 'asignacion',
        destinatarioOriginal: evaluadorCorreo,
        asunto,
        html,
        logSimulado: `[Resend SIMULADO] Aviso de asignación enviado a: ${destinatarioReal} | Solicitud #${solicitudId}`,
        referenciaTipo: 'solicitud',
        referenciaId: solicitudId
    });
}

async function enviarNotificacionCambioProceso({
    nombre,
    correo,
    cargo,
    estado,
    resultado = '',
    referenciaTipo = 'postulacion',
    referenciaId = null
}) {
    const esDescarte = estado === 'Descartada' || resultado === 'No recomendable';
    const esCierre = estado === 'Finalizada' || estado === 'Cerrada';
    const asunto = esDescarte
        ? `Actualización de tu postulación · ${cargo} - AquaChile`
        : `Avance en tu proceso de selección · ${cargo} - AquaChile`;

    const mensajePrincipal = esDescarte
        ? `Agradecemos sinceramente tu interés y el tiempo dedicado al proceso de selección para el cargo de <strong>${cargo}</strong>. En esta oportunidad hemos decidido continuar con otros perfiles que se ajustan de manera más específica a los requerimientos actuales de la vacante. Mantendremos tus antecedentes en consideración para futuras oportunidades en AquaChile.`
        : esCierre
            ? `Te informamos que el proceso de evaluación psicolaboral para el cargo de <strong>${cargo}</strong> ha finalizado su etapa actual. Nuestro equipo de reclutamiento se pondrá en contacto contigo con los siguientes pasos.`
            : `Te informamos que tu postulación para el cargo de <strong>${cargo}</strong> ha avanzado a la etapa: <strong>${estado}</strong>.`;

    const destinatarioReal = resolverDestinatario(correo);
    const html = plantillaAquaChile({
        subtitulo: 'Seguimiento de Proceso de Selección',
        avisoSandbox: construirAvisoSandbox(correo),
        cuerpoHtml: `
        <h2 style="font-size: 18px; color: #0d3b66; margin-top: 0;">Estimado/a ${nombre},</h2>
        <p>${mensajePrincipal}</p>
        <div style="background-color: #f8fafc; border-left: 4px solid ${esDescarte ? '#64748b' : '#16a34a'}; padding: 12px 16px; margin: 16px 0;">
          <p style="margin: 0;"><strong>Cargo:</strong> ${cargo}</p>
          <p style="margin: 4px 0 0 0;"><strong>Estado actualizado:</strong> ${estado}</p>
        </div>`
    });

    return despacharCorreo({
        tipo: esDescarte ? 'cierre_rechazo' : 'cambio_estado',
        destinatarioOriginal: correo,
        asunto,
        html,
        logSimulado: `[Resend SIMULADO] Notificación (${estado}) enviada a: ${destinatarioReal}`,
        referenciaTipo,
        referenciaId
    });
}

async function obtenerHistorialNotificaciones(limit = 50) {
    try {
        return await all(
            'SELECT * FROM notificaciones_email ORDER BY id DESC LIMIT ?',
            [Number(limit) || 50]
        );
    } catch {
        return [];
    }
}

module.exports = {
    enviarConfirmacionPostulacion,
    enviarAvisoNuevaPostulacionAnalista,
    enviarInvitacionEntrevista,
    enviarNotificacionAsignacion,
    enviarNotificacionCambioProceso,
    obtenerHistorialNotificaciones,
    resolverDestinatario,
    getResendClient,
    setResendClient,
    DEFAULT_FROM
};
