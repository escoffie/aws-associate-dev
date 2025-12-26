# 08: RDS, Aurora, ElastiCache y MemoryDB

Esta sección cubre los servicios de bases de datos gestionadas de AWS, tanto relacionales como en memoria.

[Anterior: AWS CloudFront](../B-Redes_y_Entrega_de_Contenido/07-cloudfront.md) | [Siguiente: Contenedores (ECS, Fargate, ECR)](../D-Contenedores/09-ecs-ecr-fargate.md)

---

## AWS RDS (Relational Database Service)

**RDS** es un servicio gestionado que facilita la configuración, operación y escalado de bases de datos relacionales en la nube. AWS se encarga de tareas administrativas como el aprovisionamiento, parcheo del SO, copias de seguridad, etc.

-   **Motores Soportados:** PostgreSQL, MySQL, MariaDB, Oracle, SQL Server.
-   **Características Clave:**
    -   **Copias de Seguridad Automatizadas y Restauración a un Punto en el Tiempo (Point-in-Time Restore):** Permite restaurar tu base de datos a cualquier segundo dentro de un período de retención.
    -   **Ventanas de Mantenimiento:** AWS realiza actualizaciones y parches en momentos que tú defines para minimizar el impacto.
    -   **Escalado:** Se puede escalar verticalmente (cambiando el tipo de instancia) y horizontalmente (con réplicas de lectura).
    -   **Cifrado:** Soportado tanto en reposo (at-rest) como en tránsito (in-flight).

### Read Replicas vs. Multi-AZ (Concepto Clave)

| Característica | Read Replicas (Réplicas de Lectura) | Multi-AZ (Múltiples Zonas de Disponibilidad) |
| :--- | :--- | :--- |
| **Propósito Principal** | **Escalabilidad de lectura** | **Alta disponibilidad y recuperación de desastres (DR)** |
| **Replicación** | **Asíncrona** | **Síncrona** |
| **Failover** | Manual. Una réplica debe ser promovida manualmente a instancia principal. | Automático. AWS gestiona el failover a la instancia de standby. |
| **Endpoint** | La aplicación debe conectarse explícitamente al endpoint de la réplica. | La aplicación usa un solo endpoint. El failover es transparente. |
| **Uso** | Para descargar las consultas de `SELECT` de la base de datos principal. | Para cargas de trabajo de producción donde la disponibilidad es crítica. |

**Importante:** Puedes combinar ambas. Una réplica de lectura puede tener su propia configuración Multi-AZ para ser altamente disponible.

### RDS Storage Auto Scaling
-   Aumenta automáticamente el almacenamiento de la instancia de base de datos cuando detecta que te estás quedando sin espacio.
-   Se establece un umbral máximo de almacenamiento para evitar costos inesperados.

---

## Amazon Aurora

**Aurora** es la base de datos relacional propia de AWS, optimizada para la nube y compatible con **MySQL** y **PostgreSQL**.

-   **Rendimiento:** Hasta 5 veces más rápido que MySQL estándar y 3 veces más que PostgreSQL estándar en RDS.
-   **Almacenamiento:**
    -   El almacenamiento crece automáticamente en incrementos de 10 GB hasta 128 TB.
    -   **Arquitectura única:** Mantiene **6 copias de tus datos en 3 Zonas de Disponibilidad**, lo que la hace extremadamente duradera y tolerante a fallos.
-   **Alta Disponibilidad:**
    -   El failover a una réplica de lectura es casi instantáneo (menos de 30 segundos).
    -   Las réplicas de Aurora (hasta 15) comparten el mismo volumen de almacenamiento subyacente que la instancia principal, lo que permite una replicación con un lag mínimo (milisegundos).
-   **Endpoints de Aurora:**
    -   **Writer Endpoint:** Apunta siempre a la instancia principal (maestra). Úsalo para todas las operaciones de escritura (`INSERT`, `UPDATE`, `DELETE`).
    -   **Reader Endpoint:** Balancea la carga de las conexiones de lectura entre todas las réplicas de Aurora disponibles. Úsalo para las operaciones de lectura (`SELECT`).
-   **Backtrack:** Permite "rebobinar" la base de datos a un punto específico en el tiempo sin necesidad de restaurar desde un backup.

---

## RDS Proxy

