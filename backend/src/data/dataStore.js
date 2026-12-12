const { run, get, all } = require('./db');

async function obtenerCandidatos() {
    return await all('SELECT * FROM candidatos ORDER BY id DESC');
}

async function crearCandidato({ nombre, correo, telefono, cargoPostula, familiaCargo }) {
    const result = await run(
        `INSERT INTO candidatos (nombre, correo, telefono, cargoPostula, familiaCargo)
     VALUES (?, ?, ?, ?, ?)`,
        [nombre, correo, telefono, cargoPostula, familiaCargo]
    );
    return await get('SELECT * FROM candidatos WHERE id = ?', [result.id]);
}

async function actualizarCandidato(id, { nombre, correo, telefono, cargoPostula, familiaCargo }) {
    await run(
        `UPDATE candidatos
     SET nombre = ?, correo = ?, telefono = ?, cargoPostula = ?, familiaCargo = ?
     WHERE id = ?`,
        [nombre, correo, telefono, cargoPostula, familiaCargo, id]
    );
    return await get('SELECT * FROM candidatos WHERE id = ?', [id]);
}

async function obtenerSolicitudes() {
    return await all('SELECT * FROM solicitudes ORDER BY id DESC');
}

async function crearSolicitud({ candidatoId, cargo, familiaCargo, fechaSolicitud, responsable, observaciones }) {
    const result = await run(
        `INSERT INTO solicitudes (candidatoId, cargo, familiaCargo, fechaSolicitud, estado, responsable, fechaEvaluacion, resultadoEvaluacion, observaciones)
     VALUES (?, ?, ?, ?, 'Pendiente', ?, '', '', ?)`,
        [candidatoId, cargo, familiaCargo, fechaSolicitud, responsable, observaciones || '']
    );
    return await get('SELECT * FROM solicitudes WHERE id = ?', [result.id]);
}

async function actualizarEvaluacionSolicitud(id, { estado, fechaEvaluacion, resultadoEvaluacion, observaciones }) {
    await run(
        `UPDATE solicitudes
     SET estado = ?, fechaEvaluacion = ?, resultadoEvaluacion = ?, observaciones = ?
     WHERE id = ?`,
        [estado, fechaEvaluacion || '', resultadoEvaluacion || '', observaciones || '', id]
    );
    return await get('SELECT * FROM solicitudes WHERE id = ?', [id]);
}

async function obtenerResumenDashboard() {
    const resumen = await get(`
        SELECT 
            (SELECT COUNT(*) FROM candidatos) as totalCandidatos,
            COUNT(CASE WHEN estado = 'Pendiente' THEN 1 END) as pendientes,
            COUNT(CASE WHEN estado = 'En proceso' THEN 1 END) as enProceso,
            COUNT(CASE WHEN estado = 'Finalizada' THEN 1 END) as finalizadas
        FROM solicitudes
    `);

    return {
        totalCandidatos: resumen ? Number(resumen.totalCandidatos) : 0,
        pendientes: resumen ? Number(resumen.pendientes) : 0,
        enProceso: resumen ? Number(resumen.enProceso) : 0,
        finalizadas: resumen ? Number(resumen.finalizadas) : 0
    };
}

module.exports = {
    obtenerCandidatos,
    crearCandidato,
    actualizarCandidato,
    obtenerSolicitudes,
    crearSolicitud,
    actualizarEvaluacionSolicitud,
    obtenerResumenDashboard
};