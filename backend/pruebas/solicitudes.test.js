async function iniciarSesion(correo, password) {
    const respuesta = await fetch(
        'http://localhost:3000/api/usuarios/login',
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ correo, password })
        }
    );

    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(datos.mensaje);
    }

    return datos.token;
}

async function probarSolicitudes() {
    try {
        const registro = await fetch(
            'http://localhost:3000/api/usuarios/registro',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    nombre: 'Usuario de Prueba',
                    correo: 'prueba@reusecampus.cl',
                    password: '123456'
                })
            }
        );

        if (registro.status === 201) {
            console.log('1. Segundo usuario registrado correctamente');
        } else if (registro.status === 409) {
            console.log('1. El segundo usuario ya estaba registrado');
        } else {
            const datos = await registro.json();
            throw new Error(datos.mensaje);
        }

        const tokenPropietario = await iniciarSesion(
            'cristian@reusecampus.cl',
            '123456'
        );

        const tokenSolicitante = await iniciarSesion(
            'prueba@reusecampus.cl',
            '123456'
        );

        console.log('2. Inicio de sesión de ambos usuarios: CORRECTO');

        const respuestaSolicitud = await fetch(
            'http://localhost:3000/api/solicitudes',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${tokenSolicitante}`
                },
                body: JSON.stringify({
                    publicacionId: 1,
                    mensaje: 'Me interesa este libro para mis estudios.'
                })
            }
        );

        const datosSolicitud = await respuestaSolicitud.json();

        console.log('3. Crear solicitud:', respuestaSolicitud.status);
        console.log(JSON.stringify(datosSolicitud, null, 2));

        const respuestaDuplicada = await fetch(
            'http://localhost:3000/api/solicitudes',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${tokenSolicitante}`
                },
                body: JSON.stringify({
                    publicacionId: 1,
                    mensaje: 'Intento de solicitud duplicada.'
                })
            }
        );

        console.log(
            '4. Solicitud duplicada:',
            respuestaDuplicada.status
        );

        const respuestaLista = await fetch(
            'http://localhost:3000/api/solicitudes/publicacion/1',
            {
                headers: {
                    Authorization: `Bearer ${tokenPropietario}`
                }
            }
        );

        const datosLista = await respuestaLista.json();

        console.log('5. Consultar solicitudes:', respuestaLista.status);
        console.log(JSON.stringify(datosLista, null, 2));

        const respuestaNoAutorizada = await fetch(
            'http://localhost:3000/api/solicitudes/publicacion/1',
            {
                headers: {
                    Authorization: `Bearer ${tokenSolicitante}`
                }
            }
        );

        console.log(
            '6. Consulta sin ser propietario:',
            respuestaNoAutorizada.status
        );

    } catch (error) {
        console.error('Error durante las pruebas:', error.message);
    }
}

probarSolicitudes();
