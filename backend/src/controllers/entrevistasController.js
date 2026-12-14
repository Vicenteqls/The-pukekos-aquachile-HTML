const { run, get, all } = require('../data/db');
const dataStore = require('../data/dataStore');
const emailService = require('../services/emailService');

function normalizarParticipantes(participantes, candidatoCorreo, evaluadorCorreo) {
    const lista = Array.isArray(participantes) ? participantes : [];
    const set = new Set(
        [...lista, candidatoCorreo, evaluadorCorreo]
            .map((c) => (typeof c === 'string' ? c.trim() : ''))
            .filter(Boolean)
    );
    return Array.from(set);
}

async function listar(req, res, next) {
    try {
        const { solicitudId, postulacionId, estado, evaluador, busqueda } = req.query;
        let sql = 'SELECT * FROM entrevistas WHERE 1=1';
        const params = [];

        if (solicitudId) {
            sql += ' AND solicitudId = ?';
            params.push(Number(solicitudId));
        }
        if (postulacionId) {
            sql += ' AND postulacionId = ?';
            params.push(Number(postulacionId));
        }
        if (estado && estado !== 'Todos') {
            sql += ' AND estado = ?';
            params.push(estado);
        }
        if (evaluador && evaluador !== 'Todos') {
            sql += ' AND LOWER(evaluadorNombre) LIKE ?';
            params.push(`%${String(evaluador).trim().toLowerCase()}%`);
        }
        if (busqueda && busqueda.trim()) {
            const term = `%${busqueda.trim().toLowerCase()}%`;
            sql += ' AND (LOWER(candidatoNombre) LIKE ? OR LOWER(candidatoCorreo) LIKE ? OR LOWER(cargo) LIKE ?)';
            params.push(term, term, term);
        }

        sql += ' ORDER BY fechaHora ASC, id DESC';
        const rows = await all(sql, params);
        const entrevistas = rows.map((r) => {
            let participantes = [];
            try {
                participantes = JSON.parse(r.participantesJson || '[]');
            } catch {
                participantes = [];
            }
            return { ...r, participantes };
        });

        return res.json(entrevistas);
    } catch (error) {
        next(error);
    }
}

async function crear(req, res, next) {
    try {
        const {
            solicitudId = null,
            postulacionId = null,
            candidatoNombre,
            candidatoCorreo,
            evaluadorNombre = 'Psicólogo Laboral AquaChile',
            evaluadorCorreo = 'evaluador@aquachile.cl',
            cargo = 'Evaluación Psicolaboral',
            fechaHora,
            duracionMinutos = 30,
            proveedor = 'google_calendar',
            eventoExternoId = '',
            htmlLink = '',
            meetUrl = '',
            participantes = [],
            enviarCorreo = true
        } = req.body;

        if (!candidatoNombre || !candidatoCorreo || !fechaHora) {
            return res.status(400).json({
                error: 'Faltan campos obligatorios: candidatoNombre, candidatoCorreo y fechaHora.',
                codigo: 'DATOS_INCOMPLETOS'
            });
        }

        const listaParticipantes = normalizarParticipantes(participantes, candidatoCorreo, evaluadorCorreo);
        const eventIdFinal = eventoExternoId || `${proveedor === 'teams' ? 'teams' : 'gcal'}_${Date.now()}`;

        const result = await run(
            `INSERT INTO entrevistas (
                solicitudId, postulacionId, candidatoNombre, candidatoCorreo,
                evaluadorNombre, evaluadorCorreo, cargo, fechaHora, duracionMinutos,
                proveedor, eventoExternoId, htmlLink, meetUrl, estado, participantesJson, creadoPor
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Agendada', ?, ?)`,
            [
                solicitudId ? Number(solicitudId) : null,
                postulacionId ? Number(postulacionId) : null,
                String(candidatoNombre).trim(),
                String(candidatoCorreo).trim(),
                String(evaluadorNombre).trim(),
                String(evaluadorCorreo).trim(),
                String(cargo).trim(),
                String(fechaHora).trim(),
                Number(duracionMinutos) || 30,
                proveedor,
                eventIdFinal,
                htmlLink,
                meetUrl,
                JSON.stringify(listaParticipantes),
                req.usuario?.nombre || 'Usuario interno'
            ]
        );

        const fechaSoloDia = String(fechaHora).split('T')[0];

        if (solicitudId) {
            const sol = await dataStore.obtenerSolicitudPorId(Number(solicitudId));
            if (sol) {
                const nuevoEstado = sol.estado === 'Pendiente' ? 'En proceso' : sol.estado;
                await dataStore.actualizarEvaluacionSolicitud(
                    sol.id,
                    {
                        estado: nuevoEstado,
                        fechaEvaluacion: fechaSoloDia,
                        responsable: evaluadorNombre || sol.responsable
                    },
                    req.usuario
                );
                await dataStore.agregarEntradaBitacora({
                    solicitudId: sol.id,
                    accion: 'Entrevista agendada',
                    estadoAnterior: sol.estado,
                    estadoNuevo: nuevoEstado,
                    detalle: `Entrevista (${proveedor}) para ${fechaHora}. Enlace: ${meetUrl || 'N/A'}`,
                    autorNombre: req.usuario?.nombre || 'Usuario interno',
                    autorRol: req.usuario?.rol || ''
                });
            }
        }

        let notificacionEmail = null;
        if (enviarCorreo) {
            notificacionEmail = await emailService.enviarInvitacionEntrevista({
                nombre: String(candidatoNombre).trim(),
                correo: String(candidatoCorreo).trim(),
                cargo: String(cargo).trim(),
                fechaHora: String(fechaHora).replace('T', ' '),
                enlaceMeet: meetUrl,
                plataforma: proveedor === 'teams' ? 'Microsoft Teams' : 'Google Meet',
                evaluador: String(evaluadorNombre).trim(),
                solicitudId: solicitudId ? Number(solicitudId) : null
            });
        }

        const creada = await get('SELECT * FROM entrevistas WHERE id = ?', [result.id]);
        return res.status(201).json({
            mensaje: 'Reserva de entrevista registrada exitosamente en base de datos.',
            entrevista: { ...creada, participantes: listaParticipantes },
            notificacionEmail
        });
    } catch (error) {
        next(error);
    }
}

