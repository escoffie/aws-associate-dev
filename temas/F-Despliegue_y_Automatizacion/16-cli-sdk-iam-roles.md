# 12: CLI, SDK, Roles de IAM y Políticas

Esta sección cubre cómo los desarrolladores interactúan con AWS de forma programática y los mecanismos de autenticación y limitación que deben conocer.

[Anterior: Mensajería (SQS, SNS, Kinesis)](../F-Mensajeria/11-sqs-sns-kinesis.md) | [Siguiente: AWS CloudFormation](./13-cloudformation.md)

---

## EC2 Instance Metadata Service (IMDS)

-   El IMDS es un servicio disponible en todas las instancias EC2 que permite a la instancia "aprender sobre sí misma" sin necesidad de un rol de IAM explícito para esa tarea.
-   **¿Cómo se accede?** Desde la propia instancia, a través de una dirección IP especial: `http://169.254.169.254/latest/meta-data/`.
-   **¿Qué información proporciona?** Datos como el ID de la instancia, la AMI, los Security Groups, y muy importante, las **credenciales temporales del rol de IAM asociado a la instancia**.
-   **IMDSv1 vs. IMDSv2 (Concepto Clave):**
    -   **IMDSv1:** El modelo original. Es una simple solicitud `GET`.
    -   **IMDSv2:** Más seguro. Introduce la autenticación basada en sesión. Primero debes hacer una solicitud `PUT` para obtener un token de sesión, y luego usar ese token en las solicitudes `GET` posteriores. Esto mitiga ciertos tipos de ataques como los SSRF (Server-Side Request Forgery). **Es la versión recomendada.**
-   **Importante:** Puedes obtener el nombre del rol de IAM desde los metadatos, pero no los detalles de la política de IAM adjunta.

## AWS CLI y SDK

-   **CLI (Command Line Interface):** Una herramienta para gestionar tus servicios de AWS desde la línea de comandos.
-   **SDK (Software Development Kit):** Bibliotecas para diferentes lenguajes de programación (Python, Java, JavaScript, etc.) que facilitan la integración de tu código con las APIs de AWS.

### MFA con la CLI
-   Para usar la CLI con un usuario de IAM que requiere MFA, no puedes usar las `Access Keys` directamente.
-   Debes obtener credenciales de sesión temporales ejecutando el comando `aws sts get-session-token` y proporcionando el ARN de tu dispositivo MFA y un código de token.
-   Estas credenciales temporales se configuran luego como variables de entorno o en un perfil de la CLI para ser utilizadas.

### Cadena de Proveedores de Credenciales (Credentials Provider Chain) - Concepto Clave

Cuando ejecutas un comando de la CLI o una acción del SDK, AWS busca credenciales en un **orden específico**. El primero que encuentra, lo usa. Entender este orden es crucial para depurar problemas de permisos.

El orden típico para la **CLI** es:
1.  **Opciones de la línea de comandos:** `--region`, `--profile`, etc.
2.  **Variables de entorno:** `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_SESSION_TOKEN`.
3.  **Archivo de credenciales de la CLI:** `~/.aws/credentials`.
4.  **Archivo de configuración de la CLI:** `~/.aws/config`.
5.  **Credenciales de contenedor:** Para tareas de ECS.
6.  **Credenciales del perfil de la instancia:** El rol de IAM asociado a la instancia EC2 (a través del IMDS).

Los SDKs tienen un orden similar, aunque puede haber pequeñas variaciones (ej: el SDK de Java busca primero en las propiedades del sistema de Java). **El perfil de instancia (Instance Profile) suele ser la última opción, lo que lo convierte en el método de último recurso y el estándar para aplicaciones que se ejecutan en EC2.**

## Límites y Cuotas de AWS

