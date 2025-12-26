# 10: AWS Lambda

**AWS Lambda** es el servicio de cómputo **serverless** (sin servidor) y basado en eventos de AWS. Te permite ejecutar código sin aprovisionar ni administrar servidores. Pagas solo por el tiempo de cómputo que consumes.

[Anterior: Amazon DynamoDB](../C-Bases_de_Datos/09-dynamodb.md) | [Siguiente: Amazon API Gateway](./11-api-gateway.md)

---

## Conceptos Fundamentales de Lambda

-   **Serverless:** No hay servidores que gestionar. AWS se encarga del aprovisionamiento, la gestión, el parcheo y el escalado de la infraestructura.
-   **Basado en Eventos:** El código de Lambda se ejecuta en respuesta a un **evento**. Este evento puede ser una solicitud HTTP, la subida de un archivo a S3, un nuevo mensaje en una cola de SQS, etc.
-   **Funciones:** Tu código se empaqueta y sube a Lambda como una "función".
-   **Runtimes Soportados:** Lambda soporta nativamente lenguajes populares como Node.js, Python, Java, Go, Ruby, .NET, y también permite Runtimes personalizados (Custom Runtimes).
-   **Modelo de Precios:** Pagas por el número de invocaciones y por la duración de la ejecución de tu función (medida en milisegundos), ponderado por la memoria asignada.

### Configuración de una Función Lambda

-   **Memoria (Memory):** Puedes asignar desde 128 MB hasta 10 GB de memoria a tu función. Al aumentar la memoria, también aumentas proporcionalmente la CPU asignada, por lo que puede hacer que tu función se ejecute más rápido.
-   **Timeout:** El tiempo máximo (hasta 15 minutos) que una función puede ejecutarse antes de que Lambda la termine.
-   **Handler:** El método específico en tu código que Lambda ejecutará cuando se invoque la función.
-   **Rol de Ejecución (Execution Role):** Este es un **Rol de IAM** que le otorga a tu función Lambda los permisos necesarios para interactuar con otros servicios de AWS. Por ejemplo, si tu función necesita leer un archivo de S3, su rol de ejecución debe tener los permisos `s3:GetObject`. **Este es un concepto de seguridad fundamental.**

## Invocación de Funciones Lambda

Lambda puede ser invocada de varias maneras:

-   **Invocación Síncrona:** El servicio que invoca a la función espera a que esta termine de ejecutarse y devuelve la respuesta. Es un modelo de Petición-Respuesta.
    -   Ejemplos: Una llamada directa desde el SDK, una solicitud a través de API Gateway, un ALB.
-   **Invocación Asíncrona:** El servicio que invoca la función simplemente le entrega el evento y no espera una respuesta. Lambda pone el evento en una cola interna y lo procesa.
    -   Lambda reintentará la ejecución automáticamente si falla (hasta 2 veces por defecto).
    -   Se puede configurar un **Destino** (Destination) o una **Dead Letter Queue (DLQ)** para enviar eventos que fallaron después de todos los reintentos.
    -   Ejemplos: Eventos de S3, SNS, CloudWatch Events.
-   **Invocación por Origen de Eventos (Event Source Mapping):** Lambda sondea (polls) un servicio de streaming o de colas y ejecuta la función en lotes de eventos.
    -   Ejemplos: DynamoDB Streams, Kinesis, SQS.

### Triggers Comunes de Lambda
-   **API Gateway:** Para exponer la función como un endpoint de API RESTful.
-   **S3:** Al crear, eliminar o modificar un objeto.
-   **SQS:** Cuando hay mensajes en una cola.
-   **SNS:** Cuando se publica un mensaje en un tópico.
-   **DynamoDB Streams:** En respuesta a cambios en los datos de una tabla.
-   **CloudWatch Events / Amazon EventBridge:** En un horario fijo (ej: cada hora) o en respuesta a eventos de la API de AWS.

## Gestión de Dependencias y Código

-   **Paquete de Despliegue (.zip):** Puedes empaquetar tu código y sus dependencias en un archivo .zip y subirlo a Lambda.
-   **Capas de Lambda (Lambda Layers):** Son un mecanismo para compartir código y dependencias (como bibliotecas pesadas o runtimes personalizados) entre múltiples funciones Lambda. Una capa es un archivo .zip que se monta en el entorno de ejecución de la función. Ayuda a mantener pequeños los paquetes de despliegue.

## Versionado y Aliases

