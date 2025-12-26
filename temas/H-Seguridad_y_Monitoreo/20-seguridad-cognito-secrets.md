# 16: Seguridad (Cognito, Secrets Manager, SSM)

Esta sección cubre servicios esenciales para gestionar la identidad de los usuarios, los secretos de las aplicaciones y la configuración de forma segura.

[Anterior: Monitoreo y Observabilidad (CloudWatch, X-Ray)](./15-cloudwatch-xray.md) | [Siguiente: Volver al Índice](../../README.md)

---

## Amazon Cognito

**Cognito** es un servicio que proporciona autenticación, autorización y administración de usuarios para tus aplicaciones web y móviles.

### Cognito User Pools (Grupos de Usuarios)
-   **¿Qué son?** Son directorios de usuarios. Un User Pool se encarga de todo el ciclo de vida del usuario: registro, inicio de sesión, recuperación de contraseña, etc.
-   **Autenticación:** Después de una autenticación exitosa, el User Pool devuelve **Tokens Web JSON (JWT)**, que incluyen un `id_token`, `access_token`, y `refresh_token`.
-   **Integración:** Estos tokens se pueden usar para autenticar llamadas a tus propios backends o para autorizar el acceso a **Amazon API Gateway** usando el autorizador de Cognito.
-   **Federación:** Pueden federarse con proveedores de identidad social como Google, Facebook y Apple.

### Cognito Identity Pools (Grupos de Identidades)
-   **¿Qué son?** Su propósito principal es otorgar a los usuarios **credenciales temporales de AWS** para que puedan acceder directamente a otros servicios de AWS.
-   **¿Cómo funcionan?** Un Identity Pool puede tomar la identidad de un usuario (ya sea un usuario autenticado de un User Pool, de Google, o incluso un usuario anónimo) y proporcionarle un Rol de IAM temporal con permisos limitados.
-   **Caso de Uso:** Una aplicación móvil que permite a los usuarios subir archivos directamente a un bucket de S3. El usuario se autentica (o no, si es anónimo), Cognito Identity Pool le da credenciales temporales, y la aplicación usa esas credenciales para firmar la solicitud de subida a S3.

**User Pools vs. Identity Pools (Concepto Clave):**
-   Usa **User Pools** cuando necesites manejar el registro e inicio de sesión de usuarios para tu aplicación (autenticación).
-   Usa **Identity Pools** cuando necesites autorizar a tus usuarios (autenticados o no) a acceder a recursos de AWS.

---

## AWS Secrets Manager vs. SSM Parameter Store

Ambos servicios te ayudan a eliminar las credenciales y la configuración codificadas (hardcoded) de tu código.

### AWS Systems Manager (SSM) Parameter Store
-   **¿Qué es?** Proporciona almacenamiento seguro y jerárquico para datos de configuración y secretos.
-   **Datos que almacena:** Cadenas de conexión a bases de datos, contraseñas, claves de API, URLs de endpoints, etc.
-   **Tipos de Parámetros:** `String`, `StringList`, y `SecureString` (que se cifra con una clave de KMS).
-   **Organización:** Los parámetros se pueden organizar en jerarquías (ej: `/mi-app/prod/db-password`), lo que facilita la gestión.
-   **Costo:** El nivel estándar es gratuito para un número generoso de parámetros y llamadas a la API. El nivel avanzado tiene un costo, pero ofrece más capacidad y políticas de parámetros.

### AWS Secrets Manager
-   **¿Qué es?** Un servicio diseñado específicamente para gestionar el ciclo de vida de los **secretos**.
-   **Característica Clave: Rotación Automática de Secretos:** Secrets Manager puede rotar automáticamente las credenciales de forma nativa para servicios como **RDS, DocumentDB y Redshift**. Esto se hace a través de una función Lambda que Secrets Manager gestiona por ti.
-   **Integración:** Se integra de forma similar a Parameter Store; tu aplicación llama a la API de Secrets Manager en tiempo de ejecución para recuperar el secreto.
-   **Costo:** Es más caro que Parameter Store. Pagas por cada secreto almacenado y por cada llamada a la API.

### ¿Cuándo usar cuál?

| Característica | SSM Parameter Store | AWS Secrets Manager |
| :--- | :--- | :--- |
| **Propósito Principal**| Configuración general y secretos | Gestión del ciclo de vida de secretos |
| **Rotación Automática**| No (requiere implementación manual) | **Sí, de forma nativa para servicios soportados** |
| **Costo** | Más barato (nivel estándar gratuito) | Más caro (pago por secreto y por API call) |
| **Generación de Secretos**| No | Puede generar contraseñas aleatorias. |

**Regla General:** Si necesitas **rotación automática de credenciales**, usa **Secrets Manager**. Para todo lo demás (configuración, secretos que no rotan), **SSM Parameter Store** suele ser la opción más simple y rentable.

---

### 🤔 Posibles Preguntas de Examen

1.  **Pregunta:** Estás construyendo una aplicación móvil que necesita permitir a los usuarios iniciar sesión con su cuenta de Facebook y luego subir su foto de perfil directamente a una carpeta específica dentro de un bucket de S3. ¿Qué combinación de servicios es la más adecuada?
    *   **a)** Un Cognito User Pool para manejar el login y luego pasar las credenciales de IAM al cliente.
    *   **b)** Un Cognito Identity Pool para federar la identidad de Facebook, obtener credenciales temporales de AWS y permitir el acceso a S3.
    *   **c)** Un Autorizador Lambda en API Gateway que le da al usuario una URL prefirmada de S3.
    *   **d)** Crear un usuario de IAM para cada usuario de Facebook.

    **Respuesta:** b) Cognito Identity Pool es el servicio diseñado para este caso de uso: federar una identidad de un proveedor externo y cambiarla por credenciales temporales de AWS para acceder a servicios como S3.

2.  **Pregunta:** Una aplicación necesita conectarse a una base de datos Amazon RDS. La política de seguridad de la empresa exige que las credenciales de la base de datos se roten automáticamente cada 30 días. ¿Cuál es el mejor lugar para almacenar y gestionar estas credenciales?
    *   **a)** En un archivo de configuración cifrado dentro del repositorio de Git.
    *   **b)** En AWS SSM Parameter Store como un `SecureString`.
    *   **c)** En AWS Secrets Manager.
    *   **d)** Como variables de entorno en la instancia EC2.

    **Respuesta:** c) AWS Secrets Manager. La palabra clave es **"rotación automática"**. Secrets Manager es el único servicio que ofrece esta funcionalidad de forma nativa para RDS.

3.  **Pregunta:** Un desarrollador necesita almacenar la URL de un endpoint de una API externa que su aplicación necesita invocar. Este valor no es un secreto, pero quiere evitar codificarlo en el código fuente para poder cambiarlo fácilmente entre los entornos de desarrollo y producción. ¿Cuál es la solución más simple y rentable?
    *   **a)** AWS Secrets Manager.
    *   **b)** AWS SSM Parameter Store como un parámetro de tipo `String`.
    *   **c)** Un bucket de S3 con un archivo de configuración.
    *   **d)** Un registro TXT en Route 53.

    **Respuesta:** b) SSM Parameter Store es ideal para almacenar datos de configuración como URLs. Como no es un secreto, un parámetro `String` simple es suficiente y, en el nivel estándar, gratuito.

[Anterior: Monitoreo y Observabilidad (CloudWatch, X-Ray)](./15-cloudwatch-xray.md) | [Siguiente: Volver al Índice](../../README.md)
