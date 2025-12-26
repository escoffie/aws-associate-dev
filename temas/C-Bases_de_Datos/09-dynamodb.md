# 09: Amazon DynamoDB

**DynamoDB** es la base de datos NoSQL clave-valor y de documentos, totalmente gestionada por AWS. Está diseñada para un rendimiento de milisegundos de un solo dígito a cualquier escala. Es un servicio fundamental en el ecosistema serverless.

[Anterior: RDS, Aurora y ElastiCache](./08-rds-aurora-elasticache.md) | [Siguiente: Contenedores (ECS, Fargate, ECR)](../D-Contenedores/10-ecs-ecr-fargate.md)

---

## Conceptos Fundamentales de DynamoDB

-   **Tablas (Tables):** Similares a las tablas en bases de datos relacionales, pero sin un esquema fijo.
-   **Ítems (Items):** Similares a las filas o registros. Cada ítem es una colección de atributos.
-   **Atributos (Attributes):** Similares a las columnas o campos.
-   **Clave Primaria (Primary Key):** Identifica de forma única cada ítem en una tabla. Es el único atributo obligatorio para todos los ítems. Hay dos tipos:
    1.  **Clave de Partición (Partition Key / HASH):** Una clave simple compuesta por un solo atributo. DynamoDB utiliza el valor de esta clave para particionar los datos internamente.
    2.  **Clave de Partición y Clave de Ordenación (Partition Key and Sort Key / HASH + RANGE):** Una clave compuesta. Todos los ítems con la misma clave de partición se almacenan juntos, ordenados por la clave de ordenación. Esto permite realizar consultas eficientes sobre un rango de ítems.

## Modos de Capacidad de Lectura/Escritura

-   **Provisionado (Provisioned):** Especificas el número de lecturas y escrituras por segundo que tu aplicación necesita (RCU - Read Capacity Units y WCU - Write Capacity Units).
    -   **RCU:** 1 RCU = 1 lectura fuertemente consistente por segundo, o 2 lecturas eventualmente consistentes por segundo, para ítems de hasta 4 KB.
    -   **WCU:** 1 WCU = 1 escritura por segundo para ítems de hasta 1 KB.
    -   Es ideal para cargas de trabajo predecibles. Puedes usar Auto Scaling para ajustar la capacidad automáticamente.
-   **Bajo Demanda (On-Demand):** DynamoDB adapta la capacidad de lectura y escritura automáticamente según el volumen de tráfico. Pagas por lo que usas.
    -   Ideal para cargas de trabajo impredecibles, ráfagas o desconocidas.

### Consistencia de Lectura
-   **Lecturas Fuertemente Consistentes (Strongly Consistent Reads):** Devuelven el resultado más actualizado, reflejando todas las escrituras que se completaron con éxito antes de la lectura. Consumen más RCU (1 RCU por 4KB).
-   **Lecturas Eventualmente Consistentes (Eventually Consistent Reads):** El resultado puede no reflejar los cambios de una escritura reciente. La consistencia se alcanza normalmente en menos de un segundo. Es la opción por defecto y consume menos RCU (0.5 RCU por 4KB).

## Índices Secundarios (Secondary Indexes)

Permiten realizar consultas eficientes sobre atributos que no forman parte de la clave primaria.

-   **Índice Secundario Local (Local Secondary Index - LSI):**
    -   Utiliza la **misma clave de partición** que la tabla base, pero una **clave de ordenación diferente**.
    -   Solo se puede crear al crear la tabla.
    -   Comparte la capacidad provisionada con la tabla base.
-   **Índice Secundario Global (Global Secondary Index - GSI):**
    -   Puede tener una **clave de partición y una clave de ordenación diferentes** a las de la tabla.
    -   Se puede crear en cualquier momento.
    -   Tiene su propia capacidad provisionada, separada de la tabla base.
    -   Es la forma más flexible de proporcionar patrones de acceso adicionales a tus datos.

## Características Importantes para Desarrolladores

-   **DynamoDB Streams:** Captura una secuencia de modificaciones a nivel de ítem (crear, actualizar, eliminar) en una tabla y las almacena en un log por hasta 24 horas.
    -   **Caso de uso:** Puede actuar como un disparador (trigger) para una **función Lambda**, permitiendo arquitecturas basadas en eventos (ej: replicar datos, enviar notificaciones, etc.).