-   **Versiones:** Cada vez que subes un nuevo código, puedes publicar una nueva **versión** de tu función. Las versiones son inmutables (no se pueden cambiar). `LATEST` apunta al código más reciente no versionado.
-   **Aliases:** Son punteros a una versión específica de una función. Por ejemplo, puedes tener un alias `PROD` que apunte a la versión `10`.
    -   **Despliegues Seguros:** Los aliases son clave para estrategias de despliegue como Canary o Blue/Green. Puedes configurar un alias para que distribuya el tráfico entre dos versiones diferentes con pesos específicos (ej: 90% a la versión antigua, 10% a la nueva).

## Concurrencia y Acceso a VPC

-   **Concurrencia:** Es el número de ejecuciones simultáneas de tu función. Hay un límite a nivel de cuenta (1000 por defecto en la mayoría de las regiones).
    -   **Concurrency Reservada:** Garantiza que una función específica siempre tendrá un número mínimo de ejecuciones concurrentes disponibles.
    -   **Concurrency Provisionada:** Mantiene un número de entornos de ejecución "calientes" (pre-inicializados) para eliminar la latencia de los arranques en frío (cold starts).
-   **Acceso a VPC:** Por defecto, una función Lambda se ejecuta en una VPC gestionada por AWS y no puede acceder a recursos en tu propia VPC (como una base de datos RDS).
    -   Para acceder a recursos privados, debes configurar la función para que se ejecute **dentro de tu VPC**. Lambda colocará una Interfaz de Red Elástica (ENI) en tus subredes.
    -   **Importante:** Cuando una Lambda está en una VPC, pierde el acceso a Internet por defecto. Para que pueda acceder a servicios públicos (como APIs de terceros), necesita una ruta a través de un **NAT Gateway**.

---

### 🤔 Posibles Preguntas de Examen

1.  **Pregunta:** Una función Lambda necesita leer datos de una tabla de DynamoDB. ¿Dónde debes configurar los permisos para que la función pueda acceder a la tabla?
    *   **a)** En la política de la función Lambda.
    *   **b)** En el Rol de Ejecución (Execution Role) de IAM asociado a la función.
    *   **c)** En una política basada en recursos en la tabla de DynamoDB.
    *   **d)** En el Security Group de la función Lambda.

    **Respuesta:** b) En el Rol de Ejecución. Este rol define qué servicios de AWS puede invocar la función Lambda.

2.  **Pregunta:** Tienes una función Lambda que procesa imágenes. La función utiliza una biblioteca de procesamiento de imágenes de 50 MB. Tienes varias otras funciones que también necesitan usar la misma biblioteca. ¿Cuál es la forma más eficiente de gestionar esta dependencia?
    *   **a)** Incluir la biblioteca en el paquete de despliegue .zip de cada función.
    *   **b)** Descargar la biblioteca desde S3 cada vez que una función se inicia en frío.
    *   **c)** Crear una Capa de Lambda (Lambda Layer) con la biblioteca y adjuntarla a todas las funciones que la necesiten.
    *   **d)** Instalar la biblioteca directamente en el entorno de ejecución de Lambda usando un script.

    **Respuesta:** c) Crear una Capa de Lambda. Las capas están diseñadas específicamente para compartir dependencias y código común entre funciones, manteniendo los paquetes de despliegue pequeños.

3.  **Pregunta:** Una función Lambda necesita conectarse a una base de datos RDS que se encuentra en una subred privada de tu VPC. Después de configurar la función para que se ejecute en la misma VPC, te das cuenta de que ya no puede acceder a una API pública de terceros en Internet. ¿Qué necesitas para restaurar el acceso a Internet?
    *   **a)** Adjuntar una IP Elástica a la función Lambda.
    *   **b)** Asegurarte de que la función esté en una subred pública con un Internet Gateway.
    *   **c)** Asegurarte de que la función esté en una subred privada que tenga una ruta a un NAT Gateway en una subred pública.
    *   **d)** Modificar el Rol de Ejecución de la función para permitir el acceso a Internet.

    **Respuesta:** c) Cuando una Lambda entra en una VPC, obedece las reglas de red de esa VPC. Para acceder a Internet desde una subred privada, se necesita un NAT Gateway.

[Anterior: Amazon DynamoDB](../C-Bases_de_Datos/09-dynamodb.md) | [Siguiente: Amazon API Gateway](./11-api-gateway.md)
