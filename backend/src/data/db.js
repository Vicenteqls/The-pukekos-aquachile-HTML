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
      CREATE INDEX IF NOT EXISTS idx_postulaciones_ofertaId ON postulaciones(ofertaId);
      CREATE INDEX IF NOT EXISTS idx_postulaciones_candidatoId ON postulaciones(candidatoId);
      CREATE INDEX IF NOT EXISTS idx_postulaciones_estado ON postulaciones(estado);
      CREATE INDEX IF NOT EXISTS idx_solicitudes_candidatoId ON solicitudes(candidatoId);
      CREATE INDEX IF NOT EXISTS idx_solicitudes_postulacionId ON solicitudes(postulacionId);
      CREATE INDEX IF NOT EXISTS idx_solicitudes_estado ON solicitudes(estado);
      CREATE INDEX IF NOT EXISTS idx_ofertas_estado ON ofertas(estado);
      CREATE INDEX IF NOT EXISTS idx_ofertas_categoria ON ofertas(categoriaFamilia);
      CREATE INDEX IF NOT EXISTS idx_candidatos_correo ON candidatos(correo);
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
                `INSERT INTO solicitudes (id, candidatoId, postulacionId, cargo, familiaCargo, fechaSolicitud, estado, responsable, fechaEvaluacion, resultadoEvaluacion, observaciones)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    s.id,
                    s.candidatoId,
                    s.postulacionId,
                    s.cargo,
                    s.familiaCargo,
                    s.fechaSolicitud,
                    s.estado,
                    s.responsable,
                    s.fechaEvaluacion,
                    s.resultadoEvaluacion,
                    s.observaciones
                ]
            );
        }
    }
}

module.exports = { db, run, get, all, initDb };
