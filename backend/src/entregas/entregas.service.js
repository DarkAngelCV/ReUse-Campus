const pool = require('../config/database');

async function completarEntrega(entregaId, propietarioId) {
    const conexion = await pool.getConnection();

    try {
        await conexion.beginTransaction();

        const [resultados] = await conexion.query(
            `SELECT
                e.id,
                e.publicacionId,
                e.propietarioId,
                e.estado AS estadoEntrega,
                p.estado AS estadoPublicacion
             FROM entregas e
             INNER JOIN publicaciones p
                ON e.publicacionId = p.id
             WHERE e.id = ?
             FOR UPDATE`,
            [entregaId]
        );

        if (resultados.length === 0) {
            const error = new Error('La entrega no existe');
            error.status = 404;
            throw error;
        }

        const entrega = resultados[0];

        if (Number(entrega.propietarioId) !== Number(propietarioId)) {
            const error = new Error(
                'No tienes autorización para completar esta entrega'
            );
            error.status = 403;
            throw error;
        }

        if (entrega.estadoEntrega !== 'PENDIENTE') {
            const error = new Error(
                'La entrega ya fue completada'
            );
            error.status = 409;
            throw error;
        }

        if (entrega.estadoPublicacion !== 'RESERVADA') {
            const error = new Error(
                'La publicación no se encuentra reservada'
            );
            error.status = 409;
            throw error;
        }

        await conexion.query(
            `UPDATE entregas
             SET estado = 'COMPLETADA',
                 fechaEntrega = NOW()
             WHERE id = ?`,
            [entregaId]
        );

        await conexion.query(
            `UPDATE publicaciones
             SET estado = 'ENTREGADA'
             WHERE id = ?`,
            [entrega.publicacionId]
        );

        await conexion.commit();

        return {
            entregaId,
            publicacionId: entrega.publicacionId,
            estadoEntrega: 'COMPLETADA',
            estadoPublicacion: 'ENTREGADA'
        };

    } catch (error) {
        await conexion.rollback();
        throw error;

    } finally {
        conexion.release();
    }
}

async function obtenerMisEntregas(usuarioId) {
    const [entregas] = await pool.query(
        `SELECT
            e.id,
            e.publicacionId,
            p.titulo AS publicacion,
            p.categoria,
            p.modalidad,
            e.solicitudId,
            e.propietarioId,
            propietario.nombre AS propietario,
            e.receptorId,
            receptor.nombre AS receptor,
            e.fechaAcuerdo,
            e.fechaEntrega,
            e.estado
         FROM entregas e
         INNER JOIN publicaciones p
            ON e.publicacionId = p.id
         INNER JOIN usuarios propietario
            ON e.propietarioId = propietario.id
         INNER JOIN usuarios receptor
            ON e.receptorId = receptor.id
         WHERE e.propietarioId = ?
            OR e.receptorId = ?
         ORDER BY e.fechaAcuerdo DESC`,
        [usuarioId, usuarioId]
    );

    return entregas;
}

module.exports = {
    completarEntrega,
    obtenerMisEntregas
};
