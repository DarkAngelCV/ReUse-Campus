const API = 'http://localhost:3000/api';

async function iniciarSesion(correo, password) {
    const respuesta = await fetch(`${API}/usuarios/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correo, password })
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(`Error de login: ${JSON.stringify(datos)}`);
    }

    return datos.token;
}

async function ejecutar() {
    const tokenPropietario = await iniciarSesion(
        'cristian@reusecampus.cl',
        '123456'
    );

    const tokenSolicitante1 = await iniciarSesion(
        'prueba@reusecampus.cl',
        '123456'
    );

    const tokenSolicitante2 = await iniciarSesion(
        'segundo@reusecampus.cl',
        '123456'
    );

    const respuestaPublicacion = await fetch(`${API}/publicaciones`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${tokenPropietario}`
        },
        body: JSON.stringify({
            titulo: 'Calculadora científica',
            descripcion: 'Calculadora científica en buen estado.',
            categoria: 'Útiles',
            modalidad: 'DONACIÓN'
        })
    });

    const datosPublicacion = await respuestaPublicacion.json();

    console.log('\n1. Publicación creada:', respuestaPublicacion.status);
    console.log(JSON.stringify(datosPublicacion, null, 2));

    if (!respuestaPublicacion.ok) {
        throw new Error('No se pudo crear la publicación.');
    }

    const publicacionId = datosPublicacion.publicacion.id;

    const respuestaSolicitud1 = await fetch(`${API}/solicitudes`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${tokenSolicitante1}`
        },
        body: JSON.stringify({
            publicacionId,
            mensaje: 'Me interesa la calculadora.'
        })
    });

    const datosSolicitud1 = await respuestaSolicitud1.json();

    console.log('\n2. Primera solicitud:', respuestaSolicitud1.status);
    console.log(JSON.stringify(datosSolicitud1, null, 2));

    if (!respuestaSolicitud1.ok) {
        throw new Error('No se pudo crear la primera solicitud.');
    }

    const solicitudId1 = datosSolicitud1.solicitud.id;

    const respuestaSolicitud2 = await fetch(`${API}/solicitudes`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${tokenSolicitante2}`
        },
        body: JSON.stringify({
            publicacionId,
            mensaje: 'También me interesa la calculadora.'
        })
    });

    const datosSolicitud2 = await respuestaSolicitud2.json();

    console.log('\n3. Segunda solicitud:', respuestaSolicitud2.status);
    console.log(JSON.stringify(datosSolicitud2, null, 2));

    if (!respuestaSolicitud2.ok) {
        throw new Error('No se pudo crear la segunda solicitud.');
    }

    const solicitudId2 = datosSolicitud2.solicitud.id;

    // 4. El propietario acepta la primera solicitud.
    const respuestaAceptacion = await fetch(
        `${API}/solicitudes/${solicitudId1}/aceptar`,
        {
            method: 'PUT',
            headers: {
                Authorization: `Bearer ${tokenPropietario}`
            }
        }
    );

    console.log('\n4. Aceptación de primera solicitud:', respuestaAceptacion.status);
    console.log(JSON.stringify(await respuestaAceptacion.json(), null, 2));

    if (!respuestaAceptacion.ok) {
        throw new Error('No se pudo aceptar la primera solicitud.');
    }

    const respuestaListado = await fetch(
        `${API}/solicitudes/publicacion/${publicacionId}`,
        {
            headers: {
                Authorization: `Bearer ${tokenPropietario}`
            }
        }
    );

    const datosListado = await respuestaListado.json();

    console.log('\n5. Estado final de las solicitudes:');
    console.log(JSON.stringify(datosListado, null, 2));

    // 6. Consultar publicaciones.
    const respuestaPublicaciones = await fetch(`${API}/publicaciones`);
    const datosPublicaciones = await respuestaPublicaciones.json();

    const publicacionFinal = datosPublicaciones.publicaciones.find(
        p => p.id === publicacionId
    );

    console.log('\n6. Estado final de la publicación:');
    console.log(publicacionFinal);

    console.log('\n7. IDs utilizados:');
    console.log({
        publicacionId,
        solicitudAceptada: solicitudId1,
        solicitudRechazada: solicitudId2
    });
}

ejecutar().catch(error => {
    console.error('\nERROR EN LA PRUEBA:', error.message);
});
