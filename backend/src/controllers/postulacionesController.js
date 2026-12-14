const path = require('path');
const fs = require('fs');
const { run, get, all } = require('../data/db');
const dataStore = require('../data/dataStore');
const emailService = require('../services/emailService');

async function crear(req, res, next) {
    try {
        const { ofertaId, nombre, correo, telefono } = req.body;

        if (!ofertaId || !nombre || !correo || !telefono) {
            if (req.file && fs.existsSync(req.file.path)) {
                try { fs.unlinkSync(req.file.path); } catch { void 0 }
            }
            return res.status(400).json({
                error: 'Faltan campos obligatorios: ofertaId, nombre, correo y teléfono.',
                codigo: 'CAMPOS_FALTANTES'
            });
        }

        if (!req.file) {
            return res.status(400).json({
                error: 'Debe adjuntar un archivo de currículum (CV) válido en formato PDF, DOCX, DOC o TXT (máximo 5MB).',
                codigo: 'CV_FALTANTE'
            });
        }

        const oferta = await get('SELECT * FROM ofertas WHERE id = ?', [Number(ofertaId)]);
        if (!oferta) {
            if (req.file && fs.existsSync(req.file.path)) {
                try { fs.unlinkSync(req.file.path); } catch { void 0 }
            }
            return res.status(404).json({
                error: `No existe la oferta laboral con ID ${ofertaId}.`,
                codigo: 'OFERTA_NO_ENCONTRADA'
            });
        }

        let candidato = await get('SELECT * FROM candidatos WHERE LOWER(correo) = LOWER(?)', [correo.trim()]);
        let candidatoId;

        if (candidato) {
            candidatoId = candidato.id;
            await run(
                `UPDATE candidatos SET nombre = ?, telefono = ?, cargoPostula = ?, familiaCargo = ? WHERE id = ?`,
                [nombre.trim(), telefono.trim(), oferta.cargo, oferta.categoriaFamilia, candidatoId]
            );
        } else {
            const resultCandidato = await run(
                `INSERT INTO candidatos (nombre, correo, telefono, cargoPostula, familiaCargo)
         VALUES (?, ?, ?, ?, ?)`,
                [nombre.trim(), correo.trim(), telefono.trim(), oferta.cargo, oferta.categoriaFamilia]
            );
            candidatoId = resultCandidato.id;
        }

        const slug = nombre
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]/gi, '_')
            .replace(/_+/g, '_')
            .slice(0, 25);

        const folderName = `${candidatoId}_${slug}_${Date.now()}`;
        const uploadsRoot = path.join(__dirname, '..', '..', 'uploads', 'postulantes');
        const targetFolder = path.join(uploadsRoot, folderName);

        await fs.promises.mkdir(targetFolder, { recursive: true });

        const cleanOriginalName = req.file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
        const targetFilePath = path.join(targetFolder, cleanOriginalName);

        await fs.promises.copyFile(req.file.path, targetFilePath);
        await fs.promises.unlink(req.file.path).catch(() => {});

        const relativeFolderPath = path.join('uploads', 'postulantes', folderName).replace(/\\/g, '/');
        const relativeFilePath = path.join('uploads', 'postulantes', folderName, cleanOriginalName).replace(/\\/g, '/');
        const fechaHoy = new Date().toISOString().split('T')[0];

        const resultPostulacion = await run(
            `INSERT INTO postulaciones (ofertaId, candidatoId, fechaPostulacion, estado, cvPath, cvOriginalName, cvFolder, notasIa)
       VALUES (?, ?, ?, 'Recibida', ?, ?, ?, '')`,
            [oferta.id, candidatoId, fechaHoy, relativeFilePath, req.file.originalname, relativeFolderPath]
        );

        const postulacionId = resultPostulacion.id;

        const resSolicitud = await run(
            `INSERT INTO solicitudes (candidatoId, postulacionId, cargo, familiaCargo, fechaSolicitud, fechaLimite, estado, responsable, fechaEvaluacion, resultadoEvaluacion, observaciones)
       VALUES (?, ?, ?, ?, ?, ?, 'Pendiente', 'Sin asignar', '', '', 'Postulación generada desde el Portal Público de Empleos.')`,
            [
                candidatoId,
                postulacionId,
                oferta.cargo,
                oferta.categoriaFamilia,
                fechaHoy,
                new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]
            ]
        );

        await dataStore.agregarEntradaBitacora({
            solicitudId: resSolicitud.id,
            accion: 'Creación',
            estadoNuevo: 'Pendiente',
            responsableNuevo: 'Sin asignar',
            detalle: `Postulación #${postulacionId} recibida desde Portal Público. Carpeta: ${folderName}`,
            autorNombre: nombre.trim(),
            autorRol: 'Postulante'
        }).catch(() => {});

        const postulacionCreada = await get(
            `SELECT p.*, o.cargo as ofertaCargo, c.nombre as candidatoNombre, c.correo as candidatoCorreo
       FROM postulaciones p
       JOIN ofertas o ON o.id = p.ofertaId
       JOIN candidatos c ON c.id = p.candidatoId
       WHERE p.id = ?`,
            [postulacionId]
        );

        let notificacionEmail = null;
        let notificacionAnalista = null;
        try {
            notificacionEmail = await emailService.enviarConfirmacionPostulacion({
                nombre: nombre.trim(),
                correo: correo.trim(),
                cargo: oferta.cargo,
                carpetaCodigo: folderName,
                postulacionId
            });
            notificacionAnalista = await emailService.enviarAvisoNuevaPostulacionAnalista({
                postulanteNombre: nombre.trim(),
                postulanteCorreo: correo.trim(),
                cargo: oferta.cargo,
                carpetaCodigo: folderName,
                postulacionId
            });
        } catch (errEmail) {
            console.warn('[Resend Warning]', errEmail.message);
        }

        return res.status(201).json({
            mensaje: 'Postulación y currículum vitae registrados exitosamente.',
            carpetaCodigo: folderName,
            postulacion: postulacionCreada,
            notificacionEmail,
            notificacionAnalista
        });
    } catch (error) {
        if (req.file && fs.existsSync(req.file.path)) {
            try { fs.unlinkSync(req.file.path); } catch { void 0 }
        }
        next(error);
    }
}

