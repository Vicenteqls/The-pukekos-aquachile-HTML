const dataStore = require('../data/dataStore');

async function obtenerIndicadores(req, res, next) {
    try {
        const indicadores = await dataStore.obtenerResumenDashboard({
            responsable: req.query.responsable
        });
        res.json(indicadores);
    } catch (err) {
        next(err);
    }
}

module.exports = { obtenerIndicadores };