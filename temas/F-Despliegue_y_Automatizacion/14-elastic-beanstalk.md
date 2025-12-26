# 10: AWS Elastic Beanstalk

**Elastic Beanstalk** es un servicio de **Plataforma como Servicio (PaaS)** que facilita el despliegue y la gestión de aplicaciones en AWS. Está orientado a los desarrolladores, ya que abstrae la infraestructura subyacente.

[Anterior: Contenedores (ECS, Fargate, ECR)](../D-Contenedores/09-ecs-ecr-fargate.md) | [Siguiente: Mensajería (SQS, SNS, Kinesis)](../F-Mensajeria/11-sqs-sns-kinesis.md)

---

## ¿Qué es Elastic Beanstalk?

-   Es un servicio de orquestación que utiliza otros servicios de AWS (EC2, ASG, ELB, RDS) para desplegar tu aplicación.
-   **Servicio Gestionado:** Se encarga automáticamente del aprovisionamiento de capacidad, balanceo de carga, escalado y monitoreo de la salud de la aplicación.
-   El desarrollador solo se preocupa por su **código de aplicación**.
-   Aunque abstrae la infraestructura, sigues teniendo control total para configurarla si es necesario.
-   Beanstalk en sí es gratuito; solo pagas por los recursos de AWS que crea (ej: las instancias EC2).

### Componentes de Beanstalk
-   **Application (Aplicación):** Una colección de componentes de Beanstalk, como entornos, versiones y configuraciones.
-   **Application Version (Versión de Aplicación):** Una iteración específica de tu código.
-   **Environment (Entorno):** Una colección de recursos de AWS que ejecutan una versión de la aplicación. Puedes tener múltiples entornos (ej: `dev`, `test`, `prod`).

### Tiers de Entorno (Environment Tiers)
-   **Web Server Tier:** El entorno estándar para aplicaciones web que reciben solicitudes HTTP. Beanstalk crea automáticamente un ELB, un ASG y las instancias EC2.
-   **Worker Tier:** Para aplicaciones de procesamiento en segundo plano. Beanstalk crea una cola de **SQS**. Tu aplicación en el Worker Tier extrae mensajes de esta cola y los procesa. El escalado se basa en el número de mensajes en la cola.

## Modos de Despliegue (Deployment Modes) - Concepto Clave

Beanstalk ofrece varias estrategias para actualizar la versión de tu aplicación. Elegir la correcta es fundamental para el examen.

-   **All at once:**
    -   Despliega la nueva versión en todas las instancias existentes a la vez.
    -   **Rápido, pero causa tiempo de inactividad (downtime)** porque las instancias no están disponibles mientras se actualizan.
    -   Aceptable para entornos de desarrollo.

-   **Rolling:**
    -   Actualiza un pequeño subconjunto de instancias a la vez (un "lote").
    -   Reduce la capacidad total del entorno durante el despliegue.
    -   **Sin costo adicional**, pero puede fallar si la capacidad reducida no soporta la carga.

-   **Rolling with additional batch:**
    -   Similar al anterior, pero primero lanza un **nuevo lote de instancias** para compensar la capacidad que se perderá.
    -   Mantiene la capacidad total durante el despliegue.

-   **Immutable:**
    -   Lanza un conjunto completamente nuevo de instancias en un **nuevo ASG temporal**.
    -   Cuando las nuevas instancias están saludables, las mueve al ASG original y termina las antiguas.
    -   **Sin tiempo de inactividad** y permite un rollback rápido si algo falla. Es una opción muy segura.

-   **Blue/Green:**
    -   No es una política de despliegue directa, sino un patrón que se logra **clonando el entorno** y desplegando la nueva versión en el entorno clonado.
    -   Una vez que el nuevo entorno ("Green") está probado y listo, se puede intercambiar el CNAME con el entorno antiguo ("Blue") usando Route 53 para redirigir todo el tráfico.
    -   Es la estrategia más segura y controlada, pero también la más costosa.

-   **Traffic Splitting (Canary):**
    -   Permite desviar un pequeño porcentaje del tráfico al nuevo despliegue durante un tiempo para monitorear su rendimiento antes de mover todo el tráfico.

