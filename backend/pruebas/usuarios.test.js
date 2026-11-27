async function probarRegistro() {
    try {
        const respuesta = await fetch(
            'http://localhost:3000/api/usuarios/registro',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    nombre: 'Cristian',
                    correo: 'cristian@reusecampus.cl',
                    password: '123456'
                })
            }
        );

        const resultado = await respuesta.json();

        console.log('Código HTTP:', respuesta.status);
        console.log('Respuesta del servidor:');
        console.log(JSON.stringify(resultado, null, 2));

    } catch (error) {
        console.error('Error al realizar la prueba:', error.message);
    }
}

probarRegistro();
