const usuariosService = require('./usuarios.service');

async function registrar(req, res) {
    try {
        const { nombre, correo, password } = req.body;

        if (!nombre || !correo || !password) {
            return res.status(400).json({
                mensaje: 'Nombre, correo y contraseña son obligatorios'
            });
        }

        if (typeof nombre !== 'string' ||
            typeof correo !== 'string' ||
            typeof password !== 'string') {
            return res.status(400).json({
                mensaje: 'Los datos enviados no son válidos'
            });
        }

        if (nombre.trim().length < 3) {
            return res.status(400).json({
                mensaje: 'El nombre debe tener al menos 3 caracteres'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                mensaje: 'La contraseña debe tener al menos 6 caracteres'
            });
        }

        const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!correoValido.test(correo.trim())) {
            return res.status(400).json({
                mensaje: 'El correo electrónico no es válido'
            });
        }

        const usuario = await usuariosService.crearUsuario({
            nombre: nombre.trim(),
            correo: correo.trim().toLowerCase(),
            password
        });

        return res.status(201).json({
            mensaje: 'Usuario registrado correctamente',
            usuario
        });

    } catch (error) {
        console.error('Error al registrar usuario:', error.message);

        return res.status(error.status || 500).json({
            mensaje: error.status
                ? error.message
                : 'Error interno al registrar el usuario'
        });
    }
}

async function iniciarSesion(req, res) {
    try {
        const { correo, password } = req.body;

        if (!correo || !password) {
            return res.status(400).json({
                mensaje: 'Correo y contraseña son obligatorios'
            });
        }

        if (typeof correo !== 'string' ||
            typeof password !== 'string') {
            return res.status(400).json({
                mensaje: 'Los datos enviados no son válidos'
            });
        }

        const resultado = await usuariosService.iniciarSesion(
            correo.trim().toLowerCase(),
            password
        );

        return res.status(200).json(resultado);

    } catch (error) {
        console.error('Error al iniciar sesión:', error.message);

        return res.status(error.status || 500).json({
            mensaje: error.status
                ? error.message
                : 'Error interno al iniciar sesión'
        });
    }
}

module.exports = {
    registrar,
    iniciarSesion
};
