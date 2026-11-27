const express = require('express');
const router = express.Router();

const entregasController = require('./entregas.controller');

const {
    verificarToken
} = require('../middlewares/auth.middleware');

router.use(verificarToken);

// Consultar el historial de entregas del usuario autenticado.
router.get('/mis-entregas', entregasController.listarMisEntregas);

// Completar una entrega.
router.put('/:id/completar', entregasController.completar);

module.exports = router;
