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
        `${API}/entregas/1/completar`,
        {
            method: 'PUT',
            headers: {
                Authorization: `Bearer ${tokenSolicitante}`
            }
        }
    );

    console.log(
        '1. Completar como solicitante:',
        intentoNoAutorizado.status
    );
    console.log(await intentoNoAutorizado.json());

    const completar = await fetch(
        `${API}/entregas/1/completar`,
        {
            method: 'PUT',
            headers: {
                Authorization: `Bearer ${tokenPropietario}`
            }
        }
    );

    console.log('2. Completar como propietario:', completar.status);
    console.log(JSON.stringify(await completar.json(), null, 2));

    const completarNuevamente = await fetch(
        `${API}/entregas/1/completar`,
        {
            method: 'PUT',
            headers: {
                Authorization: `Bearer ${tokenPropietario}`
            }
        }
    );

    console.log(
        '3. Completar nuevamente:',
        completarNuevamente.status
    );
    console.log(await completarNuevamente.json());

    const publicaciones = await fetch(`${API}/publicaciones`);
    const datosPublicaciones = await publicaciones.json();

    console.log('4. Estado final de las publicaciones:');
    console.log(JSON.stringify(datosPublicaciones, null, 2));
}

ejecutar().catch(error => {
    console.error('Error en la prueba:', error.message);
});
