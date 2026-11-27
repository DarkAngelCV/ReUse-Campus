const pool = require('../config/database');

async function crearSolicitud(datos, solicitanteId) {
    const { publicacionId, mensaje } = datos;
    const conexion = await pool.getConnection();

    try {
        await conexion.beginTransaction();

        const [publicaciones] = await conexion.query(
            `SELECT id, usuarioId, estado
             FROM publicaciones
             WHERE id = ?
             FOR UPDATE`,
            [publicacionId]
        );

        if (publicaciones.length === 0) {
            const error = new Error('La publicación no existe');
            error.status = 404;
            throw error;
        }

        const publicacion = publicaciones[0];

        if (Number(publicacion.usuarioId) === Number(solicitanteId)) {
            const error = new Error(
                'No puedes solicitar tu propia publicación'
            );
            error.status = 403;
            throw error;
        }

        if (publicacion.estado !== 'DISPONIBLE') {
            const error = new Error(
                'La publicación no se encuentra disponible'
            );
            error.status = 409;
            throw error;
        }

        const [solicitudesExistentes] = await conexion.query(
            `SELECT id
             FROM solicitudes
             WHERE publicacionId = ?
             AND solicitanteId = ?
             AND estado = 'PENDIENTE'`,
            [publicacionId, solicitanteId]
        );

        if (solicitudesExistentes.length > 0) {
            const error = new Error(
                'Ya tienes una solicitud pendiente para esta publicación'
            );
            error.status = 409;
            throw error;
        }

        const [resultado] = await conexion.query(
            `INSERT INTO solicitudes
                (publicacionId, solicitanteId, mensaje)
             VALUES (?, ?, ?)`,
            [publicacionId, solicitanteId, mensaje || null]
        );

        await conexion.commit();

        return {
            id: resultado.insertId,
            publicacionId,
            solicitanteId,
            mensaje: mensaje || null,
            estado: 'PENDIENTE'
        };

    } catch (error) {
        await conexion.rollback();
        throw error;
    } finally {
        conexion.release();
    }
}

async function obtenerSolicitudes(publicacionId, usuarioId) {
    const [publicaciones] = await pool.query(
        `SELECT id
         FROM publicaciones
         WHERE id = ? AND usuarioId = ?`,
        [publicacionId, usuarioId]
    );

    if (publicaciones.length === 0) {
        const error = new Error(
            'No tienes autorización para consultar estas solicitudes'
        );
        error.status = 403;
        throw error;
    }

    const [solicitudes] = await pool.query(
        `SELECT
            s.id,
            s.publicacionId,
            s.solicitanteId,
            s.mensaje,
            s.fechaSolicitud,
            s.estado,
            u.nombre AS solicitante
         FROM solicitudes s
         INNER JOIN usuarios u ON s.solicitanteId = u.id
         WHERE s.publicacionId = ?
         ORDER BY s.fechaSolicitud DESC`,
        [publicacionId]
    );

    return solicitudes;
}

async function aceptarSolicitud(solicitudId, propietarioId) {
    const conexion = await pool.getConnection();

    try {
        await conexion.beginTransaction();

        const [resultados] = await conexion.query(
            `SELECT
                s.id,
                s.publicacionId,
                s.solicitanteId,
                s.estado AS estadoSolicitud,
                p.usuarioId AS propietarioId,
                p.estado AS estadoPublicacion
             FROM solicitudes s
             INNER JOIN publicaciones p
                ON s.publicacionId = p.id
             WHERE s.id = ?
             FOR UPDATE`,
            [solicitudId]
        );

        if (resultados.length === 0) {
            const error = new Error('La solicitud no existe');
            error.status = 404;
            throw error;
        }

        const solicitud = resultados[0];

        if (Number(solicitud.propietarioId) !== Number(propietarioId)) {
            const error = new Error(
                'No tienes autorización para aceptar esta solicitud'
            );
            error.status = 403;
            throw error;
        }

        if (solicitud.estadoSolicitud !== 'PENDIENTE') {
            const error = new Error(
                'La solicitud ya no se encuentra pendiente'
            );
            error.status = 409;
            throw error;
        }

        if (solicitud.estadoPublicacion !== 'DISPONIBLE') {
            const error = new Error(
                'La publicación ya no está disponible'
            );
            error.status = 409;
            throw error;
        }

        await conexion.query(
            `UPDATE solicitudes
             SET estado = 'ACEPTADA'
             WHERE id = ?`,
            [solicitudId]
        );

        await conexion.query(
            `UPDATE solicitudes
             SET estado = 'RECHAZADA'
             WHERE publicacionId = ?
             AND id <> ?
             AND estado = 'PENDIENTE'`,
            [solicitud.publicacionId, solicitudId]
        );

        await conexion.query(
            `UPDATE publicaciones
             SET estado = 'RESERVADA'
             WHERE id = ?`,
            [solicitud.publicacionId]
        );

        const [resultadoEntrega] = await conexion.query(
            `INSERT INTO entregas
                (publicacionId, solicitudId, propietarioId, receptorId)
             VALUES (?, ?, ?, ?)`,
            [
                solicitud.publicacionId,
                solicitudId,
                propietarioId,
                solicitud.solicitanteId
            ]
        );

        await conexion.commit();

        return {
            solicitudId,
            publicacionId: solicitud.publicacionId,
            estadoSolicitud: 'ACEPTADA',
            estadoPublicacion: 'RESERVADA',
            entregaId: resultadoEntrega.insertId,
            estadoEntrega: 'PENDIENTE'
        };

    } catch (error) {
        await conexion.rollback();
        throw error;
    } finally {
        conexion.release();
    }
}

