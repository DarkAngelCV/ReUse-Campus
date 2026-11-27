const pool = require('../config/database');

async function obtenerPublicaciones() {
    const [publicaciones] = await pool.query(
        `SELECT
            p.id,
            p.titulo,
            p.descripcion,
            p.categoria,
            p.modalidad,
            p.estado,
            p.fechaPublicacion,
            p.usuarioId,
            u.nombre AS propietario
         FROM publicaciones p
         INNER JOIN usuarios u ON p.usuarioId = u.id
         ORDER BY p.fechaPublicacion DESC`
    );

    return publicaciones;
}

async function obtenerMisPublicaciones(usuarioId) {
    const [publicaciones] = await pool.query(
        `SELECT
            p.id,
            p.titulo,
            p.descripcion,
            p.categoria,
            p.modalidad,
            p.estado,
            p.fechaPublicacion,
            p.usuarioId,
            u.nombre AS propietario
         FROM publicaciones p
         INNER JOIN usuarios u ON p.usuarioId = u.id
         WHERE p.usuarioId = ?
         ORDER BY p.fechaPublicacion DESC`,
        [usuarioId]
    );

    return publicaciones;
}

async function crearPublicacion(datos, usuarioId) {
    const {
        titulo,
        descripcion,
        categoria,
        modalidad
    } = datos;

    const [resultado] = await pool.query(
        `INSERT INTO publicaciones
            (titulo, descripcion, categoria, modalidad, usuarioId)
         VALUES (?, ?, ?, ?, ?)`,
        [
            titulo,
            descripcion,
            categoria,
            modalidad,
            usuarioId
        ]
    );

    return {
        id: resultado.insertId,
        titulo,
        descripcion,
        categoria,
        modalidad,
        estado: 'DISPONIBLE',
        usuarioId
    };
}

async function editarPublicacion(publicacionId, datos, usuarioId) {
    const [publicaciones] = await pool.query(
        `SELECT id, usuarioId, estado
         FROM publicaciones
         WHERE id = ?`,
        [publicacionId]
    );

    if (publicaciones.length === 0) {
        const error = new Error('La publicación no existe');
        error.status = 404;
        throw error;
    }

    const publicacion = publicaciones[0];

    if (Number(publicacion.usuarioId) !== Number(usuarioId)) {
        const error = new Error(
            'No tienes autorización para editar esta publicación'
        );
        error.status = 403;
        throw error;
    }

    if (publicacion.estado !== 'DISPONIBLE') {
        const error = new Error(
            'Solo puedes editar publicaciones disponibles'
        );
        error.status = 409;
        throw error;
    }

    const {
        titulo,
        descripcion,
        categoria,
        modalidad
    } = datos;

    await pool.query(
        `UPDATE publicaciones
         SET titulo = ?,
             descripcion = ?,
             categoria = ?,
             modalidad = ?
         WHERE id = ?`,
        [
            titulo,
            descripcion,
            categoria,
            modalidad,
            publicacionId
        ]
    );

    return {
        id: publicacionId,
        titulo,
        descripcion,
        categoria,
        modalidad,
        estado: 'DISPONIBLE',
        usuarioId
    };
}

async function cancelarPublicacion(publicacionId, usuarioId) {
    const [publicaciones] = await pool.query(
        `SELECT id, usuarioId, estado
         FROM publicaciones
         WHERE id = ?`,
        [publicacionId]
    );

    if (publicaciones.length === 0) {
        const error = new Error('La publicación no existe');
        error.status = 404;
        throw error;
    }

    const publicacion = publicaciones[0];

    if (Number(publicacion.usuarioId) !== Number(usuarioId)) {
        const error = new Error(
            'No tienes autorización para cancelar esta publicación'
        );
        error.status = 403;
        throw error;
    }

    if (publicacion.estado !== 'DISPONIBLE') {
        const error = new Error(
            'Solo puedes cancelar publicaciones disponibles'
        );
        error.status = 409;
        throw error;
    }

    await pool.query(
        `UPDATE publicaciones
         SET estado = 'CANCELADA'
         WHERE id = ?`,
        [publicacionId]
    );

    return {
        id: publicacionId,
        estado: 'CANCELADA'
    };
}

module.exports = {
    obtenerPublicaciones,
    obtenerMisPublicaciones,
    crearPublicacion,
    editarPublicacion,
    cancelarPublicacion
};