## Personalización y Configuración

### .ebextensions
-   Puedes personalizar y configurar la infraestructura que Beanstalk crea mediante archivos de configuración.
-   Estos archivos deben estar en una carpeta llamada `.ebextensions` en la raíz de tu código fuente.
-   Son archivos YAML o JSON con la extensión `.config`.
-   **¿Qué puedes hacer con `.ebextensions`?**
    -   Modificar configuraciones por defecto (`option_settings`).
    -   Añadir recursos adicionales como una tabla de DynamoDB, un bucket de S3 o una caché de ElastiCache.
    -   Ejecutar comandos en las instancias durante el despliegue.
-   **Importante:** Elastic Beanstalk utiliza **CloudFormation** por debajo. Los archivos `.ebextensions` son esencialmente una forma de pasar configuraciones y recursos a CloudFormation. Los recursos creados por `.ebextensions` están ligados al ciclo de vida del entorno y se eliminan si el entorno se termina.

### Ciclo de Vida de RDS con Beanstalk
-   Beanstalk puede aprovisionar una base de datos RDS junto con tu entorno. Esto es útil para desarrollo y pruebas.
-   **Mala práctica para producción:** Si la base de datos está ligada al entorno, **se eliminará si terminas el entorno**, lo que resultaría en una pérdida total de datos.
-   **Mejor práctica para producción:** Crear la base de datos RDS de forma separada (desacoplada) y proporcionar la cadena de conexión a la aplicación de Beanstalk a través de variables de entorno.

---

### 🤔 Posibles Preguntas de Examen

1.  **Pregunta:** Un equipo quiere actualizar su aplicación en Elastic Beanstalk con cero tiempo de inactividad. La política de la empresa prohíbe reducir la capacidad de servicio durante el despliegue. ¿Qué estrategia de despliegue cumple con estos requisitos?
    *   **a)** All at once.
    *   **b)** Rolling.
    *   **c)** Immutable.
    *   **d)** In-place.

    **Respuesta:** c) Immutable. Esta política lanza un nuevo conjunto de instancias para la nueva versión y solo las pone en servicio cuando están saludables, asegurando cero downtime y sin reducción de capacidad. "Rolling with additional batch" también cumpliría, pero "Immutable" es una opción más robusta y segura que se ofrece.

2.  **Pregunta:** Un desarrollador necesita añadir una caché de ElastiCache a su entorno de Elastic Beanstalk. Quiere que la caché se cree y se elimine junto con el ciclo de vida del entorno. ¿Cuál es la mejor manera de lograr esto?
    *   **a)** Crear la caché manualmente desde la consola de ElastiCache.
    *   **b)** Incluir un script en el código de la aplicación que use el AWS SDK para crear la caché.
    *   **c)** Definir el recurso de ElastiCache en un archivo de configuración dentro del directorio `.ebextensions`.
    *   **d)** Usar la CLI de EB para crear la caché después de que el entorno esté en funcionamiento.

    **Respuesta:** c) Definir el recurso en `.ebextensions`. Este es el mecanismo diseñado para gestionar recursos de AWS adicionales cuyo ciclo de vida está ligado al del entorno de Beanstalk.

3.  **Pregunta:** Estás gestionando un entorno de producción crítico en Elastic Beanstalk. La base de datos RDS fue creada junto con el entorno. ¿Cuál es el mayor riesgo de esta configuración?
    *   **a)** La base de datos no se escalará automáticamente.
    *   **b)** Si el entorno de Beanstalk se termina, la base de datos también será eliminada.
    *   **c)** No se pueden crear Read Replicas para la base de datos.
    *   **d)** No se puede acceder a la base de datos desde fuera de la VPC de Beanstalk.

    **Respuesta:** b) Si el entorno se termina, la base de datos se elimina. Acoplar el ciclo de vida de la base de datos al del entorno es extremadamente arriesgado para datos de producción.

[Anterior: Contenedores (ECS, Fargate, ECR)](../D-Contenedores/09-ecs-ecr-fargate.md) | [Siguiente: Mensajería (SQS, SNS, Kinesis)](../F-Mensajeria/11-sqs-sns-kinesis.md)
