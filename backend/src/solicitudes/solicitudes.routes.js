const express = require('express');
const router = express.Router();

const solicitudesController = require('./solicitudes.controller');

const {
    verificarToken
} = require('../middlewares/auth.middleware');

router.use(verificarToken);

router.post('/', solicitudesController.crear);

router.get(
    '/publicacion/:publicacionId',
    solicitudesController.listarPorPublicacion
);

router.get('/mis-solicitudes', solicitudesController.listarMisSolicitudes);

router.put('/:id/aceptar', solicitudesController.aceptar);

router.put('/:id/rechazar', solicitudesController.rechazar);

router.put('/:id/cancelar', solicitudesController.cancelar);

module.exports = router;
