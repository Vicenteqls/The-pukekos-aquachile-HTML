const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { get, all } = require('../data/db');
const { JWT_SECRET } = require('../middlewares/authMiddleware');

const DOMINIO_CORPORATIVO = '@aquachile.cl';

function esDominioCorporativo(correo) {
    return typeof correo === 'string' && correo.trim().toLowerCase().endsWith(DOMINIO_CORPORATIVO);
}

async function login(req, res, next) {
    try {
        const { correo, clave, rol } = req.body;

        if (!correo || !clave) {
            return res.status(400).json({
                error: 'Debe ingresar correo y contraseña.',
                codigo: 'CAMPOS_REQUERIDOS'
            });
        }

        const usuario = await get(
            'SELECT * FROM usuarios WHERE LOWER(correo) = LOWER(?)',
            [correo.trim()]
        );

        if (!usuario) {
            return res.status(401).json({
                error: 'Credenciales inválidas: correo no registrado.',
                codigo: 'CREDENCIALES_INVALIDAS'
            });
        }

        if (rol && usuario.rol !== rol) {
            return res.status(401).json({
                error: `El usuario no tiene asignado el rol '${rol}'.`,
                codigo: 'ROL_INCORRECTO'
            });
        }

        const esHashValido = await bcrypt.compare(clave, usuario.claveHash).catch(() => false);
        const claveValida = esHashValido || clave === usuario.claveHash;

        if (!claveValida) {
            return res.status(401).json({
                error: 'Credenciales inválidas: contraseña incorrecta.',
                codigo: 'CREDENCIALES_INVALIDAS'
            });
        }

        const payload = {
            id: usuario.id,
            nombre: usuario.nombre,
            correo: usuario.correo,
            rol: usuario.rol,
            dominioCorporativoValido: esDominioCorporativo(usuario.correo),
            authMethod: 'JWT Local'
        };

        const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '8h' });

        return res.json({
            mensaje: 'Inicio de sesión exitoso',
            token,
            usuario: payload
        });
    } catch (error) {
        next(error);
    }
}

async function loginEntraSimulado(req, res, next) {
    try {
        const { correo, rol } = req.body || {};

        if (!correo || !String(correo).trim()) {
            return res.status(400).json({
                error: 'Debe ingresar un correo corporativo @aquachile.cl para autenticación SSO.',
                codigo: 'CAMPOS_REQUERIDOS'
            });
        }

        const correoNorm = String(correo).trim().toLowerCase();
        if (!esDominioCorporativo(correoNorm)) {
            return res.status(403).json({
                error: 'Acceso corporativo restringido: solo se permiten cuentas del dominio @aquachile.cl.',
                codigo: 'DOMINIO_NO_CORPORATIVO'
            });
        }

        const usuario = await get(
            'SELECT * FROM usuarios WHERE LOWER(correo) = LOWER(?)',
            [correoNorm]
        );

        if (!usuario) {
            return res.status(401).json({
                error: 'La cuenta @aquachile.cl no está aprovisionada en la plataforma interna.',
                codigo: 'USUARIO_NO_APROVISIONADO'
            });
        }

        if (rol && usuario.rol !== rol) {
            return res.status(401).json({
                error: `La cuenta corporativa no tiene asignado el rol '${rol}'.`,
                codigo: 'ROL_INCORRECTO'
            });
        }

        const payload = {
            id: usuario.id,
            nombre: usuario.nombre,
            correo: usuario.correo,
            rol: usuario.rol,
            dominioCorporativoValido: true,
            authMethod: 'Microsoft Entra ID (Simulado)'
        };

        const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '8h' });

        return res.json({
            mensaje: 'Autenticación corporativa Microsoft Entra ID (simulación funcional) exitosa',
            token,
            usuario: payload,
            entraId: {
                tenantId: 'aquachile-corp-demo-tenant',
                upn: usuario.correo,
                provider: 'Microsoft Entra ID (Entorno Académico Simulado)',
                mfaVerificado: true
            }
        });
    } catch (error) {
        next(error);
    }
}

async function me(req, res) {
    return res.json({ usuario: req.usuario });
}

async function listarUsuarios(req, res, next) {
    try {
        const usuarios = await all('SELECT id, nombre, correo, rol FROM usuarios');
        return res.json(usuarios);
    } catch (error) {
        next(error);
    }
}

module.exports = { login, loginEntraSimulado, me, listarUsuarios, esDominioCorporativo };
