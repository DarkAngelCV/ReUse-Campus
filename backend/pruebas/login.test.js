async function probarInicioSesion() {
    try {
        const respuesta = await fetch(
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

        const resultado = await respuesta.json();

        console.log('Código HTTP:', respuesta.status);
        console.log('Respuesta del servidor:');

        if (resultado.token) {
            console.log('Inicio de sesión exitoso');
            console.log('Token JWT recibido correctamente');
            console.log('Usuario:', resultado.usuario);
        } else {
            console.log(JSON.stringify(resultado, null, 2));
        }

    } catch (error) {
        console.error('Error al realizar la prueba:', error.message);
    }
}

probarInicioSesion();
