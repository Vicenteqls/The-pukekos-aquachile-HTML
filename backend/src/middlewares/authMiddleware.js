const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'aquachile_secret_key_vcm_2026';

function authMiddleware(req, res, next) {
    const authHeader = req.headers['authorization'];
    let token = null;

    if (authHeader) {
        const partes = authHeader.split(' ');
        if (partes.length === 2 && partes[0] === 'Bearer') {
            token = partes[1];
        } else {
            return res.status(401).json({
                error: 'Formato de autorización inválido. Debe ser: Bearer <token>',
                codigo: 'FORMATO_INVALIDO'
            });
        }
    } else if (req.query && req.query.token) {
        token = req.query.token;
    }

    if (!token) {
        return res.status(401).json({
            error: 'Acceso no autorizado: Token no proporcionado',
            codigo: 'TOKEN_FALTANTE'
        });
    }

    try {
        const decodificado = jwt.verify(token, JWT_SECRET);
        req.usuario = decodificado;
        next();
    } catch {
        return res.status(401).json({
            error: 'Token inválido o expirado',
            codigo: 'TOKEN_INVALIDO'
        });
    }
}

function optionalAuth(req, res, next) {
    const authHeader = req.headers['authorization'];
    let token = null;

    if (authHeader) {
        const partes = authHeader.split(' ');
        if (partes.length === 2 && partes[0] === 'Bearer') {
            token = partes[1];
        }
    } else if (req.query && req.query.token) {
        token = req.query.token;
    }

    if (token) {
        try {
            const decodificado = jwt.verify(token, JWT_SECRET);
            req.usuario = decodificado;
        } catch { void 0 }
    }
    next();
}

function requireRole(rolesPermitidos = []) {
    return (req, res, next) => {
        if (!req.usuario) {
            return res.status(401).json({
                error: 'Usuario no autenticado',
                codigo: 'NO_AUTENTICADO'
            });
        }

        if (rolesPermitidos.length > 0 && !rolesPermitidos.includes(req.usuario.rol)) {
            return res.status(403).json({
                error: `Acceso denegado: El rol '${req.usuario.rol}' no tiene permisos para esta acción`,
                codigo: 'ROL_INSUFICIENTE'
            });
        }
        next();
    };
}

module.exports = { authMiddleware, optionalAuth, requireRole, JWT_SECRET };
