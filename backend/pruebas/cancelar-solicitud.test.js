const API = 'http://localhost:3000/api';

async function iniciarSesion(correo, password) {
  const respuesta = await fetch(`${API}/usuarios/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ correo, password }),
  });

  const datos = await respuesta.json();

  if (!respuesta.ok) {
    throw new Error(`Error al iniciar sesión: ${JSON.stringify(datos)}`);
  }

  return datos.token;
}

async function ejecutar() {
  const tokenPropietario = await iniciarSesion(
    'cristian@reusecampus.cl',
    '123456',
  );

  const tokenSolicitante = await iniciarSesion(
    'prueba@reusecampus.cl',
    '123456',
  );

  const respuestaPublicacion = await fetch(`${API}/publicaciones`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${tokenPropietario}`,
    },
    body: JSON.stringify({
      titulo: 'Cuaderno para prueba de cancelación',
      descripcion: 'Cuaderno en buen estado para probar solicitudes.',
      categoria: 'Útiles',
      modalidad: 'DONACIÓN',
    }),
  });

  const publicacion = await respuestaPublicacion.json();
  console.log('\n1. Publicación creada:', respuestaPublicacion.status, publicacion);

  if (!respuestaPublicacion.ok) {
    throw new Error('No se pudo crear la publicación.');
  }

  const respuestaSolicitud = await fetch(`${API}/solicitudes`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${tokenSolicitante}`,
    },
    body: JSON.stringify({
      publicacionId: publicacion.publicacion.id,
      mensaje: 'Me interesa recibir este cuaderno.',
    }),
  });

  const solicitud = await respuestaSolicitud.json();
  console.log('\n2. Solicitud creada:', respuestaSolicitud.status, solicitud);

  if (!respuestaSolicitud.ok) {
    throw new Error('No se pudo crear la solicitud.');
  }

  const intentoPropietario = await fetch(
    `${API}/solicitudes/${solicitud.solicitud.id}/cancelar`,
    {
      method: 'PUT',
      headers: { Authorization: `Bearer ${tokenPropietario}` },
    },
  );

  console.log(
    '\n3. Cancelación por propietario (esperado 403):',
    intentoPropietario.status,
    await intentoPropietario.json(),
  );

  const cancelacion = await fetch(
    `${API}/solicitudes/${solicitud.solicitud.id}/cancelar`,
    {
      method: 'PUT',
      headers: { Authorization: `Bearer ${tokenSolicitante}` },
    },
  );

  console.log(
    '\n4. Cancelación por solicitante (esperado 200):',
    cancelacion.status,
    await cancelacion.json(),
  );

  const segundaCancelacion = await fetch(
    `${API}/solicitudes/${solicitud.solicitud.id}/cancelar`,
    {
      method: 'PUT',
      headers: { Authorization: `Bearer ${tokenSolicitante}` },
    },
  );

  console.log(
    '\n5. Segunda cancelación (esperado 409):',
    segundaCancelacion.status,
    await segundaCancelacion.json(),
  );
}

ejecutar().catch((error) => {
  console.error('\nERROR EN LA PRUEBA:', error.message);
});
