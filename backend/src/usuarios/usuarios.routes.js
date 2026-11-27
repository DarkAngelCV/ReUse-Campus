const express = require('express');
const router = express.Router();

const usuariosController = require('./usuarios.controller');
const {
    verificarToken
} = require('../middlewares/auth.middleware');

router.post('/registro', usuariosController.registrar);
router.post('/login', usuariosController.iniciarSesion);

// Ruta protegida: requiere un token válido
router.get('/perfil', verificarToken, (req, res) => {
    res.json({
        mensaje: 'Acceso autorizado',
        usuario: {
            id: req.usuario.id,
            nombre: req.usuario.nombre,
            correo: req.usuario.correo,
            rol: req.usuario.rol
        }
    });
});

module.exports = router;
