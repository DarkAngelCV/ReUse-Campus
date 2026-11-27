const BASE_URL = 'http://localhost:3000/api';

async function ejecutarPruebas() {
    console.log('\n===== PRUEBAS DE GESTIÓN DE PUBLICACIONES =====\n');

    const login = await fetch(`${BASE_URL}/usuarios/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            correo: 'cristian@reusecampus.cl',
            password: '123456'
        })
    });

    const datosLogin = await login.json();
    const token = datosLogin.token;

    console.log('1. Inicio de sesión:', login.status);

    if (!token) {
        throw new Error('No se pudo obtener el token');
    }

    const headers = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
    };

    const respuestaMias = await fetch(
        `${BASE_URL}/publicaciones/mis-publicaciones`,
        { headers }
    );

    const datosMias = await respuestaMias.json();

    console.log('\n2. Mis publicaciones:', respuestaMias.status);
    console.log('Total:', datosMias.total);

    const respuestaCrear = await fetch(
        `${BASE_URL}/publicaciones`,
        {
            method: 'POST',
            headers,
            body: JSON.stringify({
                titulo: 'Publicación para editar',
                descripcion: 'Publicación creada para probar su edición y cancelación.',
                categoria: 'Libros',
                modalidad: 'DONACIÓN'
            })
        }
    );

    const datosCrear = await respuestaCrear.json();
    const publicacionId = datosCrear.publicacion?.id;

    console.log('\n3. Crear publicación de prueba:', respuestaCrear.status);
    console.log('ID:', publicacionId);

    if (!publicacionId) {
        throw new Error('No se pudo crear la publicación de prueba');
    }

    const respuestaEditar = await fetch(
        `${BASE_URL}/publicaciones/${publicacionId}`,
        {
            method: 'PUT',
            headers,
            body: JSON.stringify({
                titulo: 'Publicación editada correctamente',
                descripcion: 'Se modificó la descripción de prueba.',
                categoria: 'Material de estudio',
                modalidad: 'INTERCAMBIO'
            })
        }
    );

    console.log('\n4. Editar publicación:', respuestaEditar.status);
    console.log(await respuestaEditar.json());

    const respuestaInexistente = await fetch(
        `${BASE_URL}/publicaciones/99999`,
        {
            method: 'PUT',
            headers,
            body: JSON.stringify({
                titulo: 'Publicación inexistente',
                descripcion: 'Prueba',
                categoria: 'Libros',
                modalidad: 'DONACIÓN'
            })
        }
    );

    console.log('\n5. Editar publicación inexistente:', respuestaInexistente.status);
    console.log(await respuestaInexistente.json());

    const respuestaCancelar = await fetch(
        `${BASE_URL}/publicaciones/${publicacionId}/cancelar`,
        {
            method: 'PUT',
            headers
        }
    );

    console.log('\n6. Cancelar publicación:', respuestaCancelar.status);
    console.log(await respuestaCancelar.json());

    const respuestaCancelarNuevamente = await fetch(
        `${BASE_URL}/publicaciones/${publicacionId}/cancelar`,
        {
            method: 'PUT',
            headers
        }
    );

    console.log('\n7. Cancelar nuevamente:', respuestaCancelarNuevamente.status);
    console.log(await respuestaCancelarNuevamente.json());
}

ejecutarPruebas().catch(error => {
    console.error('\nERROR EN LAS PRUEBAS:', error);
});