async function rechazarSolicitud(solicitudId, propietarioId) {
    const conexion = await pool.getConnection();

    try {
        await conexion.beginTransaction();

        const [resultados] = await conexion.query(
            `SELECT
                s.id,
                s.estado AS estadoSolicitud,
                p.usuarioId AS propietarioId
             FROM solicitudes s
             INNER JOIN publicaciones p
                ON s.publicacionId = p.id
             WHERE s.id = ?
             FOR UPDATE`,
            [solicitudId]
        );

        if (resultados.length === 0) {
            const error = new Error('La solicitud no existe');
            error.status = 404;
            throw error;
        }

        const solicitud = resultados[0];

        if (Number(solicitud.propietarioId) !== Number(propietarioId)) {
            const error = new Error(
                'No tienes autorización para rechazar esta solicitud'
            );
            error.status = 403;
            throw error;
        }

        if (solicitud.estadoSolicitud !== 'PENDIENTE') {
            const error = new Error(
                'Solo puedes rechazar solicitudes pendientes'
            );
            error.status = 409;
            throw error;
        }

        await conexion.query(
            `UPDATE solicitudes
             SET estado = 'RECHAZADA'
             WHERE id = ?`,
            [solicitudId]
        );

        await conexion.commit();

        return {
            solicitudId,
            estado: 'RECHAZADA'
        };

    } catch (error) {
        await conexion.rollback();
        throw error;
    } finally {
        conexion.release();
    }
}

async function cancelarSolicitud(solicitudId, solicitanteId) {
    const conexion = await pool.getConnection();

    try {
        await conexion.beginTransaction();

        const [resultados] = await conexion.query(
            `SELECT id, solicitanteId, estado
             FROM solicitudes
             WHERE id = ?
             FOR UPDATE`,
            [solicitudId]
        );

        if (resultados.length === 0) {
            const error = new Error('La solicitud no existe');
            error.status = 404;
            throw error;
        }

        const solicitud = resultados[0];

        if (Number(solicitud.solicitanteId) !== Number(solicitanteId)) {
            const error = new Error(
                'No tienes autorización para cancelar esta solicitud'
            );
            error.status = 403;
            throw error;
        }

        if (solicitud.estado !== 'PENDIENTE') {
            const error = new Error(
                'Solo puedes cancelar solicitudes pendientes'
            );
            error.status = 409;
            throw error;
        }

        await conexion.query(
            `UPDATE solicitudes
             SET estado = 'CANCELADA'
             WHERE id = ?`,
            [solicitudId]
        );

        await conexion.commit();

        return {
            solicitudId,
            estado: 'CANCELADA'
        };

    } catch (error) {
        await conexion.rollback();
        throw error;

    } finally {
        conexion.release();
    }
}


async function obtenerMisSolicitudes(solicitanteId) {
    const [solicitudes] = await pool.query(
        `SELECT
            s.id,
            s.publicacionId,
            s.solicitanteId,
            s.mensaje,
            s.fechaSolicitud,
            s.estado,
            p.titulo,
            p.categoria,
            p.modalidad,
            p.estado AS estadoPublicacion,
            u.nombre AS propietario
         FROM solicitudes s
         INNER JOIN publicaciones p ON s.publicacionId = p.id
         INNER JOIN usuarios u ON p.usuarioId = u.id
         WHERE s.solicitanteId = ?
         ORDER BY s.fechaSolicitud DESC`,
        [solicitanteId]
    );

    return solicitudes;
}


module.exports = {
    crearSolicitud,
    obtenerSolicitudes,
    obtenerMisSolicitudes,
    aceptarSolicitud,
    rechazarSolicitud,
    cancelarSolicitud
};