-   **Time to Live (TTL):** Permite definir un atributo de timestamp para que los ítems expiren y sean eliminados automáticamente de la tabla sin costo de escritura. Ideal para datos de sesión, logs o cualquier dato que no necesite ser almacenado indefinidamente.
-   **DAX (DynamoDB Accelerator):** Es una caché en memoria totalmente gestionada y altamente disponible para DynamoDB.
    -   Proporciona tiempos de respuesta de microsegundos para lecturas, reduciendo la carga sobre la tabla.
    -   Es transparente para la aplicación; el SDK de DAX es compatible con el de DynamoDB.
-   **API y Operaciones:**
    -   `PutItem`: Crea o sobrescribe un ítem.
    -   `UpdateItem`: Modifica un ítem existente.
    -   `DeleteItem`: Elimina un ítem.
    -   `GetItem`: Recupera un ítem por su clave primaria.
    -   `Query`: Recupera múltiples ítems que tienen la **misma clave de partición**. Puedes filtrar por la clave de ordenación. Es muy eficiente.
    -   `Scan`: Barre **toda la tabla**. Es ineficiente y costoso para tablas grandes. **Debe evitarse en lo posible en producción.**

---

### 🤔 Posibles Preguntas de Examen

1.  **Pregunta:** Estás diseñando una tabla de DynamoDB para almacenar perfiles de usuario. El patrón de acceso principal es buscar un usuario por su `user_id`. Sin embargo, el equipo de marketing también necesita encontrar usuarios por su `email`. ¿Cómo deberías modelar la tabla para soportar ambos patrones de acceso de manera eficiente?
    *   **a)** Usar `user_id` como clave de partición y realizar una operación `Scan` con un filtro por `email` cuando sea necesario.
    *   **b)** Usar `user_id` como clave de partición y crear un Índice Secundario Local (LSI) con `email` como clave de ordenación.
    *   **c)** Usar `user_id` como clave de partición y crear un Índice Secundario Global (GSI) con `email` como su clave de partición.
    *   **d)** Crear dos tablas, una indexada por `user_id` y otra por `email`, y mantenerlas sincronizadas.

    **Respuesta:** c) Crear un GSI. Un GSI es la forma ideal de proporcionar un patrón de acceso completamente nuevo (en este caso, buscar por email) a tus datos. Un Scan sería ineficiente.

2.  **Pregunta:** Una aplicación de IoT escribe millones de eventos por hora en una tabla de DynamoDB. La carga de trabajo es muy variable y difícil de predecir. ¿Qué modo de capacidad deberías elegir para la tabla para optimizar los costos y evitar errores de `ThrottlingException`?
    *   **a)** Provisionado con Auto Scaling.
    *   **b)** Bajo Demanda (On-Demand).
    *   **c)** Provisionado con una capacidad fija muy alta.
    *   **d)** Usar una tabla más pequeña y una cola de SQS para amortiguar las escrituras.

    **Respuesta:** b) Bajo Demanda. El modo On-Demand está diseñado específicamente para cargas de trabajo impredecibles y variables, escalando la capacidad automáticamente y cobrando solo por las solicitudes realizadas.

3.  **Pregunta:** Quieres implementar una lógica que se ejecute automáticamente cada vez que se añade un nuevo ítem a una tabla de DynamoDB. La lógica consiste en enviar una notificación a través de SNS. ¿Qué combinación de servicios es la más adecuada para esto?
    *   **a)** Configurar un evento de CloudWatch para sondear la tabla en busca de cambios.
    *   **b)** Habilitar DynamoDB Streams en la tabla y usarlo como trigger para una función de AWS Lambda que publique en SNS.
    *   **c)** Escribir un script que se ejecute en una instancia EC2 para escanear la tabla periódicamente.
    *   **d)** Usar ElastiCache para capturar las escrituras.

[Anterior: RDS, Aurora y ElastiCache](./08-rds-aurora-elasticache.md) | [Siguiente: AWS Lambda](../D-Serverless/10-lambda.md)
