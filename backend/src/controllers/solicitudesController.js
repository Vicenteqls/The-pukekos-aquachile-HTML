const dataStore = require('../data/dataStore');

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
        const nueva = await dataStore.crearSolicitud(req.body);
        res.status(201).json(nueva);
    } catch (err) {
        next(err);
    }
}

async function actualizarEvaluacion(req, res, next) {
    try {
        const actualizada = await dataStore.actualizarEvaluacionSolicitud(Number(req.params.id), req.body);
        res.json(actualizada);
    } catch (err) {
        next(err);
    }
}

module.exports = { listar, crear, actualizarEvaluacion };