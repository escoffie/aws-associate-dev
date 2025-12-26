# 01: AWS IAM (Identity and Access Management)

**IAM** es un servicio global y el pilar de la seguridad en AWS. Permite gestionar el acceso a los servicios y recursos de AWS de forma segura.

[Anterior: Conceptos Generales](../00-conceptos-generales.md) | [Siguiente: EC2 (Elastic Compute Cloud)](./02-ec2.md)

---

## Principios Fundamentales de IAM

-   **Usuarios (Users):** Son las entidades finales (personas, aplicaciones) que interactúan con AWS. Al crear una cuenta de AWS, se genera un **usuario raíz (root user)**, que tiene acceso completo a todos los recursos. La mejor práctica es no utilizar el usuario raíz para las tareas diarias. En su lugar, crea usuarios de IAM con permisos limitados.
-   **Grupos (Groups):** Un grupo es una colección de usuarios. Los grupos permiten especificar permisos para un conjunto de usuarios, lo que facilita la gestión. Un usuario puede pertenecer a múltiples grupos, pero un grupo no puede contener a otros grupos.
-   **Políticas (Policies):** Son documentos JSON que definen uno o más permisos. Las políticas se pueden adjuntar a usuarios, grupos o roles para definir qué acciones pueden realizar sobre qué recursos.
-   **Principio de Privilegio Mínimo (Least Privilege Principle):** Es un concepto de seguridad fundamental. Significa que solo debes otorgar los permisos mínimos necesarios para que una entidad (usuario, rol) realice sus tareas, y nada más.

## MFA (Multi-Factor Authentication)

MFA proporciona una capa adicional de seguridad además de tu nombre de usuario y contraseña. Requiere una segunda forma de autenticación de un dispositivo que posees.

-   **MFA =** Algo que sabes (contraseña) + Algo que tienes (dispositivo de seguridad).

### Opciones de MFA (Importante para el examen):

-   **Dispositivo MFA Virtual:** Aplicaciones como Google Authenticator o Authy. Es la opción más común.
-   **Llave de Seguridad U2F (Universal 2nd Factor):** Un dispositivo físico como una YubiKey.
-   **Dispositivo de Llavero de Hardware (Hardware Key Fob):** Proporcionado por terceros como Gemalto.
-   **Dispositivo de Llavero de Hardware para AWS GovCloud (US):** Proporcionado por SurePassID.

## Roles de IAM para Servicios

-   Un **Rol de IAM** es una identidad de IAM que puedes crear en tu cuenta y que tiene permisos específicos. Es similar a un usuario, pero no está asociado a una persona específica.
-   Los roles están destinados a ser asumidos por entidades que los necesiten, como una **instancia EC2**, una **función Lambda** o un servicio de AWS que necesita realizar acciones en tu nombre.
-   Proporcionan credenciales de seguridad temporales y son la forma más segura de otorgar acceso a los servicios de AWS. Una instancia EC2 puede tener un rol adjunto para acceder, por ejemplo, a un bucket de S3.

> **Regla de Oro:** Nunca almacenes tus claves de acceso de IAM (Access Keys) directamente en una instancia EC2. En su lugar, utiliza **Roles de IAM**.

## Herramientas de Seguridad de IAM

-   **IAM Credentials Report (a nivel de cuenta):** Es un informe que lista todos los usuarios de tu cuenta y el estado de sus diversas credenciales, incluyendo contraseñas, claves de acceso y dispositivos MFA. Es útil para auditorías.
-   **IAM Access Advisor (a nivel de usuario):** Muestra los permisos de servicio otorgados a un usuario y cuándo se accedió por última vez a esos servicios. Es invaluable para aplicar el principio de privilegio mínimo, ya que te ayuda a identificar y remover permisos innecesarios.

---

### 🤔 Posibles Preguntas de Examen

1.  **Pregunta:** Un desarrollador necesita que su aplicación, desplegada en una instancia EC2, pueda leer objetos de un bucket de S3. ¿Cuál es la forma más segura y recomendada de otorgar estos permisos?
    *   **a)** Generar claves de acceso (Access Keys) para un usuario de IAM y guardarlas en un archivo de configuración en la instancia EC2.
    *   **b)** Crear un Rol de IAM con permisos de solo lectura para S3 y asociarlo a la instancia EC2.
    *   **c)** Hacer público el bucket de S3 para que cualquiera pueda leerlo.
    *   **d)** Usar las credenciales del usuario raíz en la aplicación.

    **Respuesta:** b) Crear un Rol de IAM. Esto evita la necesidad de almacenar credenciales a largo plazo en la instancia y utiliza credenciales temporales que se rotan automáticamente, lo cual es mucho más seguro.

2.  **Pregunta:** Un administrador de seguridad quiere asegurarse de que todos los desarrolladores de un equipo tengan los mismos permisos para acceder a los repositorios de CodeCommit. ¿Cuál es la forma más eficiente de gestionar estos permisos?
    *   **a)** Adjuntar una política de IAM individualmente a cada desarrollador.
    *   **b)** Crear un grupo de IAM para el equipo, adjuntar la política de permisos al grupo y añadir a todos los desarrolladores a ese grupo.
    *   **c)** Pedirle a cada desarrollador que cree sus propias políticas según las necesite.
    *   **d)** Crear un rol para cada desarrollador.

    **Respuesta:** b) Crear un grupo de IAM. Los grupos simplifican la administración de permisos para múltiples usuarios.

3.  **Pregunta:** Un auditor necesita revisar qué servicios de AWS ha estado utilizando un usuario específico en los últimos 90 días para determinar si tiene permisos excesivos. ¿Qué herramienta de IAM debería utilizar el auditor?
    *   **a)** IAM Credentials Report.
    *   **b)** AWS CloudTrail.
    *   **c)** IAM Access Advisor.
    *   **d)** AWS Config.

    **Respuesta:** c) IAM Access Advisor. Esta herramienta está diseñada específicamente para mostrar cuándo se usaron por última vez los permisos de servicio de un usuario.

[Anterior: Conceptos Generales](../00-conceptos-generales.md) | [Siguiente: EC2 (Elastic Compute Cloud)](./02-ec2.md)
