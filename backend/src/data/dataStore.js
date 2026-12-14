const { run, get, all } = require('./db');

function calcularFechaLimiteDefault(fechaSolicitud) {
    const base = fechaSolicitud ? new Date(`${fechaSolicitud}T00:00:00Z`) : new Date();
    if (Number.isNaN(base.getTime())) {
        return new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];
    }
    base.setUTCDate(base.getUTCDate() + 7);
    return base.toISOString().split('T')[0];
}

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

async function obtenerSolicitudPorId(id) {
    return await get('SELECT * FROM solicitudes WHERE id = ?', [id]);
}

async function agregarEntradaBitacora({
    solicitudId,
    accion,
    estadoAnterior = '',
    estadoNuevo = '',
    responsableAnterior = '',
    responsableNuevo = '',
    detalle = '',
    autorNombre = 'Sistema',
    autorRol = ''
}) {
    const result = await run(
        `INSERT INTO solicitud_bitacora (
            solicitudId, accion, estadoAnterior, estadoNuevo,
            responsableAnterior, responsableNuevo, detalle, autorNombre, autorRol
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            solicitudId,
            accion,
            estadoAnterior,
            estadoNuevo,
            responsableAnterior,
            responsableNuevo,
            detalle,
            autorNombre,
            autorRol
        ]
    );
    return await get('SELECT * FROM solicitud_bitacora WHERE id = ?', [result.id]);
}

async function obtenerBitacoraSolicitud(solicitudId) {
    return await all(
        'SELECT * FROM solicitud_bitacora WHERE solicitudId = ? ORDER BY id DESC',
        [solicitudId]
    );
}

async function crearSolicitud(
    { candidatoId, postulacionId = null, cargo, familiaCargo, fechaSolicitud, fechaLimite, responsable, observaciones },
    autor = {}
) {
    const limite = fechaLimite || calcularFechaLimiteDefault(fechaSolicitud);
    const result = await run(
        `INSERT INTO solicitudes (candidatoId, postulacionId, cargo, familiaCargo, fechaSolicitud, fechaLimite, estado, responsable, fechaEvaluacion, resultadoEvaluacion, observaciones)
     VALUES (?, ?, ?, ?, ?, ?, 'Pendiente', ?, '', '', ?)`,
        [candidatoId, postulacionId, cargo, familiaCargo, fechaSolicitud, limite, responsable, observaciones || '']
    );
    await agregarEntradaBitacora({
        solicitudId: result.id,
        accion: 'Creación',
        estadoAnterior: '',
        estadoNuevo: 'Pendiente',
        responsableNuevo: responsable,
        detalle: observaciones || 'Solicitud creada en el flujo de evaluación psicolaboral.',
        autorNombre: autor.nombre || 'Sistema',
        autorRol: autor.rol || ''
    });
    return await get('SELECT * FROM solicitudes WHERE id = ?', [result.id]);
}

async function actualizarEvaluacionSolicitud(id, datos = {}, autor = {}) {
    const actual = await get('SELECT * FROM solicitudes WHERE id = ?', [id]);
    if (!actual) return null;

    const estadoNuevo = datos.estado !== undefined ? datos.estado : actual.estado;
    const responsableNuevo = datos.responsable !== undefined ? datos.responsable : actual.responsable;
    const fechaEvaluacionNueva = datos.fechaEvaluacion !== undefined ? datos.fechaEvaluacion : actual.fechaEvaluacion;
    const resultadoNuevo = datos.resultadoEvaluacion !== undefined ? datos.resultadoEvaluacion : actual.resultadoEvaluacion;
    const observacionesNuevas = datos.observaciones !== undefined ? datos.observaciones : actual.observaciones;
    const fechaLimiteNueva = datos.fechaLimite !== undefined ? datos.fechaLimite : actual.fechaLimite;

    await run(
        `UPDATE solicitudes
     SET estado = ?, responsable = ?, fechaEvaluacion = ?, resultadoEvaluacion = ?, observaciones = ?, fechaLimite = ?
     WHERE id = ?`,
        [
            estadoNuevo,
            responsableNuevo || 'Sin asignar',
            fechaEvaluacionNueva || '',
            resultadoNuevo || '',
            observacionesNuevas || '',
            fechaLimiteNueva || '',
            id
        ]
    );

    const cambios = [];
    if (estadoNuevo !== actual.estado) {
        cambios.push(`Estado: ${actual.estado} → ${estadoNuevo}`);
    }
    if (responsableNuevo && responsableNuevo !== actual.responsable) {
        cambios.push(`Evaluador: ${actual.responsable || 'Sin asignar'} → ${responsableNuevo}`);
    }
    if (resultadoNuevo && resultadoNuevo !== actual.resultadoEvaluacion) {
        cambios.push(`Dictamen: ${resultadoNuevo}`);
    }
    if (observacionesNuevas && observacionesNuevas !== actual.observaciones) {
        cambios.push(`Obs: ${observacionesNuevas}`);
    }

    if (cambios.length > 0) {
        await agregarEntradaBitacora({
            solicitudId: id,
            accion: estadoNuevo !== actual.estado ? 'Cambio de estado' : 'Actualización',
            estadoAnterior: actual.estado,
            estadoNuevo,
            responsableAnterior: actual.responsable,
            responsableNuevo: responsableNuevo || actual.responsable,
            detalle: cambios.join(' | '),
            autorNombre: autor.nombre || 'Usuario interno',
            autorRol: autor.rol || ''
        });
    }

    return await get('SELECT * FROM solicitudes WHERE id = ?', [id]);
}

async function obtenerResumenDashboard(filtros = {}) {
    const hoy = new Date().toISOString().split('T')[0];
    const filtroResponsable = filtros.responsable && filtros.responsable !== 'Todos' ? filtros.responsable : null;

    const whereClause = filtroResponsable ? 'WHERE s.responsable = ?' : '';
    const params = filtroResponsable ? [filtroResponsable] : [];

    const resumen = await get(
        `
        SELECT
            (SELECT COUNT(*) FROM candidatos) as totalCandidatos,
            (SELECT COUNT(*) FROM postulaciones) as postulacionesTotales,
            (SELECT COUNT(*) FROM ofertas WHERE estado = 'Publicada') as ofertasPublicadas,
            (SELECT COUNT(*) FROM ofertas WHERE estado = 'Cerrada') as ofertasCerradas,
            (SELECT COUNT(*) FROM entrevistas WHERE estado IN ('Agendada', 'Reprogramada')) as entrevistasAgendadas,
            COUNT(CASE WHEN s.estado = 'Pendiente' THEN 1 END) as pendientes,
            COUNT(CASE WHEN s.estado = 'En proceso' THEN 1 END) as enProceso,
            COUNT(CASE WHEN s.estado = 'Finalizada' THEN 1 END) as finalizadas
        FROM solicitudes s
        ${whereClause}
    `,
        params
    );

    const todasSolicitudes = await all(
        `
        SELECT s.*, c.nombre as candidatoNombre
        FROM solicitudes s
        LEFT JOIN candidatos c ON c.id = s.candidatoId
        ${whereClause}
        ORDER BY s.fechaSolicitud ASC
    `,
        params
    );

    const listaAtrasados = [];
    const mapaCarga = new Map();
    const mapaFamilia = new Map();

    for (const s of todasSolicitudes) {
        const resp = s.responsable || 'Sin asignar';
        if (!mapaCarga.has(resp)) {
            mapaCarga.set(resp, {
                responsable: resp,
                total: 0,
                pendientes: 0,
                enProceso: 0,
                finalizadas: 0,
                atrasadas: 0
            });
        }
        const entry = mapaCarga.get(resp);
        entry.total += 1;
        if (s.estado === 'Pendiente') entry.pendientes += 1;
        else if (s.estado === 'En proceso') entry.enProceso += 1;
        else if (s.estado === 'Finalizada') entry.finalizadas += 1;

        const limite = s.fechaLimite || calcularFechaLimiteDefault(s.fechaSolicitud);
        const estaAtrasada = s.estado !== 'Finalizada' && limite < hoy;
        if (estaAtrasada) {
            entry.atrasadas += 1;
            const diasAtraso = Math.max(
                1,
                Math.floor((new Date(`${hoy}T00:00:00Z`) - new Date(`${limite}T00:00:00Z`)) / 86400000)
            );
            listaAtrasados.push({
                id: s.id,
                candidatoNombre: s.candidatoNombre || 'Candidato',
                cargo: s.cargo,
                responsable: resp,
                estado: s.estado,
                fechaSolicitud: s.fechaSolicitud,
                fechaLimite: limite,
                diasAtraso
            });
        }

        const fam = s.familiaCargo || 'Sin familia';
        mapaFamilia.set(fam, (mapaFamilia.get(fam) || 0) + 1);
    }

    const evaluadoresRows = await all(
        `SELECT DISTINCT responsable FROM solicitudes WHERE responsable IS NOT NULL AND responsable != '' ORDER BY responsable ASC`
    );

    return {
        totalCandidatos: resumen ? Number(resumen.totalCandidatos) : 0,
        postulacionesTotales: resumen ? Number(resumen.postulacionesTotales) : 0,
        ofertasPublicadas: resumen ? Number(resumen.ofertasPublicadas) : 0,
        ofertasCerradas: resumen ? Number(resumen.ofertasCerradas) : 0,
        entrevistasAgendadas: resumen ? Number(resumen.entrevistasAgendadas) : 0,
        pendientes: resumen ? Number(resumen.pendientes) : 0,
        enProceso: resumen ? Number(resumen.enProceso) : 0,
        finalizadas: resumen ? Number(resumen.finalizadas) : 0,
        casosAtrasados: listaAtrasados.length,
        listaAtrasados,
        cargaPorEvaluador: Array.from(mapaCarga.values()),
        porFamilia: Array.from(mapaFamilia.entries()).map(([familia, total]) => ({ familia, total })),
        evaluadoresDisponibles: evaluadoresRows.map((r) => r.responsable)
    };
}

module.exports = {
    obtenerCandidatos,
    crearCandidato,
    actualizarCandidato,
    obtenerSolicitudes,
    obtenerSolicitudPorId,
    crearSolicitud,
    actualizarEvaluacionSolicitud,
    agregarEntradaBitacora,
    obtenerBitacoraSolicitud,
    obtenerResumenDashboard
};
