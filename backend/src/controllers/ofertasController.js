const { run, get, all } = require('../data/db');

const OFERTA_CON_POSTULACIONES_SQL = `
  SELECT o.*, COALESCE(pc.totalPostulaciones, 0) as totalPostulaciones
  FROM ofertas o
  LEFT JOIN (
    SELECT ofertaId, COUNT(*) as totalPostulaciones
    FROM postulaciones
    GROUP BY ofertaId
  ) pc ON pc.ofertaId = o.id
`;

function campoTexto(nuevo, actual) {
    return nuevo !== undefined ? String(nuevo).trim() : actual;
}

async function listar(req, res, next) {
    try {
        const { busqueda, categoria, modalidad, estado } = req.query;

        let sql = `${OFERTA_CON_POSTULACIONES_SQL} WHERE 1=1`;
        const params = [];

        if (!req.usuario) {
            sql += " AND o.estado = 'Publicada'";
        } else if (estado) {
            sql += ' AND o.estado = ?';
            params.push(estado);
        }

        if (categoria && categoria !== 'Todas') {
            sql += ' AND o.categoriaFamilia = ?';
            params.push(categoria);
        }

        if (modalidad && modalidad !== 'Todas') {
            sql += ' AND o.modalidad = ?';
            params.push(modalidad);
        }

        if (busqueda && busqueda.trim()) {
            sql += ' AND (LOWER(o.cargo) LIKE ? OR LOWER(o.descripcion) LIKE ? OR LOWER(o.requisitos) LIKE ? OR LOWER(o.ubicacion) LIKE ?)';
            const term = `%${busqueda.trim().toLowerCase()}%`;
            params.push(term, term, term, term);
        }

        sql += ' ORDER BY o.id DESC';

        const ofertas = await all(sql, params);
        return res.json(ofertas);
    } catch (error) {
        next(error);
    }
}

async function obtenerPorId(req, res, next) {
    try {
        const { id } = req.params;
        const oferta = await get(`${OFERTA_CON_POSTULACIONES_SQL} WHERE o.id = ?`, [id]);

        if (!oferta || (!req.usuario && oferta.estado !== 'Publicada')) {
            return res.status(404).json({
                error: `No se encontró la oferta laboral con ID ${id}`,
                codigo: 'OFERTA_NO_ENCONTRADA'
            });
        }

        return res.json(oferta);
    } catch (error) {
        next(error);
    }
}