async function reprogramar(req, res, next) {
    try {
        const { id } = req.params;
        const existente = await get('SELECT * FROM entrevistas WHERE id = ?', [id]);
        if (!existente) {
            return res.status(404).json({
                error: `No se encontró la reserva de entrevista con ID ${id}`,
                codigo: 'ENTREVISTA_NO_ENCONTRADA'
            });
        }

        const {
            fechaHora,
            evaluadorNombre = existente.evaluadorNombre,
            evaluadorCorreo = existente.evaluadorCorreo,
            eventoExternoId = existente.eventoExternoId,
            htmlLink = existente.htmlLink,
            meetUrl = existente.meetUrl,
            participantes,
            motivo = '',
            enviarCorreo = true
        } = req.body;

        if (!fechaHora || !String(fechaHora).trim()) {
            return res.status(400).json({
                error: 'Debe indicar la nueva fecha y hora para reprogramar la entrevista.',
                codigo: 'FECHA_REQUERIDA'
            });
        }

        let actuales = [];
        try { actuales = JSON.parse(existente.participantesJson || '[]'); } catch { actuales = []; }
        const listaParticipantes = normalizarParticipantes(
            participantes || actuales,
            existente.candidatoCorreo,
            evaluadorCorreo
        );

        await run(
            `UPDATE entrevistas
             SET fechaHora = ?, evaluadorNombre = ?, evaluadorCorreo = ?, eventoExternoId = ?,
                 htmlLink = ?, meetUrl = ?, participantesJson = ?, estado = 'Reprogramada',
                 actualizadoEn = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [
                String(fechaHora).trim(),
                String(evaluadorNombre).trim(),
                String(evaluadorCorreo).trim(),
                eventoExternoId,
                htmlLink,
                meetUrl,
                JSON.stringify(listaParticipantes),
                id
            ]
        );

        if (existente.solicitudId) {
            const fechaSoloDia = String(fechaHora).split('T')[0];
            await dataStore.actualizarEvaluacionSolicitud(
                existente.solicitudId,
                { fechaEvaluacion: fechaSoloDia, responsable: evaluadorNombre },
                req.usuario
            );
            await dataStore.agregarEntradaBitacora({
                solicitudId: existente.solicitudId,
                accion: 'Entrevista reprogramada',
                detalle: `Reprogramada de ${existente.fechaHora} a ${fechaHora}${motivo ? ` (${motivo})` : ''}`,
                autorNombre: req.usuario?.nombre || 'Usuario interno',
                autorRol: req.usuario?.rol || ''
            });
        }

        let notificacionEmail = null;
        if (enviarCorreo) {
            notificacionEmail = await emailService.enviarInvitacionEntrevista({
                nombre: existente.candidatoNombre,
                correo: existente.candidatoCorreo,
                cargo: existente.cargo,
                fechaHora: String(fechaHora).replace('T', ' '),
                enlaceMeet: meetUrl,
                plataforma: existente.proveedor === 'teams' ? 'Microsoft Teams' : 'Google Meet',
                evaluador: evaluadorNombre,
                esReprogramacion: true,
                solicitudId: existente.solicitudId
            });
        }

        const actualizada = await get('SELECT * FROM entrevistas WHERE id = ?', [id]);
        return res.json({
            mensaje: 'Entrevista reprogramada manteniendo la consistencia de los datos.',
            entrevista: { ...actualizada, participantes: listaParticipantes },
            notificacionEmail
        });
    } catch (error) {
        next(error);
    }
}

async function cambiarEstado(req, res, next) {
    try {
        const { id } = req.params;
        const { estado } = req.body;
        const validos = ['Agendada', 'Reprogramada', 'Completada', 'Cancelada'];

        if (!estado || !validos.includes(estado)) {
            return res.status(400).json({
                error: `Estado de entrevista inválido. Debe ser uno de: ${validos.join(', ')}`,
                codigo: 'ESTADO_INVALIDO'
            });
        }

        const existente = await get('SELECT * FROM entrevistas WHERE id = ?', [id]);
        if (!existente) {
            return res.status(404).json({
                error: `No se encontró la reserva de entrevista con ID ${id}`,
                codigo: 'ENTREVISTA_NO_ENCONTRADA'
            });
        }

        await run(
            'UPDATE entrevistas SET estado = ?, actualizadoEn = CURRENT_TIMESTAMP WHERE id = ?',
            [estado, id]
        );
        const actualizada = await get('SELECT * FROM entrevistas WHERE id = ?', [id]);
        return res.json(actualizada);
    } catch (error) {
        next(error);
    }
}

module.exports = { listar, crear, reprogramar, cambiarEstado };
