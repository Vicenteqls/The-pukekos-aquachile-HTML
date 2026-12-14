const jwt = require('jsonwebtoken');

const JWT_SECRET =
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === 'test' ? 'aquachile-test-secret-no-usar-en-produccion' : '');

if (!JWT_SECRET) {
    throw new Error('JWT_SECRET es obligatorio. Configure la variable de entorno antes de iniciar el backend.');
}

function extraerToken(req) {
    const authHeader = req.headers['authorization'];
    if (authHeader) {
        const partes = authHeader.split(' ');
        if (partes.length === 2 && partes[0] === 'Bearer') {
            return { token: partes[1], formatoInvalido: false };
        }
        return { token: null, formatoInvalido: true };
    }
    if (req.query && req.query.token) {
        return { token: req.query.token, formatoInvalido: false };
    }
    return { token: null, formatoInvalido: false };
}

function authMiddleware(req, res, next) {
    const { token, formatoInvalido } = extraerToken(req);

    if (formatoInvalido) {
        return res.status(401).json({
            error: 'Formato de autorización inválido. Debe ser: Bearer <token>',
            codigo: 'FORMATO_INVALIDO'
        });
    }

    if (!token) {
        return res.status(401).json({
            error: 'Acceso no autorizado: Token no proporcionado',
            codigo: 'TOKEN_FALTANTE'
        });
    }

    try {
        req.usuario = jwt.verify(token, JWT_SECRET);
        next();
    } catch {
        return res.status(401).json({
            error: 'Token inválido o expirado',
            codigo: 'TOKEN_INVALIDO'
        });
    }
}

function optionalAuth(req, res, next) {
    const { token, formatoInvalido } = extraerToken(req);

    if (!formatoInvalido && token) {
        try {
            req.usuario = jwt.verify(token, JWT_SECRET);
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
