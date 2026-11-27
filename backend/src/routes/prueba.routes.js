const express = require('express');
const router = express.Router();
const pool = require('../config/database');

router.get('/', async (req, res) => {
    try {
        const [resultado] = await pool.query(
            'SELECT DATABASE() AS baseDatos, NOW() AS fechaServidor'
        );

        res.json({
            mensaje: 'Consulta a MySQL realizada correctamente',
            datos: resultado[0]
        });

    } catch (error) {
        console.error('Error al consultar MySQL:', error.message);

        res.status(500).json({
            mensaje: 'Error al consultar la base de datos'
        });
    }
});

module.exports = router;