async function listar(req, res, next) {
    try {
        const { ofertaId, estado, busqueda } = req.query;

        let sql = `
      SELECT 
        p.*,
        o.cargo as ofertaCargo,
        o.categoriaFamilia as ofertaCategoria,
        o.ubicacion as ofertaUbicacion,
        c.nombre as candidatoNombre,
        c.correo as candidatoCorreo,
        c.telefono as candidatoTelefono,
        s.id as solicitudId,
        s.estado as solicitudEstado,
        s.responsable as solicitudResponsable
      FROM postulaciones p
      JOIN ofertas o ON o.id = p.ofertaId
      JOIN candidatos c ON c.id = p.candidatoId
      LEFT JOIN solicitudes s ON s.postulacionId = p.id
      WHERE 1=1
    `;
        const params = [];

        if (ofertaId) {
            sql += ' AND p.ofertaId = ?';
            params.push(Number(ofertaId));
        }

        if (estado) {
            sql += ' AND p.estado = ?';
            params.push(estado);
        }

        if (busqueda && busqueda.trim()) {
            sql += ' AND (LOWER(c.nombre) LIKE ? OR LOWER(c.correo) LIKE ? OR LOWER(o.cargo) LIKE ?)';
            const term = `%${busqueda.trim().toLowerCase()}%`;
            params.push(term, term, term);
        }

        sql += ' ORDER BY p.id DESC';

        const postulaciones = await all(sql, params);
        return res.json(postulaciones);
    } catch (error) {
        next(error);
    }
}

