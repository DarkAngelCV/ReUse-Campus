async function probarPublicaciones() {
    try {
        const respuestaLogin = await fetch(
            'http://localhost:3000/api/usuarios/login',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    correo: 'cristian@reusecampus.cl',
                    password: '123456'
                })
            }
        );

        const datosLogin = await respuestaLogin.json();

        if (!respuestaLogin.ok) {
            console.log('Error al iniciar sesión:', datosLogin);
            return;
        }

        const token = datosLogin.token;

        console.log('1. Inicio de sesión: CORRECTO');

        const respuestaCrear = await fetch(
            'http://localhost:3000/api/publicaciones',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    titulo: 'Libro de programación',
                    descripcion: 'Libro de programación en buen estado para reutilizar.',
                    categoria: 'Libros',
                    modalidad: 'DONACIÓN'
                })
            }
        );

        const datosCrear = await respuestaCrear.json();

        console.log('2. Código al crear:', respuestaCrear.status);
        console.log(JSON.stringify(datosCrear, null, 2));

        const respuestaLista = await fetch(
            'http://localhost:3000/api/publicaciones'
        );

        const datosLista = await respuestaLista.json();

        console.log('3. Código al consultar:', respuestaLista.status);
        console.log(JSON.stringify(datosLista, null, 2));

        // 4. Intentar crear una publicación sin token
        const respuestaSinToken = await fetch(
            'http://localhost:3000/api/publicaciones',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    titulo: 'Publicación sin autorización',
                    descripcion: 'Esta publicación no debería crearse.',
                    categoria: 'Otros',
                    modalidad: 'DONACIÓN'
                })
            }
        );

        console.log(
            '4. Creación sin token:',
            respuestaSinToken.status
        );

    } catch (error) {
        console.error('Error durante la prueba:', error.message);
    }
}

probarPublicaciones();
