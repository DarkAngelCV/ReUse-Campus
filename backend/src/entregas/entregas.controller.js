const entregasService = require('./entregas.service');

async function completar(req, res) {
    try {
        const entregaId = Number(req.params.id);

        if (!Number.isInteger(entregaId) || entregaId <= 0) {
            return res.status(400).json({
                mensaje: 'El ID de entrega no es válido'
            });
        }

        const resultado = await entregasService.completarEntrega(
            entregaId,
            req.usuario.id
        );

        return res.status(200).json({
            mensaje: 'Entrega completada correctamente',
            resultado
        });

    } catch (error) {
        console.error('Error al completar entrega:', error.message);

        return res.status(error.status || 500).json({
            mensaje: error.status
                ? error.message
                : 'Error interno al completar la entrega'
        });
    }
}

async function listarMisEntregas(req, res) {
    try {
        const entregas = await entregasService.obtenerMisEntregas(
            req.usuario.id
        );

        return res.status(200).json({
            mensaje: 'Historial de entregas obtenido correctamente',
            total: entregas.length,
            entregas
        });

    } catch (error) {
        console.error('Error al consultar entregas:', error.message);

        return res.status(500).json({
            mensaje: 'Error interno al consultar el historial de entregas'
        });
    }
}

module.exports = {
    completar,
    listarMisEntregas
};
