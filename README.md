# ReUse Campus

## Descripción

ReUse Campus es una aplicación web desarrollada para facilitar la donación y el intercambio de objetos entre estudiantes. La plataforma permite publicar artículos que ya no se utilizan, consultar publicaciones disponibles, enviar solicitudes y coordinar las entregas entre usuarios.

El objetivo es fomentar la reutilización de recursos dentro de la comunidad universitaria.

## Tecnologías utilizadas

### Frontend
- Angular 22
- TypeScript
- HTML y CSS
- HttpClient para la comunicación con la API

### Backend
- Node.js
- Express
- JavaScript
- MySQL 8
- mysql2
- JSON Web Token (JWT)
- bcryptjs

## Funcionalidades principales

- Registro e inicio de sesión de usuarios.
- Autenticación mediante tokens JWT.
- Catálogo de publicaciones disponibles.
- Creación, edición y cancelación de publicaciones propias.
- Solicitud de objetos publicados por otros usuarios.
- Consulta y administración de solicitudes recibidas.
- Aceptación o rechazo de solicitudes por parte del propietario.
- Rechazo automático de otras solicitudes pendientes cuando se acepta una.
- Registro y seguimiento de entregas.
- Confirmación de entrega por parte del propietario.
- Historial de solicitudes y entregas.

## Reglas de negocio

El sistema contempla las siguientes reglas:

- Un usuario no puede solicitar una publicación propia.
- Solo se pueden solicitar publicaciones disponibles.
- Un usuario no puede mantener solicitudes pendientes duplicadas para una misma publicación.
- El propietario es quien puede aceptar o rechazar las solicitudes recibidas.
- Una publicación solo puede tener una solicitud aceptada.
- Al aceptar una solicitud, la publicación pasa a estado `RESERVADA` y las demás solicitudes pendientes se rechazan automáticamente.
- La aceptación genera una entrega en estado `PENDIENTE`.
- Solo el propietario puede confirmar la entrega.
- Al completar la entrega, esta cambia a `COMPLETADA` y la publicación pasa a `ENTREGADA`.
- Las solicitudes y publicaciones conservan su historial; no se eliminan físicamente mediante las operaciones habituales.

Las reglas importantes se validan en el backend para evitar que puedan omitirse desde el frontend.

## Base de datos

La aplicación utiliza MySQL y una base de datos llamada `reuse_campus`.

La base de datos contiene cuatro tablas principales:

| Tabla | Descripción |
|---|---|
| usuarios | Almacena los datos de los usuarios y sus roles. |
| publicaciones | Registra los objetos disponibles para donación o intercambio. |
| solicitudes | Almacena las solicitudes realizadas por los usuarios. |
| entregas | Registra los acuerdos y el estado de las entregas. |

El script de creación de la estructura se encuentra en:

`backend/database/reuse_campus.sql`

### Configuración de la base de datos

1. Abrir MySQL.
2. Ejecutar el archivo `backend/database/reuse_campus.sql`.
3. Verificar que se haya creado la base de datos `reuse_campus`.

Desde MySQL también se puede ejecutar:

```sql
SOURCE C:/ruta/ReUse-Campus/backend/database/reuse_campus.sql;
```

## Instalación y ejecución

### 1. Clonar el repositorio

```bash
git clone https://github.com/DarkAngelCV/ReUse-Campus.git
cd ReUse-Campus
```

### 2. Configurar el backend

Entrar a la carpeta:

```bash
cd backend
```

Instalar dependencias:

```bash
npm install
```

Crear un archivo `.env` tomando como referencia `.env.example` y completar los datos de conexión a MySQL y el secreto JWT.

Ejemplo:

```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_clave_mysql
DB_NAME=reuse_campus
JWT_SECRET=una_clave_secreta
```

Iniciar el servidor:

```bash
npm run dev
```

El backend estará disponible en `http://localhost:3000`.

### 3. Configurar el frontend

Abrir otra terminal y entrar a la carpeta `frontend`:

```bash
cd frontend
npm install
```

Iniciar Angular:

```bash
npm start
```

La aplicación estará disponible en `http://localhost:4200`.

## Estructura del proyecto

```text
ReUse-Campus/
├── backend/
│   ├── database/
│   ├── pruebas/
│   └── src/
│       ├── config/
│       ├── middleware/
│       ├── usuarios/
│       ├── publicaciones/
│       ├── solicitudes/
│       └── entregas/
├── frontend/
│   └── src/
│       └── app/
│           ├── core/
│           └── pages/
└── README.md
```

## Pruebas realizadas

Se realizaron pruebas de registro e inicio de sesión, creación y administración de publicaciones, envío y cancelación de solicitudes, aceptación y rechazo de solicitudes, y confirmación de entregas.

También se probó el flujo completo: un usuario publica un objeto, otro usuario lo solicita, el propietario acepta la solicitud y finalmente confirma la entrega. Se verificó que ambos usuarios puedan consultar el historial correspondiente.

## Autor

Cristian Vasquez

## Uso de inteligencia artificial

Se utilizaron herramientas de inteligencia artificial como apoyo para resolver errores, revisar código, orientar la implementación de funcionalidades y elaborar documentación. Las soluciones fueron revisadas, adaptadas y probadas durante el desarrollo del proyecto.