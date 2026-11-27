const publicacionesService = require('./publicaciones.service');

async function listar(req, res) {
    try {
        const publicaciones =
            await publicacionesService.obtenerPublicaciones();

        return res.status(200).json({
            mensaje: 'Publicaciones obtenidas correctamente',
            total: publicaciones.length,
            publicaciones
        });

    } catch (error) {
        console.error('Error al listar publicaciones:', error.message);

        return res.status(500).json({
            mensaje: 'Error al obtener las publicaciones'
        });
    }
}

async function listarMisPublicaciones(req, res) {
    try {
        const publicaciones =
            await publicacionesService.obtenerMisPublicaciones(
                req.usuario.id
            );

        return res.status(200).json({
            mensaje: 'Mis publicaciones obtenidas correctamente',
            total: publicaciones.length,
            publicaciones
        });

    } catch (error) {
        console.error('Error al listar mis publicaciones:', error.message);

        return res.status(500).json({
            mensaje: 'Error al obtener tus publicaciones'
        });
    }
}

async function crear(req, res) {
    try {
        const {
            titulo,
            descripcion,
            categoria,
            modalidad
        } = req.body;

        if (!titulo || !descripcion || !categoria || !modalidad) {
            return res.status(400).json({
                mensaje: 'Todos los campos son obligatorios'
            });
        }

        if (
            typeof titulo !== 'string' ||
            typeof descripcion !== 'string' ||
            typeof categoria !== 'string' ||
            typeof modalidad !== 'string'
        ) {
            return res.status(400).json({
                mensaje: 'Los datos enviados no son válidos'
            });
        }

        if (titulo.trim().length < 3 || titulo.trim().length > 150) {
            return res.status(400).json({
                mensaje: 'El título debe tener entre 3 y 150 caracteres'
            });
        }

        if (descripcion.trim().length === 0) {
            return res.status(400).json({
                mensaje: 'La descripción no puede estar vacía'
            });
        }

        if (categoria.trim().length === 0 ||
            categoria.trim().length > 100) {
            return res.status(400).json({
                mensaje: 'La categoría no es válida'
            });
        }

        const modalidadesPermitidas = [
            'DONACIÓN',
            'INTERCAMBIO'
        ];

        if (!modalidadesPermitidas.includes(modalidad)) {
            return res.status(400).json({
                mensaje: 'La modalidad debe ser DONACIÓN o INTERCAMBIO'
            });
        }

        const publicacion = await publicacionesService.crearPublicacion(
            {
                titulo: titulo.trim(),
                descripcion: descripcion.trim(),
                categoria: categoria.trim(),
                modalidad
            },
            req.usuario.id
        );

        return res.status(201).json({
            mensaje: 'Publicación creada correctamente',
            publicacion
        });

    } catch (error) {
        console.error('Error al crear publicación:', error.message);

        return res.status(error.status || 500).json({
            mensaje: error.status
                ? error.message
                : 'Error interno al crear la publicación'
        });
    }
}

async function editar(req, res) {
    try {
        const publicacionId = Number(req.params.id);

        if (!Number.isInteger(publicacionId) || publicacionId <= 0) {
            return res.status(400).json({
                mensaje: 'El ID de publicación no es válido'
            });
        }

        const {
            titulo,
            descripcion,
            categoria,
            modalidad
        } = req.body;

        if (!titulo || !descripcion || !categoria || !modalidad) {
            return res.status(400).json({
                mensaje: 'Todos los campos son obligatorios'
            });
        }

        if (
            typeof titulo !== 'string' ||
            typeof descripcion !== 'string' ||
            typeof categoria !== 'string' ||
            typeof modalidad !== 'string'
        ) {
            return res.status(400).json({
                mensaje: 'Los datos enviados no son válidos'
            });
        }

        if (titulo.trim().length < 3 || titulo.trim().length > 150) {
            return res.status(400).json({
                mensaje: 'El título debe tener entre 3 y 150 caracteres'
            });
        }

        if (descripcion.trim().length === 0) {
            return res.status(400).json({
                mensaje: 'La descripción no puede estar vacía'
            });
        }

        if (
            categoria.trim().length === 0 ||
            categoria.trim().length > 100
        ) {
            return res.status(400).json({
                mensaje: 'La categoría no es válida'
            });
        }

        const modalidadesPermitidas = [
            'DONACIÓN',
            'INTERCAMBIO'
        ];

        if (!modalidadesPermitidas.includes(modalidad)) {
            return res.status(400).json({
                mensaje: 'La modalidad debe ser DONACIÓN o INTERCAMBIO'
            });
        }

        const publicacion = await publicacionesService.editarPublicacion(
            publicacionId,
            {
                titulo: titulo.trim(),
                descripcion: descripcion.trim(),
                categoria: categoria.trim(),
                modalidad
            },
            req.usuario.id
        );

        return res.status(200).json({
            mensaje: 'Publicación actualizada correctamente',
            publicacion
        });

    } catch (error) {
        console.error('Error al editar publicación:', error.message);

        return res.status(error.status || 500).json({
            mensaje: error.status
                ? error.message
                : 'Error interno al editar la publicación'
        });
    }
}

async function cancelar(req, res) {
    try {
        const publicacionId = Number(req.params.id);

        if (!Number.isInteger(publicacionId) || publicacionId <= 0) {
            return res.status(400).json({
                mensaje: 'El ID de publicación no es válido'
            });
        }

        const resultado =
            await publicacionesService.cancelarPublicacion(
                publicacionId,
                req.usuario.id
            );

        return res.status(200).json({
            mensaje: 'Publicación cancelada correctamente',
            publicacion: resultado
        });

    } catch (error) {
        console.error('Error al cancelar publicación:', error.message);

        return res.status(error.status || 500).json({
            mensaje: error.status
                ? error.message
                : 'Error interno al cancelar la publicación'
        });
    }
}

module.exports = {
    listar,
    listarMisPublicaciones,
    crear,
    editar,
    cancelar
};
