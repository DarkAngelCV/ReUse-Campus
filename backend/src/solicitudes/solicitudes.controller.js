const solicitudesService = require('./solicitudes.service');

async function crear(req, res) {
    try {
        const { publicacionId, mensaje } = req.body;

        if (
            publicacionId === undefined ||
            !Number.isInteger(Number(publicacionId)) ||
            Number(publicacionId) <= 0
        ) {
            return res.status(400).json({
                mensaje: 'Debes indicar un ID de publicación válido'
            });
        }

        if (
            mensaje !== undefined &&
            mensaje !== null &&
            typeof mensaje !== 'string'
        ) {
            return res.status(400).json({
                mensaje: 'El mensaje debe ser un texto válido'
            });
        }

        const solicitud = await solicitudesService.crearSolicitud(
            {
                publicacionId: Number(publicacionId),
                mensaje: mensaje ? mensaje.trim() : null
            },
            req.usuario.id
        );

        return res.status(201).json({
            mensaje: 'Solicitud creada correctamente',
            solicitud
        });

    } catch (error) {
        console.error('Error al crear solicitud:', error.message);

        return res.status(error.status || 500).json({
            mensaje: error.status
                ? error.message
                : 'Error interno al crear la solicitud'
        });
    }
}

async function listarPorPublicacion(req, res) {
    try {
        const publicacionId = Number(req.params.publicacionId);

        if (!Number.isInteger(publicacionId) || publicacionId <= 0) {
            return res.status(400).json({
                mensaje: 'El ID de publicación no es válido'
            });
        }

        const solicitudes = await solicitudesService.obtenerSolicitudes(
            publicacionId,
            req.usuario.id
        );

        return res.status(200).json({
            mensaje: 'Solicitudes obtenidas correctamente',
            total: solicitudes.length,
            solicitudes
        });

    } catch (error) {
        console.error('Error al consultar solicitudes:', error.message);

        return res.status(error.status || 500).json({
            mensaje: error.status
                ? error.message
                : 'Error interno al consultar las solicitudes'
        });
    }
}

async function aceptar(req, res) {
    try {
        const solicitudId = Number(req.params.id);

        if (!Number.isInteger(solicitudId) || solicitudId <= 0) {
            return res.status(400).json({
                mensaje: 'El ID de solicitud no es válido'
            });
        }

        const resultado = await solicitudesService.aceptarSolicitud(
            solicitudId,
            req.usuario.id
        );

        return res.status(200).json({
            mensaje: 'Solicitud aceptada y publicación reservada correctamente',
            resultado
        });

    } catch (error) {
        console.error('Error al aceptar solicitud:', error.message);

        return res.status(error.status || 500).json({
            mensaje: error.status
                ? error.message
                : 'Error interno al aceptar la solicitud'
        });
    }
}

async function rechazar(req, res) {
    try {
        const solicitudId = Number(req.params.id);

        if (!Number.isInteger(solicitudId) || solicitudId <= 0) {
            return res.status(400).json({
                mensaje: 'El ID de solicitud no es válido'
            });
        }

        const resultado = await solicitudesService.rechazarSolicitud(
            solicitudId,
            req.usuario.id
        );

        return res.status(200).json({
            mensaje: 'Solicitud rechazada correctamente',
            resultado
        });

    } catch (error) {
        console.error('Error al rechazar solicitud:', error.message);

        return res.status(error.status || 500).json({
            mensaje: error.status
                ? error.message
                : 'Error interno al rechazar la solicitud'
        });
    }
}

async function cancelar(req, res) {
    try {
        const solicitudId = Number(req.params.id);

        if (!Number.isInteger(solicitudId) || solicitudId <= 0) {
            return res.status(400).json({
                mensaje: 'El ID de solicitud no es válido'
            });
        }

        const resultado = await solicitudesService.cancelarSolicitud(
            solicitudId,
            req.usuario.id
        );

        return res.status(200).json({
            mensaje: 'Solicitud cancelada correctamente',
            resultado
        });

    } catch (error) {
        console.error('Error al cancelar solicitud:', error.message);

        return res.status(error.status || 500).json({
            mensaje: error.status
                ? error.message
                : 'Error interno al cancelar la solicitud'
        });
    }
}


async function listarMisSolicitudes(req, res) {
    try {
        const solicitudes =
            await solicitudesService.obtenerMisSolicitudes(req.usuario.id);

        return res.status(200).json({
            mensaje: 'Mis solicitudes obtenidas correctamente',
            total: solicitudes.length,
            solicitudes
        });
    } catch (error) {
        console.error('Error al consultar mis solicitudes:', error.message);

        return res.status(error.status || 500).json({
            mensaje: error.status
                ? error.message
                : 'Error interno al consultar mis solicitudes'
        });
    }
}


module.exports = {
    crear,
    listarPorPublicacion,
    listarMisSolicitudes,
    aceptar,
    rechazar,
    cancelar
};
