const express = require('express');
const cors = require('cors');
require('dotenv').config();

const pool = require('./config/database');
const pruebaRoutes = require('./routes/prueba.routes');
const usuariosRoutes = require('./usuarios/usuarios.routes');
const publicacionesRoutes = require('./publicaciones/publicaciones.routes');
const solicitudesRoutes = require('./solicitudes/solicitudes.routes');
const entregasRoutes = require('./entregas/entregas.routes');

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/prueba', pruebaRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/publicaciones', publicacionesRoutes);
app.use('/api/solicitudes', solicitudesRoutes);
app.use('/api/entregas', entregasRoutes);

app.get('/', (req, res) => {
    res.json({
        mensaje: 'Bienvenido a ReUse Campus API',
        estado: 'Servidor funcionando correctamente'
    });
});

const PORT = process.env.PORT || 3000;

async function iniciarServidor() {
    try {
        const conexion = await pool.getConnection();

        console.log('Conexion con MySQL establecida correctamente');

        conexion.release();

        app.listen(PORT, () => {
            console.log(`Servidor ejecutandose en http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error('Error al conectar con MySQL:', error.message);
        process.exit(1);
    }
}

iniciarServidor();