async function obtenerPorId(req, res, next) {
    try {
        const { id } = req.params;
        const postulacion = await get(
            `SELECT 
        p.*,
        o.cargo as ofertaCargo,
        o.categoriaFamilia as ofertaCategoria,
        o.ubicacion as ofertaUbicacion,
        o.requisitos as ofertaRequisitos,
        o.funcionesPrincipales as ofertaFunciones,
        c.nombre as candidatoNombre,
        c.correo as candidatoCorreo,
        c.telefono as candidatoTelefono,
        s.id as solicitudId,
        s.estado as solicitudEstado,
        s.responsable as solicitudResponsable
       FROM postulaciones p
       JOIN ofertas o ON o.id = p.ofertaId
       JOIN candidatos c ON c.id = p.candidatoId
       LEFT JOIN solicitudes s ON s.postulacionId = p.id
       WHERE p.id = ?`,
            [id]
        );

        if (!postulacion) {
            return res.status(404).json({
                error: `No se encontró la postulación con ID ${id}`,
                codigo: 'POSTULACION_NO_ENCONTRADA'
            });
        }

        return res.json(postulacion);
    } catch (error) {
        next(error);
    }
}

async function descargarCv(req, res, next) {
    try {
        const { id } = req.params;
        const postulacion = await get('SELECT * FROM postulaciones WHERE id = ?', [id]);

        if (!postulacion) {
            return res.status(404).json({
                error: `No se encontró la postulación con ID ${id}`,
                codigo: 'POSTULACION_NO_ENCONTRADA'
            });
        }

        const absoluteCvPath = path.isAbsolute(postulacion.cvPath)
            ? postulacion.cvPath
            : path.join(__dirname, '..', '..', postulacion.cvPath);

        if (!fs.existsSync(absoluteCvPath)) {
            return res.status(404).json({
                error: 'El archivo de currículum asociado no existe en el almacenamiento del servidor.',
                codigo: 'ARCHIVO_NO_ENCONTRADO'
            });
        }

        const downloadFileName = postulacion.cvOriginalName || path.basename(absoluteCvPath);
        return res.download(absoluteCvPath, downloadFileName);
    } catch (error) {
        next(error);
    }
}

async function cambiarEstado(req, res, next) {
    try {
        const { id } = req.params;
        const { estado } = req.body;

        const estadosValidos = ['Recibida', 'En revisión', 'En evaluación', 'Finalizada', 'Descartada'];
        if (!estado || !estadosValidos.includes(estado)) {
            return res.status(400).json({
                error: `Estado inválido. Debe ser uno de: ${estadosValidos.join(', ')}`,
                codigo: 'ESTADO_INVALIDO'
            });
        }

        const postulacionExistente = await get('SELECT * FROM postulaciones WHERE id = ?', [id]);
        if (!postulacionExistente) {
            return res.status(404).json({
                error: `No se encontró la postulación con ID ${id}`,
                codigo: 'POSTULACION_NO_ENCONTRADA'
            });
        }

        await run('UPDATE postulaciones SET estado = ? WHERE id = ?', [estado, id]);
        const actualizada = await get(
            `SELECT p.*, o.cargo as ofertaCargo, c.nombre as candidatoNombre, c.correo as candidatoCorreo
             FROM postulaciones p
             JOIN ofertas o ON o.id = p.ofertaId
             JOIN candidatos c ON c.id = p.candidatoId
             WHERE p.id = ?`,
            [id]
        );

        let notificacionEmail = null;
        if (actualizada?.candidatoCorreo && estado !== postulacionExistente.estado) {
            notificacionEmail = await emailService.enviarNotificacionCambioProceso({
                nombre: actualizada.candidatoNombre,
                correo: actualizada.candidatoCorreo,
                cargo: actualizada.ofertaCargo,
                estado,
                referenciaTipo: 'postulacion',
                referenciaId: Number(id)
            }).catch(() => null);
        }

        return res.json({ ...actualizada, notificacionEmail });
    } catch (error) {
        next(error);
    }
}

async function eliminar(req, res, next) {
    try {
        const { id } = req.params;
        const postulacion = await get('SELECT * FROM postulaciones WHERE id = ?', [id]);

        if (!postulacion) {
            return res.status(404).json({
                error: `No se encontró la postulación con ID ${id}`,
                codigo: 'POSTULACION_NO_ENCONTRADA'
            });
        }

        await run('DELETE FROM postulaciones WHERE id = ?', [id]);

        if (postulacion.cvFolder) {
            const folderPath = path.isAbsolute(postulacion.cvFolder)
                ? postulacion.cvFolder
                : path.join(__dirname, '..', '..', postulacion.cvFolder);
            if (fs.existsSync(folderPath)) {
                try {
                    fs.rmSync(folderPath, { recursive: true, force: true });
                } catch { void 0 }
            }
        }

        return res.json({ mensaje: `Postulación con ID ${id} eliminada con éxito` });
    } catch (error) {
        next(error);
    }
}

