# 15: Monitoreo y Observabilidad (CloudWatch, X-Ray)

La observabilidad es crucial para entender el comportamiento de tus aplicaciones, depurar problemas y optimizar el rendimiento. AWS ofrece dos servicios principales para esto: CloudWatch y X-Ray.

[Anterior: CI/CD en AWS (CodeSuite)](../E-Despliegue_y_Automatizacion/14-ci-cd-code-suite.md) | [Siguiente: Seguridad (Cognito, Secrets Manager, SSM)](./16-seguridad-cognito-secrets.md)

---

## Amazon CloudWatch

**CloudWatch** es un servicio de monitoreo y observabilidad que proporciona datos y conocimientos prácticos para monitorear tus aplicaciones, responder a cambios de rendimiento y optimizar la utilización de recursos.

### CloudWatch Metrics (Métricas)
-   Las métricas son el concepto fundamental. Son una serie de datos cronológicos que puedes monitorear.
-   Muchos servicios de AWS publican métricas por defecto para sus recursos (ej: `CPUUtilization` para EC2, `InvocationCount` para Lambda).
-   **Métricas Personalizadas (Custom Metrics):** También puedes publicar tus propias métricas desde tus aplicaciones usando la API `PutMetricData`.
-   **Dimensiones:** Son pares clave-valor que te permiten filtrar y agrupar las métricas (ej: `InstanceId`, `Environment`).
-   **Periodo:** La granularidad de tiempo con la que se agregan los datos (ej: 1 minuto, 5 minutos). El monitoreo detallado (1 minuto) puede tener un costo adicional.

### CloudWatch Alarms (Alarmas)
-   Permiten observar una métrica durante un período de tiempo y realizar una o más acciones si el valor de la métrica supera un umbral.
-   **Estados de una Alarma:** `OK`, `ALARM`, `INSUFFICIENT_DATA`.
-   **Acciones:**
    -   Notificar a un tópico de **SNS**.
    -   Ejecutar una acción de **Auto Scaling** (escalar hacia adentro o hacia afuera).
    -   Reiniciar o detener una instancia **EC2**.

### CloudWatch Logs
-   Un servicio para centralizar y monitorear los logs de tus aplicaciones y sistemas.
-   **Conceptos:**
    -   **Log Events (Eventos de Log):** Un registro individual de actividad.
    -   **Log Streams (Flujos de Log):** Una secuencia de eventos de log de la misma fuente (ej: un archivo de log específico, una instancia EC2).
    -   **Log Groups (Grupos de Log):** Un grupo de flujos de log que comparten la misma configuración de retención, monitoreo y control de acceso.
-   **CloudWatch Agent:** Es el software que se instala en instancias EC2 o servidores on-premises para recopilar logs y métricas personalizadas y enviarlas a CloudWatch. Reemplaza al antiguo script de monitoreo.
-   **Filtros de Métricas (Metric Filters):** Permiten buscar patrones en tus logs (ej: "ERROR") y convertir las coincidencias en una métrica de CloudWatch sobre la que puedes crear alarmas.

### CloudWatch Events / Amazon EventBridge
-   **EventBridge** es la evolución de CloudWatch Events y es el **bus de eventos serverless** de AWS.
-   Permite construir arquitecturas basadas en eventos.
-   **¿Cómo funciona?**
    1.  Una **fuente de eventos** (un servicio de AWS, tu propia aplicación, o un socio SaaS) envía un evento al bus de eventos.
    2.  Se definen **reglas (rules)** que buscan eventos con un patrón específico.
    3.  Si un evento coincide con una regla, EventBridge lo envía a uno o más **destinos (targets)**.
-   **Destinos Comunes:** Funciones Lambda, colas de SQS, tópicos de SNS, máquinas de estado de Step Functions, etc.
-   **Eventos Programados:** También puedes crear reglas que se disparen en un horario fijo (ej: usando una expresión `cron`).

---

## AWS X-Ray

**X-Ray** es un servicio que ayuda a los desarrolladores a analizar y depurar aplicaciones distribuidas, como las construidas con una arquitectura de microservicios.

