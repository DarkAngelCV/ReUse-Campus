@'

\# ReUse Campus



\## Descripción



ReUse Campus es una aplicación web desarrollada para facilitar la donación y el intercambio de objetos entre estudiantes. La plataforma permite publicar artículos que ya no se utilizan, consultar publicaciones disponibles, enviar solicitudes y coordinar las entregas entre usuarios.



El objetivo es fomentar la reutilización de recursos dentro de la comunidad universitaria.



\## Tecnologías utilizadas



\### Frontend

\- Angular 22

\- TypeScript

\- HTML y CSS

\- HttpClient para la comunicación con la API



\### Backend

\- Node.js

\- Express

\- JavaScript

\- MySQL 8

\- mysql2

\- JSON Web Token (JWT)

\- bcryptjs



\## Funcionalidades principales



\- Registro e inicio de sesión de usuarios.

\- Autenticación mediante tokens JWT.

\- Catálogo de publicaciones disponibles.

\- Creación, edición y cancelación de publicaciones propias.

\- Solicitud de objetos publicados por otros usuarios.

\- Consulta y administración de solicitudes recibidas.

\- Aceptación o rechazo de solicitudes por parte del propietario.

\- Rechazo automático de otras solicitudes pendientes cuando se acepta una.

\- Registro y seguimiento de entregas.

\- Confirmación de entrega por parte del propietario.

\- Historial de solicitudes y entregas.



\## Reglas de negocio



El sistema contempla las siguientes reglas:



\- Un usuario no puede solicitar una publicación propia.

\- Solo se pueden solicitar publicaciones disponibles.

\- Un usuario no puede mantener solicitudes pendientes duplicadas para una misma publicación.

\- El propietario es quien puede aceptar o rechazar las solicitudes recibidas.

\- Una publicación solo puede tener una solicitud aceptada.

\- Al aceptar una solicitud, la publicación pasa a estado RESERVADA y las demás solicitudes pendientes se rechazan automáticamente.

\- La aceptación genera una entrega en estado PENDIENTE.

\- Solo el propietario puede confirmar la entrega.

\- Al completar la entrega, esta cambia a COMPLETADA y la publicación pasa a ENTREGADA.

\- Las solicitudes y publicaciones conservan su historial; no se eliminan físicamente mediante las operaciones habituales.



Las reglas importantes se validan en el backend para evitar que puedan omitirse desde el frontend.



\## Base de datos



La aplicación utiliza MySQL y una base de datos llamada `reuse\_campus`.



La base de datos contiene cuatro tablas principales:



| Tabla | Descripción |

|---|---|

| usuarios | Almacena los datos de los usuarios y sus roles. |

| publicaciones | Registra los objetos disponibles para donación o intercambio. |

| solicitudes | Almacena las solicitudes realizadas por los usuarios. |

| entregas | Registra los acuerdos y el estado de las entregas. |



El script de creación de la estructura se encuentra en:



`backend/database/reuse\_campus.sql`



\### Configuración de la base de datos



1\. Abrir MySQL.

2\. Ejecutar el archivo `backend/database/reuse\_campus.sql`.

3\. Verificar que se haya creado la base de datos `reuse\_campus`.



Desde MySQL también se puede ejecutar:



```sql

SOURCE C:/ruta/ReUse-Campus/backend/database/reuse\_campus.sql;

