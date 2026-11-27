async function probarAutenticacion() {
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

        const respuestaPerfil = await fetch(
            'http://localhost:3000/api/usuarios/perfil',
            {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const datosPerfil = await respuestaPerfil.json();

        console.log('2. Código HTTP:', respuestaPerfil.status);
        console.log('3. Respuesta del perfil:');
        console.log(JSON.stringify(datosPerfil, null, 2));

        const respuestaSinToken = await fetch(
            'http://localhost:3000/api/usuarios/perfil'
        );

        console.log(
            '4. Acceso sin token:',
            respuestaSinToken.status
        );

    } catch (error) {
        console.error('Error durante la prueba:', error.message);
    }
}

probarAutenticacion();
