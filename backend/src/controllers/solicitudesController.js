const { get } = require('../data/db');
const dataStore = require('../data/dataStore');
const emailService = require('../services/emailService');

const ESTADOS_VALIDOS = ['Pendiente', 'En proceso', 'Finalizada'];

async function listar(req, res, next) {
    try {
        const solicitudes = await dataStore.obtenerSolicitudes();
        res.json(solicitudes);
    } catch (err) {
        next(err);
    }
}

async function crear(req, res, next) {
    try {
        const { candidatoId, cargo, familiaCargo, fechaSolicitud, responsable } = req.body;
        if (!candidatoId || !cargo || !familiaCargo || !fechaSolicitud || !responsable) {
            return res.status(400).json({ error: 'Faltan campos obligatorios para crear la solicitud' });
        }

        const nueva = await dataStore.crearSolicitud(req.body, req.usuario);

        if (responsable && responsable !== 'Sin asignar') {
            const cand = await get('SELECT nombre FROM candidatos WHERE id = ?', [Number(candidatoId)]);
            emailService.enviarNotificacionAsignacion({
                evaluadorNombre: responsable,
                candidatoNombre: cand?.nombre || 'Candidato',
                cargo,
                solicitudId: nueva.id
            }).catch(() => {});
        }

        res.status(201).json(nueva);
    } catch (err) {
        next(err);
    }
}

async function actualizarEvaluacion(req, res, next) {
    try {
        const id = Number(req.params.id);
        const actual = await dataStore.obtenerSolicitudPorId(id);
        if (!actual) {
            return res.status(404).json({ error: `No se encontró la solicitud con ID ${id}` });
        }

        const { estado, fechaEvaluacion, resultadoEvaluacion, responsable } = req.body;
        const estadoFinal = estado !== undefined ? estado : actual.estado;

        if (!ESTADOS_VALIDOS.includes(estadoFinal)) {
            return res.status(400).json({
                error: `Estado de solicitud inválido. Debe ser uno de: ${ESTADOS_VALIDOS.join(', ')}`
            });
        }

        if (estadoFinal === 'Finalizada') {
            const fechaFinal = fechaEvaluacion !== undefined ? fechaEvaluacion : actual.fechaEvaluacion;
            const resFinal = resultadoEvaluacion !== undefined ? resultadoEvaluacion : actual.resultadoEvaluacion;
            if (!fechaFinal || !String(resFinal || '').trim()) {
                return res.status(400).json({
                    error: 'Para finalizar una evaluación debe indicar la fecha de evaluación y el resultado general.'
                });
            }
        }

        const actualizada = await dataStore.actualizarEvaluacionSolicitud(id, req.body, req.usuario);

        const cand = await get('SELECT nombre, correo FROM candidatos WHERE id = ?', [actual.candidatoId]);
        if (responsable && responsable !== actual.responsable && responsable !== 'Sin asignar') {
            emailService.enviarNotificacionAsignacion({
                evaluadorNombre: responsable,
                candidatoNombre: cand?.nombre || 'Candidato',
                cargo: actual.cargo,
                solicitudId: id
            }).catch(() => {});
        }

        if (cand?.correo && estadoFinal !== actual.estado && ['En proceso', 'Finalizada'].includes(estadoFinal)) {
            emailService.enviarNotificacionCambioProceso({
                nombre: cand.nombre,
                correo: cand.correo,
                cargo: actual.cargo,
                estado: estadoFinal,
                resultado: actualizada.resultadoEvaluacion,
                referenciaTipo: 'solicitud',
                referenciaId: id
            }).catch(() => {});
        }

        res.json(actualizada);
    } catch (err) {
        next(err);
    }
}

async function obtenerBitacora(req, res, next) {
    try {
        const id = Number(req.params.id);
        const sol = await dataStore.obtenerSolicitudPorId(id);
        if (!sol) {
            return res.status(404).json({ error: `No se encontró la solicitud con ID ${id}` });
        }
        const bitacora = await dataStore.obtenerBitacoraSolicitud(id);
        res.json(bitacora);
    } catch (err) {
        next(err);
    }
}

async function agregarNotaBitacora(req, res, next) {
    try {
        const id = Number(req.params.id);
        const sol = await dataStore.obtenerSolicitudPorId(id);
        if (!sol) {
            return res.status(404).json({ error: `No se encontró la solicitud con ID ${id}` });
        }

        const { detalle, accion = 'Nota' } = req.body;
        if (!detalle || !String(detalle).trim()) {
            return res.status(400).json({ error: 'El detalle de la bitácora es obligatorio.' });
        }

        const entrada = await dataStore.agregarEntradaBitacora({
            solicitudId: id,
            accion,
            estadoAnterior: sol.estado,
            estadoNuevo: sol.estado,
            responsableAnterior: sol.responsable,
            responsableNuevo: sol.responsable,
            detalle: String(detalle).trim(),
            autorNombre: req.usuario?.nombre || 'Usuario interno',
            autorRol: req.usuario?.rol || ''
        });
        res.status(201).json(entrada);
    } catch (err) {
        next(err);
    }
}

module.exports = { listar, crear, actualizarEvaluacion, obtenerBitacora, agregarNotaBitacora };
