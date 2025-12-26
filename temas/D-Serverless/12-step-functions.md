# 12: AWS Step Functions

**AWS Step Functions** es un servicio de **orquestación de flujos de trabajo serverless** que te permite coordinar múltiples servicios de AWS en flujos de trabajo visuales, flexibles y fiables.

[Anterior: Amazon API Gateway](./11-api-gateway.md) | [Siguiente: CI/CD en AWS (CodeSuite)](../E-Despliegue_y_Automatizacion/13-ci-cd-code-suite.md)

---

## ¿Por qué usar Step Functions?

Imagina un proceso de compra en línea:
1.  Validar el carrito (Lambda).
2.  Procesar el pago (API de un tercero).
3.  Si el pago es exitoso, crear el pedido en la base de datos (Lambda + DynamoDB).
4.  Si falla, notificar al usuario (SNS).
5.  Iniciar el proceso de envío (SQS).

Coordinar todo esto con código (ej: una función Lambda que llama a otra) puede ser complejo y frágil. ¿Qué pasa si un paso falla? ¿Cómo manejas los reintentos? ¿Cómo visualizas dónde se detuvo el proceso?

**Step Functions** resuelve este problema permitiéndote definir tu flujo de trabajo como una **máquina de estados (State Machine)**.

## Conceptos Fundamentales

-   **Máquina de Estados (State Machine):** Es tu flujo de trabajo. Se define usando **Amazon States Language (ASL)**, un lenguaje declarativo basado en JSON.
-   **Estados (States):** Son los pasos individuales en tu flujo de trabajo. Cada estado realiza una tarea, toma una decisión, o controla el flujo.
-   **Ejecuciones (Executions):** Son instancias individuales de tu máquina de estados en ejecución.

### Tipos de Flujos de Trabajo (Workflows)

-   **Estándar (Standard):**
    -   **Larga duración:** Pueden ejecutarse hasta por **1 año**.
    -   **Duraderos y auditables:** El historial completo de cada ejecución se almacena.
    -   **Procesamiento "exactamente una vez" (Exactly-once):** Garantiza que cada paso se ejecuta una sola vez.
    -   Ideales para procesos de negocio, orquestación de ETLs, o cualquier flujo que requiera durabilidad y no sea de volumen extremadamente alto.
-   **Exprés (Express):**
    -   **Corta duración:** Pueden ejecutarse hasta por **5 minutos**.
    -   **Alto volumen:** Pueden manejar un número muy alto de ejecuciones por segundo.
    -   **Procesamiento "al menos una vez" (At-least-once):** Una ejecución podría ocurrir más de una vez.
    -   Ideales para procesamiento de datos en streaming desde Kinesis, procesamiento de eventos de IoT, o la orquestación de microservicios de alto tráfico.

### Tipos de Estados Comunes

-   `Task`: El estado más importante. Realiza una unidad de trabajo, como:
    -   Invocar una función **Lambda**.
    -   Ejecutar una tarea de **ECS** o **Fargate**.
    -   Publicar en un tópico de **SNS** o enviar a una cola de **SQS**.
    -   Escribir o leer de **DynamoDB**.
    -   Esperar por una tarea humana (human approval).
-   `Choice`: Añade lógica de ramificación (como un `if/else`) al flujo de trabajo.
-   `Parallel`: Ejecuta múltiples ramas del flujo de trabajo en paralelo.
-   `Map`: Itera sobre los elementos de un array y ejecuta los mismos pasos para cada elemento.
-   `Wait`: Pausa la ejecución por un tiempo determinado.
-   `Succeed` / `Fail`: Terminan la ejecución con un estado de éxito o fallo.

## Integración con Servicios de AWS

Step Functions tiene dos patrones de integración principales con otros servicios:

1.  **Request-Response (por defecto):** Step Functions invoca un servicio y espera a que el trabajo se complete. Ejemplo: invocar una función Lambda y esperar su respuesta.
2.  **Run a Job (.sync):** Para servicios que ejecutan trabajos largos como ECS, Fargate o AWS Batch. Step Functions inicia el trabajo y espera a que este envíe una señal de "Tarea completada".
3.  **Callback (.waitForTaskToken):** Pausa el flujo de trabajo y espera a que un token de tarea sea devuelto por un proceso externo. Es ideal para integrar tareas humanas o procesos que se ejecutan fuera de AWS.

## Manejo de Errores

Step Functions proporciona mecanismos robustos para construir flujos de trabajo resilientes.

-   **Retry:** Puedes configurar un estado para que se reintente automáticamente si falla debido a errores transitorios. Puedes especificar el número de reintentos, el intervalo y un factor de retroceso exponencial (exponential backoff).
-   **Catch:** Similar a un bloque `try/catch` en programación. Si un estado falla con un error específico, puedes redirigir la ejecución a una rama de "manejo de errores" en lugar de fallar todo el flujo de trabajo.

---

### 🤔 Posibles Preguntas de Examen

1.  **Pregunta:** Estás diseñando un flujo de trabajo para procesar solicitudes de préstamos. El proceso implica varios pasos: verificar la identidad del usuario, consultar su historial crediticio en una API de terceros, y luego, si todo es correcto, esperar la aprobación manual de un agente. Este proceso puede tardar varios días. ¿Qué servicio de AWS es el más adecuado para orquestar este flujo de trabajo?
    *   **a)** Una cadena de funciones Lambda que se llaman entre sí.
    *   **b)** Un flujo de trabajo Estándar de AWS Step Functions.
    *   **c)** Un flujo de trabajo Exprés de AWS Step Functions.
    *   **d)** Una cola de SQS para secuenciar las tareas.

    **Respuesta:** b) Un flujo de trabajo Estándar de Step Functions. Es la elección correcta porque el proceso es de larga duración (puede durar días, superando el límite de Lambda y Express) y necesita estados duraderos, especialmente para esperar la aprobación humana.

2.  **Pregunta:** Un desarrollador ha creado una máquina de estados para orquestar tres funciones Lambda. Quiere que las tres funciones se ejecuten simultáneamente para acelerar el proceso, y solo continuar al siguiente paso cuando las tres hayan terminado. ¿Qué tipo de estado de Step Functions debería usar?
    *   **a)** `Task`.
    *   **b)** `Choice`.
    *   **c)** `Parallel`.
    *   **d)** `Map`.

    **Respuesta:** c) `Parallel`. Este estado está diseñado específicamente para ejecutar múltiples ramas de un flujo de trabajo de forma concurrente.

3.  **Pregunta:** Necesitas orquestar un flujo de procesamiento de eventos de IoT de altísimo volumen. Cada flujo de trabajo es muy corto (menos de un minuto) y el costo es un factor muy importante. La pérdida ocasional o la duplicación de un evento es aceptable. ¿Qué tipo de flujo de trabajo de Step Functions deberías elegir?
    *   **a)** Estándar (Standard).
    *   **b)** Exprés (Express).
    *   **c)** No usar Step Functions, sino una sola función Lambda.
    *   **d)** Usar una instancia EC2 para gestionar el flujo.

    **Respuesta:** b) Exprés (Express). Los flujos de trabajo exprés están optimizados para ejecuciones de corta duración y alto volumen, a un costo menor que los estándar, con un modelo de entrega "al menos una vez" que encaja con los requisitos.

[Anterior: Amazon API Gateway](./11-api-gateway.md) | [Siguiente: CI/CD en AWS (CodeSuite)](../E-Despliegue_y_Automatizacion/13-ci-cd-code-suite.md)