-   **Límites de API (API Rate Limits):** AWS impone un límite en el número de llamadas a la API que puedes hacer por segundo para evitar el abuso y garantizar la estabilidad del servicio. Por ejemplo, `GetObject` de S3 tiene un límite de 5500 GETs por segundo por prefijo.
    -   **¿Qué hacer si te los encuentras?**
        -   Si recibes errores de `ThrottlingException` de forma intermitente, la solución estándar es implementar un mecanismo de **retroceso exponencial (Exponential Backoff)**. Esto significa reintentar la llamada fallida después de una espera, duplicando el tiempo de espera en cada reintento. Los SDK de AWS ya lo implementan por defecto.
-   **Cuotas de Servicio (Service Quotas):** Son límites en el número de recursos que puedes crear en tu cuenta. Por ejemplo, un número máximo de instancias EC2 que puedes tener en ejecución.
    -   **¿Qué hacer si te los encuentras?** A diferencia de los límites de API, estos son límites "duros". Si necesitas más recursos, debes solicitar un aumento de la cuota a través de la consola de AWS.

---

### 🤔 Posibles Preguntas de Examen

1.  **Pregunta:** Un desarrollador ha configurado las credenciales de AWS en su archivo `~/.aws/credentials` y también ha exportado diferentes credenciales como variables de entorno (`AWS_ACCESS_KEY_ID`, etc.). Cuando ejecuta un comando de la CLI de AWS, ¿qué credenciales se utilizarán?
    *   **a)** Las del archivo `~/.aws/credentials`.
    *   **b)** Las de las variables de entorno.
    *   **c)** Las del rol de IAM de la instancia EC2, si existe.
    *   **d)** La CLI dará un error por conflicto de credenciales.

    **Respuesta:** b) Las de las variables de entorno. Según la cadena de proveedores de credenciales, las variables de entorno tienen prioridad sobre el archivo de credenciales.

2.  **Pregunta:** Una aplicación que se ejecuta en una instancia EC2 está realizando un gran número de llamadas a la API de DynamoDB y empieza a recibir errores `ProvisionedThroughputExceededException`. ¿Cuál es la causa más probable y la solución?
    *   **a)** Es un error de `ThrottlingException` y la aplicación debería implementar Exponential Backoff.
    *   **b)** La tabla de DynamoDB no tiene suficiente capacidad de lectura/escritura provisionada. La solución es aumentar la capacidad o usar el modo On-Demand.
    *   **c)** El rol de IAM de la instancia no tiene permisos para acceder a DynamoDB.
    *   **d)** Se ha alcanzado la cuota de servicio para el número de tablas de DynamoDB en la cuenta.

    **Respuesta:** b) Este error específico de DynamoDB indica que las llamadas están superando la capacidad provisionada de la tabla, no un límite de API genérico. La solución es aumentar la capacidad de la tabla. Aunque el concepto es similar al throttling, el nombre del error y la solución son específicos del servicio. *Nota: Si el error fuera un `ThrottlingException` genérico de una API, la respuesta 'a' sería la correcta.*

3.  **Pregunta:** ¿Cuál es la forma más segura para que una aplicación que se ejecuta en una instancia EC2 obtenga credenciales de AWS para interactuar con otros servicios?
    *   **a)** Almacenar las claves de acceso de un usuario de IAM en un archivo en la instancia y leerlo desde la aplicación.
    *   **b)** Descargar las credenciales desde un bucket de S3 privado.
    *   **c)** A través del servicio de metadatos de la instancia (IMDS), que proporciona credenciales temporales desde el rol de IAM asociado.
    *   **d)** Pasar las credenciales como EC2 User Data al lanzar la instancia.

    **Respuesta:** c) A través del servicio de metadatos. Este es el método estándar y más seguro, ya que utiliza credenciales temporales y rotativas sin necesidad de almacenar claves de acceso a largo plazo en la instancia.

[Anterior: Mensajería (SQS, SNS, Kinesis)](../F-Mensajeria/11-sqs-sns-kinesis.md) | [Siguiente: AWS CloudFormation](./13-cloudformation.md)