-   **¿Qué problema resuelve?** En una aplicación distribuida, una sola solicitud puede pasar por múltiples servicios (API Gateway -> Lambda -> DynamoDB). Si la solicitud es lenta o falla, es difícil saber en qué punto ocurrió el problema.
-   **¿Cómo funciona?** X-Ray recopila datos sobre las solicitudes a medida que viajan a través de tu aplicación, y te permite visualizar un **mapa de servicios (Service Map)** y **trazas (traces)** de las solicitudes individuales.
-   **Conceptos:**
    -   **Trace (Traza):** Representa una solicitud completa, desde el cliente hasta el final. Contiene uno o más segmentos.
    -   **Segment (Segmento):** Representa el trabajo realizado por un solo recurso (ej: una función Lambda, una llamada a DynamoDB).
    -   **Subsegment:** Proporciona detalles más granulares dentro de un segmento.
    -   **Annotations (Anotaciones):** Pares clave-valor que se asocian a una traza y que se pueden usar para filtrar y buscar (ej: `user_id`, `order_id`).
    -   **Metadata (Metadatos):** Datos adicionales que se pueden registrar pero que no se pueden usar para filtrar.
-   **Integración:** Para usar X-Ray, debes integrar el **SDK de X-Ray** en tu código de aplicación. El SDK captura información sobre las llamadas entrantes y salientes. Muchos servicios de AWS también tienen integración nativa con X-Ray.

---

### 🤔 Posibles Preguntas de Examen

1.  **Pregunta:** Has desplegado una nueva aplicación en EC2 y quieres recibir una notificación por email si el uso promedio de CPU de la instancia supera el 80% durante 10 minutos. ¿Cuál es la secuencia correcta de acciones a configurar?
    *   **a)** Crear una alarma de CloudWatch sobre la métrica `CPUUtilization`, con un período de 10 minutos, y configurar la acción para enviar una notificación a un tópico de SNS al que estás suscrito.
    *   **b)** Configurar el Agente de CloudWatch para enviar un email directamente.
    *   **c)** Crear una regla de EventBridge que se ejecute cada 10 minutos para comprobar la CPU.
    *   **d)** Usar X-Ray para trazar la utilización de la CPU.

    **Respuesta:** a) Este es el patrón estándar. La métrica ya existe, la alarma la monitorea y la acción de SNS se encarga de la notificación.

2.  **Pregunta:** Una aplicación de microservicios está experimentando una alta latencia intermitente. El sistema consta de API Gateway, varias funciones Lambda y una tabla de DynamoDB. ¿Qué servicio te daría la mejor visibilidad para identificar qué servicio específico está causando el cuello de botella en una solicitud fallida?
    *   **a)** CloudWatch Logs.
    *   **b)** CloudWatch Metrics.
    *   **c)** AWS X-Ray.
    *   **d)** VPC Flow Logs.

    **Respuesta:** c) AWS X-Ray está diseñado específicamente para el trazado distribuido y para visualizar el recorrido de una solicitud a través de múltiples servicios, lo que lo hace ideal para identificar cuellos de botella.

3.  **Pregunta:** Necesitas contar el número de veces que aparece la palabra "PaymentFailed" en los logs de tu aplicación cada minuto y disparar una alarma si ocurre más de 10 veces. ¿Qué característica de CloudWatch deberías usar?
    *   **a)** Una Métrica Personalizada (Custom Metric) enviada desde la aplicación.
    *   **b)** Un Filtro de Métricas (Metric Filter) en tu grupo de logs de CloudWatch.
    *   **c)** Una alarma sobre la métrica `IncomingLogEvents`.
    *   **d)** AWS X-Ray con anotaciones.

    **Respuesta:** b) Un Filtro de Métricas permite escanear el texto de los logs en busca de patrones y convertir las coincidencias en una métrica personalizada sobre la cual se puede crear una alarma.

[Anterior: CI/CD en AWS (CodeSuite)](../E-Despliegue_y_Automatizacion/14-ci-cd-code-suite.md) | [Siguiente: Seguridad (Cognito, Secrets Manager, SSM)](./16-seguridad-cognito-secrets.md)
