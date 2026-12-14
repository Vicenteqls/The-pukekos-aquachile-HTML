const dataStore = require('../data/dataStore');

async function listar(req, res, next) {
    try {
        const candidatos = await dataStore.obtenerCandidatos();
        res.json(candidatos);
    } catch (err) {
        next(err);
    }
}

async function crear(req, res, next) {
    try {
        const { nombre, correo, telefono, cargoPostula, familiaCargo } = req.body;
        if (!nombre || !correo || !telefono || !cargoPostula || !familiaCargo) {
            return res.status(400).json({ error: 'Todos los campos del candidato son obligatorios' });
        }
        const nuevo = await dataStore.crearCandidato(req.body);
        res.status(201).json(nuevo);
    } catch (err) {
        next(err);
    }
}

async function actualizar(req, res, next) {
    try {
        const actualizado = await dataStore.actualizarCandidato(Number(req.params.id), req.body);
        res.json(actualizado);
    } catch (err) {
        next(err);
    }
}

module.exports = { listar, crear, actualizar };