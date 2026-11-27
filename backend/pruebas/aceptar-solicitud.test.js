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

    const tokenSolicitante = await iniciarSesion(
        'prueba@reusecampus.cl',
        '123456'
    );

    const intentoNoAutorizado = await fetch(
        `${API}/solicitudes/1/aceptar`,
        {
            method: 'PUT',
            headers: {
                Authorization: `Bearer ${tokenSolicitante}`
            }
        }
    );

    console.log(
        '1. Aceptación por usuario no propietario:',
        intentoNoAutorizado.status
    );
    console.log(await intentoNoAutorizado.json());

    const aceptacion = await fetch(
        `${API}/solicitudes/1/aceptar`,
        {
            method: 'PUT',
            headers: {
                Authorization: `Bearer ${tokenPropietario}`
            }
        }
    );

    console.log('2. Aceptación por propietario:', aceptacion.status);
    console.log(JSON.stringify(await aceptacion.json(), null, 2));

    const publicaciones = await fetch(`${API}/publicaciones`);
    const datosPublicaciones = await publicaciones.json();

    console.log('3. Publicaciones:');
    console.log(JSON.stringify(datosPublicaciones, null, 2));
}

ejecutar().catch(error => {
    console.error('Error en la prueba:', error.message);
});