async function crear(req, res, next) {
    try {
        const {
            cargo,
            categoriaFamilia,
            ubicacion,
            modalidad,
            fechaPublicacion,
            cupos,
            descripcion,
            funcionesPrincipales,
            requisitos,
            beneficios,
            rangoSalarial,
            estado = 'Publicada'
        } = req.body;

        if (!cargo || !categoriaFamilia || !ubicacion || !modalidad || !descripcion || !requisitos) {
            return res.status(400).json({
                error: 'Faltan campos obligatorios: cargo, categoriaFamilia, ubicacion, modalidad, descripcion y requisitos son requeridos.',
                codigo: 'CAMPOS_FALTANTES'
            });
        }

        const fechaPub = fechaPublicacion || new Date().toISOString().split('T')[0];
        const cuposVal = Number(cupos) > 0 ? Number(cupos) : 1;

        const result = await run(
            `INSERT INTO ofertas (cargo, categoriaFamilia, ubicacion, modalidad, fechaPublicacion, cupos, descripcion, funcionesPrincipales, requisitos, beneficios, rangoSalarial, estado)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                cargo.trim(),
                categoriaFamilia.trim(),
                ubicacion.trim(),
                modalidad.trim(),
                fechaPub,
                cuposVal,
                descripcion.trim(),
                (funcionesPrincipales || '').trim(),
                requisitos.trim(),
                (beneficios || '').trim(),
                (rangoSalarial || 'A convenir').trim(),
                estado
            ]
        );

        const nueva = await get('SELECT * FROM ofertas WHERE id = ?', [result.id]);
        return res.status(201).json(nueva);
    } catch (error) {
        next(error);
    }
}

async function actualizar(req, res, next) {
    try {
        const { id } = req.params;
        const ofertaExistente = await get('SELECT * FROM ofertas WHERE id = ?', [id]);

        if (!ofertaExistente) {
            return res.status(404).json({
                error: `No se encontró la oferta laboral con ID ${id}`,
                codigo: 'OFERTA_NO_ENCONTRADA'
            });
        }

        const {
            cargo,
            categoriaFamilia,
            ubicacion,
            modalidad,
            fechaPublicacion,
            cupos,
            descripcion,
            funcionesPrincipales,
            requisitos,
            beneficios,
            rangoSalarial,
            estado
        } = req.body;

        await run(
            `UPDATE ofertas
       SET cargo = ?, categoriaFamilia = ?, ubicacion = ?, modalidad = ?, fechaPublicacion = ?, cupos = ?, descripcion = ?, funcionesPrincipales = ?, requisitos = ?, beneficios = ?, rangoSalarial = ?, estado = ?
       WHERE id = ?`,
            [
                campoTexto(cargo, ofertaExistente.cargo),
                campoTexto(categoriaFamilia, ofertaExistente.categoriaFamilia),
                campoTexto(ubicacion, ofertaExistente.ubicacion),
                campoTexto(modalidad, ofertaExistente.modalidad),
                fechaPublicacion !== undefined ? fechaPublicacion : ofertaExistente.fechaPublicacion,
                cupos !== undefined ? Number(cupos) : ofertaExistente.cupos,
                campoTexto(descripcion, ofertaExistente.descripcion),
                campoTexto(funcionesPrincipales, ofertaExistente.funcionesPrincipales),
                campoTexto(requisitos, ofertaExistente.requisitos),
                campoTexto(beneficios, ofertaExistente.beneficios),
                campoTexto(rangoSalarial, ofertaExistente.rangoSalarial),
                estado !== undefined ? estado : ofertaExistente.estado,
                id
            ]
        );

        const actualizada = await get('SELECT * FROM ofertas WHERE id = ?', [id]);
        return res.json(actualizada);
    } catch (error) {
        next(error);
    }
}

async function cambiarEstado(req, res, next) {
    try {
        const { id } = req.params;
        const { estado, motivoCierre = '' } = req.body;

        const estadosValidos = ['Publicada', 'Borrador', 'Despublicada', 'Cerrada'];
        if (!estado || !estadosValidos.includes(estado)) {
            return res.status(400).json({
                error: `Estado inválido. Debe ser uno de: ${estadosValidos.join(', ')}`,
                codigo: 'ESTADO_INVALIDO'
            });
        }

        const ofertaExistente = await get('SELECT id FROM ofertas WHERE id = ?', [id]);
        if (!ofertaExistente) {
            return res.status(404).json({
                error: `No se encontró la oferta laboral con ID ${id}`,
                codigo: 'OFERTA_NO_ENCONTRADA'
            });
        }

        const motivo = estado === 'Cerrada' ? String(motivoCierre || 'Cierre administrativo o por cupos cubiertos').trim() : '';
        await run('UPDATE ofertas SET estado = ?, motivoCierre = ? WHERE id = ?', [estado, motivo, id]);
        const actualizada = await get('SELECT * FROM ofertas WHERE id = ?', [id]);
        return res.json(actualizada);
    } catch (error) {
        next(error);
    }
}

async function eliminar(req, res, next) {
    try {
        const { id } = req.params;
        const ofertaExistente = await get('SELECT id FROM ofertas WHERE id = ?', [id]);

        if (!ofertaExistente) {
            return res.status(404).json({
                error: `No se encontró la oferta laboral con ID ${id}`,
                codigo: 'OFERTA_NO_ENCONTRADA'
            });
        }

        await run('DELETE FROM ofertas WHERE id = ?', [id]);
        return res.json({ mensaje: `Oferta laboral con ID ${id} eliminada con éxito` });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    listar,
    obtenerPorId,
    crear,
    actualizar,
    cambiarEstado,
    eliminar
};
