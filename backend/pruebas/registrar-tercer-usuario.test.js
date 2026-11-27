const API = 'http://localhost:3000/api';

async function ejecutar() {
    const respuesta = await fetch(`${API}/usuarios/registro`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            nombre: 'Segundo Solicitante',
            correo: 'segundo@reusecampus.cl',
            password: '123456'
        })
    });

    const datos = await respuesta.json();

    console.log('Registro del tercer usuario:', respuesta.status);
    console.log(JSON.stringify(datos, null, 2));
}

ejecutar().catch(error => {
    console.error('Error:', error.message);
});
