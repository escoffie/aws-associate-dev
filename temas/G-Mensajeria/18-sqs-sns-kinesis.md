# 11: Mensajería (SQS, SNS, Kinesis)

Los servicios de mensajería son fundamentales para construir arquitecturas desacopladas y escalables en la nube. Permiten que diferentes partes de tu aplicación se comuniquen de forma asíncrona.

[Anterior: AWS Elastic Beanstalk](../E-Despliegue_y_Automatizacion/10-elastic-beanstalk.md) | [Siguiente: CLI, SDK y Roles de IAM](../E-Despliegue_y_Automatizacion/12-cli-sdk-iam-roles.md)

---

## SQS (Simple Queue Service)

**SQS** es un servicio de **colas de mensajes** totalmente gestionado. Su función principal es **desacoplar** componentes de una aplicación: un componente productor envía mensajes a una cola, y un componente consumidor los procesa a su propio ritmo.

### Tipos de Colas SQS (Concepto Clave)

1.  **Cola Estándar (Standard Queue):**
    -   **Rendimiento casi ilimitado.**
    -   **Entrega "al menos una vez" (At-least-once delivery):** Ocasionalmente, un mensaje puede ser entregado más de una vez. Tu aplicación debe ser idempotente (procesar el mismo mensaje varias veces no debe causar efectos secundarios no deseados).
    -   **Ordenamiento "de mejor esfuerzo" (Best-effort ordering):** Generalmente, los mensajes se entregan en el orden en que se enviaron, pero no está garantizado.

2.  **Cola FIFO (First-In, First-Out):**
    -   **El orden se preserva estrictamente:** El orden en que los mensajes se envían es el orden en que se reciben.
    -   **Procesamiento "exactamente una vez" (Exactly-once processing):** Nunca se entregarán mensajes duplicados.
    -   **Rendimiento limitado:** Tiene un límite en el número de transacciones por segundo (TPS).
    -   Ideal para casos de uso donde el orden de las operaciones es crítico.

### Conceptos de SQS

-   **Visibilidad del Mensaje (Visibility Timeout):** Cuando un consumidor recibe un mensaje, este se vuelve invisible en la cola por un período de tiempo. Esto evita que otros consumidores procesen el mismo mensaje. Si el consumidor termina de procesar, debe **eliminar** el mensaje de la cola. Si el consumidor falla y no elimina el mensaje, este volverá a ser visible después de que expire el timeout para que otro consumidor pueda intentarlo.
-   **Cola de Mensajes Fallidos (Dead Letter Queue - DLQ):** Es una cola secundaria a la que SQS puede enviar mensajes que no se han podido procesar con éxito un número determinado de veces. Esto es crucial para aislar mensajes problemáticos y depurar errores sin detener el flujo de procesamiento.
-   **Short Polling vs. Long Polling:** Long Polling (esperar a que lleguen mensajes) es preferible ya que reduce los costos y las solicitudes vacías.

---

## SNS (Simple Notification Service)

**SNS** es un servicio de mensajería **Publicar/Suscribir (Pub/Sub)**. Permite enviar notificaciones a un gran número de suscriptores.

-   **Cómo funciona:**
    1.  Creas un **Tópico (Topic)**.
    2.  Un **Publicador (Publisher)** envía un único mensaje al tópico.
    3.  SNS entrega ese mensaje a todos los **Suscriptores (Subscribers)** de ese tópico.
-   **Suscriptores:** Pueden ser de muchos tipos:
    -   Colas de SQS
    -   Funciones de AWS Lambda
    -   Endpoints HTTP/HTTPS
    -   Emails, SMS, notificaciones push móviles.
-   **Patrón Fan-out:** Este es el caso de uso más común de SNS + SQS. Un solo mensaje publicado en un tópico de SNS se distribuye (fan-out) a múltiples colas de SQS, permitiendo que diferentes partes de un sistema reaccionen al mismo evento de forma paralela e independiente.

### SQS vs. SNS

-   Usa **SQS** cuando necesites desacoplar dos componentes con una comunicación de **uno a uno**. Un productor, una cola, un consumidor (o un grupo de consumidores que comparten la carga de una cola).
-   Usa **SNS** cuando necesites enviar una notificación a **múltiples destinos** a la vez (uno a muchos).

---

## Kinesis

**Kinesis** es una familia de servicios diseñada para recopilar, procesar y analizar **datos en tiempo real (streaming data)** a gran escala.

-   A diferencia de SQS/SNS que manejan mensajes individuales, Kinesis maneja **flujos (streams)** de datos.
-   **Caso de uso:** telemetría de dispositivos IoT, datos de clickstream de sitios web, feeds de redes sociales, logs de aplicaciones, etc.
-   Para el examen de Developer Associate, es importante saber que Kinesis existe y que es la solución a elegir para el procesamiento de datos en streaming en tiempo real, pero no se suele profundizar tanto como en SQS/SNS.

---

### 🤔 Posibles Preguntas de Examen

1.  **Pregunta:** Una aplicación de procesamiento de pedidos debe asegurarse de que los pedidos se procesen exactamente en el orden en que se recibieron y que ningún pedido se procese dos veces. ¿Qué servicio de AWS debería utilizar para gestionar los mensajes de los pedidos?
    *   **a)** Una cola estándar de SQS.
    *   **b)** Un tópico de SNS.
    *   **c)** Una cola FIFO de SQS.
    *   **d)** Amazon Kinesis.

    **Respuesta:** c) Una cola FIFO de SQS. Es el único servicio que garantiza tanto el orden estricto (First-In, First-Out) como el procesamiento "exactamente una vez".

2.  **Pregunta:** Tienes un microservicio que genera facturas. Cuando se genera una nueva factura, necesitas que ocurran varias cosas simultáneamente: el servicio de notificaciones debe enviar un email al cliente, el servicio de analíticas debe registrar el evento y el servicio de archivado debe guardar una copia de la factura en S3. ¿Qué arquitectura de mensajería sería la más adecuada?
    *   **a)** El servicio de facturas envía un mensaje a una cola de SQS diferente para cada acción.
    *   **b)** El servicio de facturas publica un único mensaje en un tópico de SNS, con una cola de SQS, una función Lambda y otra suscripción para cada uno de los servicios consumidores.
    *   **c)** Todos los servicios consumidores sondean directamente la base de datos de facturas en busca de cambios.
    *   **d)** Usar una cola estándar de SQS donde todos los servicios consumen mensajes.

    **Respuesta:** b) Usar un tópico de SNS. Este es el caso de uso clásico del patrón "fan-out", donde un solo evento necesita desencadenar múltiples acciones independientes y en paralelo.

3.  **Pregunta:** Un consumidor de SQS recupera un mensaje de la cola, pero la aplicación crashea antes de poder procesarlo y eliminarlo. ¿Qué pasará con el mensaje?
    *   **a)** El mensaje se elimina permanentemente.
    *   **b)** El mensaje se envía inmediatamente a la Dead Letter Queue (DLQ).
    *   **c)** El mensaje permanecerá invisible para siempre.
    *   **d)** Después de que expire el "Visibility Timeout", el mensaje volverá a ser visible en la cola para que otro consumidor lo procese.

    **Respuesta:** d) El "Visibility Timeout" es el mecanismo de seguridad que asegura que los mensajes no se pierdan si un consumidor falla.

[Anterior: AWS Elastic Beanstalk](../E-Despliegue_y_Automatizacion/10-elastic-beanstalk.md) | [Siguiente: CLI, SDK y Roles de IAM](../E-Despliegue_y_Automatizacion/12-cli-sdk-iam-roles.md)
