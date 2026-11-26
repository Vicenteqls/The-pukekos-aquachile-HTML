const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { get, all } = require('../data/db');
const { JWT_SECRET } = require('../middlewares/authMiddleware');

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
            rol: usuario.rol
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

module.exports = { login, me, listarUsuarios };