async function notificarEntrevista(req, res, next) {
    try {
        const { nombre, correo, cargo, fechaHora, enlaceMeet, plataforma, evaluador } = req.body;

        if (!nombre || !correo || !cargo || !fechaHora) {
            return res.status(400).json({
                error: 'Faltan datos obligatorios para notificar la entrevista (nombre, correo, cargo, fechaHora).',
                codigo: 'DATOS_INCOMPLETOS'
            });
        }

        const resultado = await emailService.enviarInvitacionEntrevista({
            nombre: String(nombre).trim(),
            correo: String(correo).trim(),
            cargo: String(cargo).trim(),
            fechaHora,
            enlaceMeet,
            plataforma: plataforma ? String(plataforma).trim() : undefined,
            evaluador
        });

        return res.json({
            mensaje: resultado.ok ? 'Notificación de entrevista procesada exitosamente.' : 'Aviso al notificar entrevista.',
            resultado
        });
    } catch (error) {
        next(error);
    }
}

async function listarArchivosCarpeta(req, res, next) {
    try {
        const { id } = req.params;
        const postulacion = await get(
            `SELECT p.*, c.nombre as candidatoNombre
             FROM postulaciones p
             JOIN candidatos c ON c.id = p.candidatoId
             WHERE p.id = ?`,
            [id]
        );
        if (!postulacion) {
            return res.status(404).json({
                error: `No se encontró la postulación con ID ${id}`,
                codigo: 'POSTULACION_NO_ENCONTRADA'
            });
        }

        const archivos = await all(
            'SELECT * FROM carpeta_archivos WHERE postulacionId = ? ORDER BY id DESC',
            [id]
        );

        return res.json({
            postulacionId: postulacion.id,
            carpetaCodigo: path.basename(postulacion.cvFolder || ''),
            cvFolder: postulacion.cvFolder,
            candidatoNombre: postulacion.candidatoNombre,
            cv: {
                nombreArchivo: postulacion.cvOriginalName,
                rutaArchivo: postulacion.cvPath
            },
            archivos
        });
    } catch (error) {
        next(error);
    }
}

