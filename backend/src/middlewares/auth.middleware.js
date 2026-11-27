const jwt = require('jsonwebtoken');
const pool = require('../config/database');

async function verificarToken(req, res, next) {
    try {
        const encabezado = req.headers.authorization;

        if (!encabezado || !encabezado.startsWith('Bearer ')) {
            return res.status(401).json({
                mensaje: 'Debes iniciar sesión para acceder a este recurso'
            });
        }

        const token = encabezado.split(' ')[1];

        const datosToken = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const [usuarios] = await pool.query(
            `SELECT id, nombre, correo, rol, estado
             FROM usuarios
             WHERE id = ?`,
            [datosToken.id]
        );

        if (usuarios.length === 0 || usuarios[0].estado !== 'ACTIVO') {
            return res.status(401).json({
                mensaje: 'El usuario no existe o su cuenta está inactiva'
            });
        }

        req.usuario = usuarios[0];

        next();

    } catch (error) {
        if (error.name === 'JsonWebTokenError' ||
            error.name === 'TokenExpiredError') {
            return res.status(401).json({
                mensaje: 'El token es inválido o ha expirado'
            });
        }

        console.error('Error de autenticación:', error.message);

        return res.status(500).json({
            mensaje: 'Error interno al verificar la autenticación'
        });
    }
}

function verificarRol(...rolesPermitidos) {
    return (req, res, next) => {
        if (!req.usuario || !rolesPermitidos.includes(req.usuario.rol)) {
            return res.status(403).json({
                mensaje: 'No tienes permisos para realizar esta operación'
            });
        }

        next();
    };
}

module.exports = {
    verificarToken,
    verificarRol
};
