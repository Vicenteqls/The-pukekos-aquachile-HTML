const path = require('path');
const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');
const {
    usuariosIniciales,
    ofertasIniciales,
    candidatosIniciales,
    postulacionesIniciales,
    solicitudesIniciales
} = require('./seedData');

const dbPath = process.env.DB_FILE || path.join(__dirname, 'aquachile.sqlite');
const db = new DatabaseSync(dbPath);

const stmtCache = new Map();

function getStatement(sql) {
    let stmt = stmtCache.get(sql);
    if (!stmt) {
        stmt = db.prepare(sql);
        if (stmtCache.size >= 200) {
            const firstKey = stmtCache.keys().next().value;
            stmtCache.delete(firstKey);
        }
        stmtCache.set(sql, stmt);
    }
    return stmt;
}

async function run(sql, params = []) {
    const stmt = getStatement(sql);
    const result = stmt.run(...params);
    return {
        id: Number(result.lastInsertRowid),
        changes: Number(result.changes)
    };
}

async function get(sql, params = []) {
    const stmt = getStatement(sql);
    return stmt.get(...params);
}

async function all(sql, params = []) {
    const stmt = getStatement(sql);
    return stmt.all(...params);
}

async function initDb() {
    db.exec('PRAGMA foreign_keys = ON');
    db.exec('PRAGMA journal_mode = WAL');
    db.exec('PRAGMA synchronous = NORMAL');
    db.exec('PRAGMA cache_size = -64000');
    db.exec('PRAGMA temp_store = MEMORY');
    db.exec('PRAGMA busy_timeout = 5000');

    db.exec(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      correo TEXT UNIQUE NOT NULL,
      claveHash TEXT NOT NULL,
      rol TEXT NOT NULL,
      creadoEn TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

    db.exec(`
    CREATE TABLE IF NOT EXISTS ofertas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cargo TEXT NOT NULL,
      categoriaFamilia TEXT NOT NULL,
      ubicacion TEXT NOT NULL,
      modalidad TEXT NOT NULL,
      fechaPublicacion TEXT NOT NULL,
      cupos INTEGER NOT NULL DEFAULT 1,
      descripcion TEXT NOT NULL,
      funcionesPrincipales TEXT NOT NULL,
      requisitos TEXT NOT NULL,
      beneficios TEXT NOT NULL,
      rangoSalarial TEXT NOT NULL,
      estado TEXT NOT NULL DEFAULT 'Publicada',
      creadoEn TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

    db.exec(`
    CREATE TABLE IF NOT EXISTS candidatos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      correo TEXT NOT NULL,
      telefono TEXT NOT NULL,
      cargoPostula TEXT NOT NULL,
      familiaCargo TEXT NOT NULL
    )
  `);

    db.exec(`
    CREATE TABLE IF NOT EXISTS postulaciones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ofertaId INTEGER NOT NULL,
      candidatoId INTEGER NOT NULL,
      fechaPostulacion TEXT NOT NULL,
      estado TEXT NOT NULL DEFAULT 'Recibida',
      cvPath TEXT NOT NULL,
      cvOriginalName TEXT NOT NULL,
      cvFolder TEXT NOT NULL,
      adecuacionPuntaje INTEGER DEFAULT NULL,
      notasIa TEXT DEFAULT '',
      creadoEn TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (ofertaId) REFERENCES ofertas(id) ON DELETE CASCADE,
      FOREIGN KEY (candidatoId) REFERENCES candidatos(id) ON DELETE CASCADE
    )
  `);

    db.exec(`
    CREATE TABLE IF NOT EXISTS solicitudes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      candidatoId INTEGER NOT NULL,
      postulacionId INTEGER DEFAULT NULL,
      cargo TEXT NOT NULL,
      familiaCargo TEXT NOT NULL,
      fechaSolicitud TEXT NOT NULL,
      fechaLimite TEXT DEFAULT '',
      estado TEXT NOT NULL DEFAULT 'Pendiente',
      responsable TEXT NOT NULL,
      fechaEvaluacion TEXT DEFAULT '',
      resultadoEvaluacion TEXT DEFAULT '',
      observaciones TEXT DEFAULT '',
      FOREIGN KEY (candidatoId) REFERENCES candidatos(id) ON DELETE CASCADE,
      FOREIGN KEY (postulacionId) REFERENCES postulaciones(id) ON DELETE SET NULL
    )
  `);

    db.exec(`
    CREATE TABLE IF NOT EXISTS entrevistas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      solicitudId INTEGER DEFAULT NULL,
      postulacionId INTEGER DEFAULT NULL,
      candidatoNombre TEXT NOT NULL,
      candidatoCorreo TEXT NOT NULL,
      evaluadorNombre TEXT DEFAULT '',
      evaluadorCorreo TEXT DEFAULT '',
      cargo TEXT NOT NULL,
      fechaHora TEXT NOT NULL,
      duracionMinutos INTEGER NOT NULL DEFAULT 30,
      proveedor TEXT NOT NULL DEFAULT 'google_calendar',
      eventoExternoId TEXT DEFAULT '',
      htmlLink TEXT DEFAULT '',
      meetUrl TEXT DEFAULT '',
      estado TEXT NOT NULL DEFAULT 'Agendada',
      participantesJson TEXT DEFAULT '[]',
      creadoPor TEXT DEFAULT '',
      creadoEn TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      actualizadoEn TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (solicitudId) REFERENCES solicitudes(id) ON DELETE SET NULL,
      FOREIGN KEY (postulacionId) REFERENCES postulaciones(id) ON DELETE SET NULL
    )
  `);

    db.exec(`
    CREATE TABLE IF NOT EXISTS solicitud_bitacora (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      solicitudId INTEGER NOT NULL,
      accion TEXT NOT NULL,
      estadoAnterior TEXT DEFAULT '',
      estadoNuevo TEXT DEFAULT '',
      responsableAnterior TEXT DEFAULT '',
      responsableNuevo TEXT DEFAULT '',
      detalle TEXT DEFAULT '',
      autorNombre TEXT DEFAULT '',
      autorRol TEXT DEFAULT '',
      creadoEn TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (solicitudId) REFERENCES solicitudes(id) ON DELETE CASCADE
    )
  `);

    db.exec(`
    CREATE TABLE IF NOT EXISTS carpeta_archivos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      postulacionId INTEGER NOT NULL,
      tipo TEXT NOT NULL,
      nombreArchivo TEXT NOT NULL,
      rutaArchivo TEXT NOT NULL,
      contenidoTexto TEXT DEFAULT '',
      transcripcionAutorizada INTEGER NOT NULL DEFAULT 0,
      subidoPor TEXT DEFAULT '',
      creadoEn TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (postulacionId) REFERENCES postulaciones(id) ON DELETE CASCADE
    )
  `);

    db.exec(`
    CREATE TABLE IF NOT EXISTS notificaciones_email (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tipo TEXT NOT NULL,
      destinatarioOriginal TEXT NOT NULL,
      destinatarioReal TEXT NOT NULL,
      asunto TEXT NOT NULL,
      estadoEnvio TEXT NOT NULL,
      resendId TEXT DEFAULT '',
      errorMensaje TEXT DEFAULT '',
      referenciaTipo TEXT DEFAULT '',
      referenciaId INTEGER DEFAULT NULL,
      creadoEn TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

    // Migraciones no destructivas para bases SQLite existentes
    try { db.exec("ALTER TABLE ofertas ADD COLUMN motivoCierre TEXT DEFAULT ''"); } catch { void 0 }
    try { db.exec("ALTER TABLE solicitudes ADD COLUMN fechaLimite TEXT DEFAULT ''"); } catch { void 0 }

    db.exec(`
      CREATE INDEX IF NOT EXISTS idx_postulaciones_ofertaId ON postulaciones(ofertaId);
      CREATE INDEX IF NOT EXISTS idx_postulaciones_candidatoId ON postulaciones(candidatoId);
      CREATE INDEX IF NOT EXISTS idx_postulaciones_estado ON postulaciones(estado);
      CREATE INDEX IF NOT EXISTS idx_solicitudes_candidatoId ON solicitudes(candidatoId);
      CREATE INDEX IF NOT EXISTS idx_solicitudes_postulacionId ON solicitudes(postulacionId);
      CREATE INDEX IF NOT EXISTS idx_solicitudes_estado ON solicitudes(estado);
      CREATE INDEX IF NOT EXISTS idx_ofertas_estado ON ofertas(estado);
      CREATE INDEX IF NOT EXISTS idx_ofertas_categoria ON ofertas(categoriaFamilia);
      CREATE INDEX IF NOT EXISTS idx_candidatos_correo ON candidatos(correo);
      CREATE INDEX IF NOT EXISTS idx_entrevistas_solicitudId ON entrevistas(solicitudId);
      CREATE INDEX IF NOT EXISTS idx_bitacora_solicitudId ON solicitud_bitacora(solicitudId);
      CREATE INDEX IF NOT EXISTS idx_carpeta_postulacionId ON carpeta_archivos(postulacionId);
      CREATE INDEX IF NOT EXISTS idx_notificaciones_tipo ON notificaciones_email(tipo);
    `);

    const countUsuarios = await get('SELECT COUNT(*) as total FROM usuarios');
    if (countUsuarios && countUsuarios.total === 0) {
        for (const u of usuariosIniciales) {
            await run(
                `INSERT INTO usuarios (id, nombre, correo, claveHash, rol) VALUES (?, ?, ?, ?, ?)`,
                [u.id, u.nombre, u.correo, u.claveHash, u.rol]
            );
        }
    }

    const countOfertas = await get('SELECT COUNT(*) as total FROM ofertas');
    if (countOfertas && countOfertas.total === 0) {
        for (const o of ofertasIniciales) {
            await run(
                `INSERT INTO ofertas (id, cargo, categoriaFamilia, ubicacion, modalidad, fechaPublicacion, cupos, descripcion, funcionesPrincipales, requisitos, beneficios, rangoSalarial, estado)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    o.id,
                    o.cargo,
                    o.categoriaFamilia,
                    o.ubicacion,
                    o.modalidad,
                    o.fechaPublicacion,
                    o.cupos,
                    o.descripcion,
                    o.funcionesPrincipales,
                    o.requisitos,
                    o.beneficios,
                    o.rangoSalarial,
                    o.estado
                ]
            );
        }
    }

    const countCandidatos = await get('SELECT COUNT(*) as total FROM candidatos');
    if (countCandidatos && countCandidatos.total === 0) {
        for (const c of candidatosIniciales) {
            await run(
                `INSERT INTO candidatos (id, nombre, correo, telefono, cargoPostula, familiaCargo)
         VALUES (?, ?, ?, ?, ?, ?)`,
                [c.id, c.nombre, c.correo, c.telefono, c.cargoPostula, c.familiaCargo]
            );
        }
    }

    const countPostulaciones = await get('SELECT COUNT(*) as total FROM postulaciones');
    if (countPostulaciones && countPostulaciones.total === 0) {
        const uploadsRoot = path.join(__dirname, '..', '..', 'uploads', 'postulantes');
        if (!fs.existsSync(uploadsRoot)) {
            fs.mkdirSync(uploadsRoot, { recursive: true });
        }

        for (const p of postulacionesIniciales) {
            const folderPath = path.join(__dirname, '..', '..', p.cvFolder);
            if (!fs.existsSync(folderPath)) {
                fs.mkdirSync(folderPath, { recursive: true });
            }
            const fullCvPath = path.join(__dirname, '..', '..', p.cvPath);
            if (!fs.existsSync(fullCvPath)) {
                fs.writeFileSync(
                    fullCvPath,
                    `Curriculum Vitae Demostrativo - AquaChile MVP\nPostulante ID: ${p.candidatoId}\nArchivo: ${p.cvOriginalName}\nFecha: ${p.fechaPostulacion}\n`
                );
            }

            await run(
                `INSERT INTO postulaciones (id, ofertaId, candidatoId, fechaPostulacion, estado, cvPath, cvOriginalName, cvFolder, adecuacionPuntaje, notasIa)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    p.id,
                    p.ofertaId,
                    p.candidatoId,
                    p.fechaPostulacion,
                    p.estado,
                    p.cvPath,
                    p.cvOriginalName,
                    p.cvFolder,
                    p.adecuacionPuntaje,
                    p.notasIa
                ]
            );
        }
    }

    const countSolicitudes = await get('SELECT COUNT(*) as total FROM solicitudes');
    if (countSolicitudes && countSolicitudes.total === 0) {
        for (const s of solicitudesIniciales) {
            await run(
                `INSERT INTO solicitudes (id, candidatoId, postulacionId, cargo, familiaCargo, fechaSolicitud, fechaLimite, estado, responsable, fechaEvaluacion, resultadoEvaluacion, observaciones)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    s.id,
                    s.candidatoId,
                    s.postulacionId,
                    s.cargo,
                    s.familiaCargo,
                    s.fechaSolicitud,
                    s.fechaLimite || '',
                    s.estado,
                    s.responsable,
                    s.fechaEvaluacion,
                    s.resultadoEvaluacion,
                    s.observaciones
                ]
            );
        }
    }

    const countBitacora = await get('SELECT COUNT(*) as total FROM solicitud_bitacora');
    if (countBitacora && countBitacora.total === 0) {
        const bitacorasSeed = [
            {
                solicitudId: 101,
                accion: 'Creación',
                estadoAnterior: '',
                estadoNuevo: 'Pendiente',
                responsableNuevo: 'Ps. Camila Vargas (Evaluadora Senior)',
                detalle: 'Solicitud generada automáticamente desde postulación #1.',
                autorNombre: 'Camila Rojas',
                autorRol: 'Analista de Reclutamiento'
            },
            {
                solicitudId: 101,
                accion: 'Evaluación',
                estadoAnterior: 'En proceso',
                estadoNuevo: 'Finalizada',
                responsableNuevo: 'Ps. Camila Vargas (Evaluadora Senior)',
                detalle: 'Dictamen registrado: Recomendable.',
                autorNombre: 'Andrés Muñoz',
                autorRol: 'Profesional Evaluador'
            },
            {
                solicitudId: 102,
                accion: 'Cambio de estado',
                estadoAnterior: 'Pendiente',
                estadoNuevo: 'En proceso',
                responsableNuevo: 'Ps. Valentina Soto (Selección Sur)',
                detalle: 'Entrevista por competencias realizada; pendiente informe final.',
                autorNombre: 'Andrés Muñoz',
                autorRol: 'Profesional Evaluador'
            },
            {
                solicitudId: 103,
                accion: 'Creación',
                estadoAnterior: '',
                estadoNuevo: 'Pendiente',
                responsableNuevo: 'Ps. Rodrigo Muñoz (Evaluador Externo)',
                detalle: 'Candidato citado para evaluación psicolaboral.',
                autorNombre: 'Camila Rojas',
                autorRol: 'Analista de Reclutamiento'
            }
        ];
        for (const b of bitacorasSeed) {
            await run(
                `INSERT INTO solicitud_bitacora (solicitudId, accion, estadoAnterior, estadoNuevo, responsableAnterior, responsableNuevo, detalle, autorNombre, autorRol)
                 VALUES (?, ?, ?, ?, '', ?, ?, ?, ?)`,
                [b.solicitudId, b.accion, b.estadoAnterior, b.estadoNuevo, b.responsableNuevo, b.detalle, b.autorNombre, b.autorRol]
            );
        }
    }

    const countEntrevistas = await get('SELECT COUNT(*) as total FROM entrevistas');
    if (countEntrevistas && countEntrevistas.total === 0) {
        await run(
            `INSERT INTO entrevistas (solicitudId, postulacionId, candidatoNombre, candidatoCorreo, evaluadorNombre, evaluadorCorreo, cargo, fechaHora, duracionMinutos, proveedor, eventoExternoId, htmlLink, meetUrl, estado, participantesJson, creadoPor)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                102,
                2,
                'Javiera Paz Cárdenas Mansilla',
                'j.cardenas.ficticio@correo-demo.cl',
                'Ps. Valentina Soto (Selección Sur)',
                'evaluador@aquachile.cl',
                'Supervisor(a) de Aseguramiento de Calidad',
                '2026-12-18T10:00',
                30,
                'google_calendar',
                'gcal_demo_102',
                'https://calendar.google.com/calendar/event?eid=demo102',
                'https://meet.google.com/demo-aqua-102',
                'Agendada',
                JSON.stringify(['j.cardenas.ficticio@correo-demo.cl', 'evaluador@aquachile.cl']),
                'Camila Rojas'
            ]
        );
    }
}

module.exports = { db, run, get, all, initDb };