async function subirArchivoCarpeta(req, res, next) {
    try {
        const { id } = req.params;
        const { tipo, contenidoTexto = '', transcripcionAutorizada = false } = req.body;
        const tiposValidos = ['informe_psicolaboral', 'transcripcion_entrevista', 'anotaciones'];

        if (!tipo || !tiposValidos.includes(tipo)) {
            if (req.file && fs.existsSync(req.file.path)) {
                try { fs.unlinkSync(req.file.path); } catch { void 0; }
            }
            return res.status(400).json({
                error: `Tipo de documento inválido. Debe ser: ${tiposValidos.join(', ')}`,
                codigo: 'TIPO_DOCUMENTO_INVALIDO'
            });
        }

        const autorizada = transcripcionAutorizada === true || transcripcionAutorizada === 'true' || transcripcionAutorizada === '1';
        if (tipo === 'transcripcion_entrevista' && !autorizada) {
            if (req.file && fs.existsSync(req.file.path)) {
                try { fs.unlinkSync(req.file.path); } catch { void 0; }
            }
            return res.status(400).json({
                error: 'El registro y almacenamiento de transcripción en tiempo real requiere autorización explícita del participante.',
                codigo: 'AUTORIZACION_TRANSCRIPCION_REQUERIDA'
            });
        }

        const postulacion = await get('SELECT * FROM postulaciones WHERE id = ?', [id]);
        if (!postulacion) {
            if (req.file && fs.existsSync(req.file.path)) {
                try { fs.unlinkSync(req.file.path); } catch { void 0; }
            }
            return res.status(404).json({
                error: `No se encontró la postulación con ID ${id}`,
                codigo: 'POSTULACION_NO_ENCONTRADA'
            });
        }

        if (!req.file && !String(contenidoTexto).trim()) {
            return res.status(400).json({
                error: 'Debe adjuntar un archivo o ingresar el contenido de texto del documento.',
                codigo: 'CONTENIDO_REQUERIDO'
            });
        }

        const targetFolder = path.isAbsolute(postulacion.cvFolder)
            ? postulacion.cvFolder
            : path.join(__dirname, '..', '..', postulacion.cvFolder);
        await fs.promises.mkdir(targetFolder, { recursive: true });

        let nombreFinal;
        let targetFilePath;

        if (req.file) {
            const safeName = req.file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
            nombreFinal = `${tipo}_${Date.now()}_${safeName}`;
            targetFilePath = path.join(targetFolder, nombreFinal);
            await fs.promises.copyFile(req.file.path, targetFilePath);
            await fs.promises.unlink(req.file.path).catch(() => {});
        } else {
            nombreFinal = `${tipo}_${Date.now()}.txt`;
            targetFilePath = path.join(targetFolder, nombreFinal);
            const encabezado = tipo === 'transcripcion_entrevista'
                ? `[TRANSCRIPCIÓN AUTORIZADA - ${new Date().toISOString()}]\n`
                : `[${tipo.toUpperCase()} - ${new Date().toISOString()}]\n`;
            await fs.promises.writeFile(targetFilePath, `${encabezado}${String(contenidoTexto).trim()}\n`, 'utf8');
        }

        const relativePath = path.join(postulacion.cvFolder, nombreFinal).replace(/\\/g, '/');
        const result = await run(
            `INSERT INTO carpeta_archivos (postulacionId, tipo, nombreArchivo, rutaArchivo, contenidoTexto, transcripcionAutorizada, subidoPor)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                Number(id),
                tipo,
                nombreFinal,
                relativePath,
                String(contenidoTexto || '').trim(),
                autorizada ? 1 : 0,
                req.usuario?.nombre || 'Usuario interno'
            ]
        );

        const archivoCreado = await get('SELECT * FROM carpeta_archivos WHERE id = ?', [result.id]);
        return res.status(201).json({
            mensaje: 'Documento almacenado en la carpeta privada del postulante.',
            archivo: archivoCreado
        });
    } catch (error) {
        if (req.file && fs.existsSync(req.file.path)) {
            try { fs.unlinkSync(req.file.path); } catch { void 0; }
        }
        next(error);
    }
}

async function descargarArchivoCarpeta(req, res, next) {
    try {
        const { id, archivoId } = req.params;
        const archivo = await get(
            'SELECT * FROM carpeta_archivos WHERE id = ? AND postulacionId = ?',
            [Number(archivoId), Number(id)]
        );
        if (!archivo) {
            return res.status(404).json({
                error: 'Documento no encontrado en la carpeta del postulante.',
                codigo: 'ARCHIVO_NO_ENCONTRADO'
            });
        }

        const absolutePath = path.isAbsolute(archivo.rutaArchivo)
            ? archivo.rutaArchivo
            : path.join(__dirname, '..', '..', archivo.rutaArchivo);

        if (!fs.existsSync(absolutePath)) {
            return res.status(404).json({
                error: 'El archivo físico no existe en el servidor.',
                codigo: 'ARCHIVO_NO_ENCONTRADO'
            });
        }

        return res.download(absolutePath, archivo.nombreArchivo);
    } catch (error) {
        next(error);
    }
}

async function historialNotificaciones(req, res, next) {
    try {
        const limit = req.query.limit ? Number(req.query.limit) : 50;
        const logs = await emailService.obtenerHistorialNotificaciones(limit);
        return res.json(logs);
    } catch (error) {
        next(error);
    }
}

module.exports = {
    crear,
    listar,
    obtenerPorId,
    descargarCv,
    cambiarEstado,
    eliminar,
    notificarEntrevista,
    listarArchivosCarpeta,
    subirArchivoCarpeta,
    descargarArchivoCarpeta,
    historialNotificaciones
};
