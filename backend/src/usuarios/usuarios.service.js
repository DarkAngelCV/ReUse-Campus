const pool = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

async function crearUsuario(datos) {
    const { nombre, correo, password } = datos;

    const [usuariosExistentes] = await pool.query(
        'SELECT id FROM usuarios WHERE correo = ?',
        [correo]
    );

    if (usuariosExistentes.length > 0) {
        const error = new Error('El correo electrónico ya está registrado');
        error.status = 409;
        throw error;
    }

    const passwordCifrada = await bcrypt.hash(password, 10);

    const [resultado] = await pool.query(
        `INSERT INTO usuarios (nombre, correo, password)
         VALUES (?, ?, ?)`,
        [nombre, correo, passwordCifrada]
    );

    return {
        id: resultado.insertId,
        nombre,
        correo,
        rol: 'Usuario'
    };
}

async function iniciarSesion(correo, password) {
    const [usuarios] = await pool.query(
        `SELECT id, nombre, correo, password, rol, estado
         FROM usuarios
         WHERE correo = ?`,
        [correo]
    );

    if (usuarios.length === 0) {
        const error = new Error('Correo o contraseña incorrectos');
        error.status = 401;
        throw error;
    }

    const usuario = usuarios[0];

    if (usuario.estado !== 'ACTIVO') {
        const error = new Error('La cuenta está inactiva');
        error.status = 403;
        throw error;
    }

    const passwordCorrecta = await bcrypt.compare(
        password,
        usuario.password
    );

    if (!passwordCorrecta) {
        const error = new Error('Correo o contraseña incorrectos');
        error.status = 401;
        throw error;
    }

    const token = jwt.sign(
        {
            id: usuario.id,
            rol: usuario.rol
        },
        process.env.JWT_SECRET,
        {
            expiresIn: '8h'
        }
    );

    return {
        mensaje: 'Inicio de sesión exitoso',
        token,
        usuario: {
            id: usuario.id,
            nombre: usuario.nombre,
            correo: usuario.correo,
            rol: usuario.rol
        }
    };
}

module.exports = {
    crearUsuario,
    iniciarSesion
};