-   Es un proxy totalmente gestionado y altamente disponible para RDS y Aurora.
-   **Propósito:**
    -   **Pooling de Conexiones:** Agrupa y comparte las conexiones a la base de datos, lo que es ideal para aplicaciones que abren y cierran conexiones con frecuencia, como las **funciones Lambda**.
    -   **Mejora de la Disponibilidad:** Reduce el tiempo de failover hasta en un 66% al mantener las conexiones de la aplicación activas mientras cambia de una instancia de base de datos a otra.
    -   **Seguridad Mejorada:** Permite forzar la autenticación de IAM y almacena de forma segura las credenciales en **AWS Secrets Manager**.

---

## Amazon ElastiCache y MemoryDB

### ElastiCache
-   Es un servicio gestionado de **caché en memoria**. Soporta **Redis** y **Memcached**.
-   **Propósito:** Se utiliza como una capa de caché para reducir la latencia y la carga sobre las bases de datos backend. Las aplicaciones consultan primero ElastiCache; si los datos están allí (cache hit), se devuelven rápidamente. Si no (cache miss), la aplicación consulta la base de datos y luego almacena el resultado en la caché para futuras solicitudes.
-   Es **volátil** por diseño (especialmente Memcached).

### MemoryDB for Redis
-   Es una base de datos en memoria, compatible con Redis, pero **duradera**.
-   **Diferencia clave con ElastiCache:** MemoryDB utiliza un registro de transacciones Multi-AZ para proporcionar durabilidad. Esto significa que puede ser usada como una **base de datos primaria**, no solo como una caché.
-   Ofrece un rendimiento de microsegundos para lectura y de un solo dígito de milisegundos para escritura.

**¿Cuándo usar cuál?**
-   Usa **ElastiCache** cuando necesites una caché para acelerar una base de datos existente.
-   Usa **MemoryDB** cuando necesites una base de datos primaria con la velocidad de Redis y la durabilidad de una base de datos tradicional.

---

### 🤔 Posibles Preguntas de Examen

1.  **Pregunta:** Tu aplicación de comercio electrónico experimenta una alta carga de lectura durante las horas pico, lo que ralentiza la base de datos RDS principal. ¿Cuál es la mejor solución para mejorar el rendimiento de lectura?
    *   **a)** Habilitar Multi-AZ en la instancia RDS.
    *   **b)** Aumentar el tamaño de la instancia RDS (escalado vertical).
    *   **c)** Crear una o más Read Replicas y dirigir el tráfico de lectura hacia ellas.
    *   **d)** Habilitar Storage Auto Scaling.

    **Respuesta:** c) Crear Read Replicas. Están diseñadas específicamente para escalar el rendimiento de lectura al descargar las consultas `SELECT` de la instancia principal. Multi-AZ es para disponibilidad, no para rendimiento.

2.  **Pregunta:** Estás desarrollando una nueva aplicación serverless con cientos de funciones Lambda que necesitan conectarse a una base de datos Aurora. Te preocupa que el gran número de conexiones simultáneas pueda sobrecargar la base de datos. ¿Qué servicio deberías poner entre Lambda y Aurora?
    *   **a)** Un Application Load Balancer.
    *   **b)** Amazon ElastiCache.
    *   **c)** Un Network Load Balancer.
    *   **d)** Amazon RDS Proxy.

    **Respuesta:** d) Amazon RDS Proxy. Su función principal es gestionar un pool de conexiones, lo cual es perfecto para escenarios con un gran número de conexiones efímeras como las de AWS Lambda.

3.  **Pregunta:** Un equipo necesita una base de datos que ofrezca latencias de lectura de microsegundos para una tabla de clasificación de un juego en línea, pero también necesita que los datos no se pierdan en caso de un reinicio o fallo. ¿Qué servicio sería el más adecuado?
    *   **a)** ElastiCache para Memcached.
    *   **b)** RDS para MySQL.
    *   **c)** MemoryDB for Redis.
    *   **d)** ElastiCache para Redis.

    **Respuesta:** c) MemoryDB for Redis. Ofrece la velocidad de una base de datos en memoria como Redis, pero con la durabilidad de una base de datos tradicional gracias a su registro transaccional. ElastiCache es principalmente volátil.

[Anterior: AWS CloudFront](../B-Redes_y_Entrega_de_Contenido/07-cloudfront.md) | [Siguiente: Contenedores (ECS, Fargate, ECR)](../D-Contenedores/09-ecs-ecr-fargate.md)
