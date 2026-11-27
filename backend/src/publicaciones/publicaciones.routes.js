const express = require('express');
const router = express.Router();

const publicacionesController =
    require('./publicaciones.controller');

const {
    verificarToken
} = require('../middlewares/auth.middleware');

router.get('/', publicacionesController.listar);

router.post(
    '/',
    verificarToken,
    publicacionesController.crear
);

router.get(
    '/mis-publicaciones',
    verificarToken,
    publicacionesController.listarMisPublicaciones
);

router.put(
    '/:id',
    verificarToken,
    publicacionesController.editar
);

router.put(
    '/:id/cancelar',
    verificarToken,
    publicacionesController.cancelar
);

module.exports = router;
