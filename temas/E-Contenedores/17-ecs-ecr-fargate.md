# 09: Contenedores en AWS (ECS, Fargate, ECR)

AWS ofrece un ecosistema robusto para ejecutar aplicaciones en contenedores, principalmente a través de **ECS (Elastic Container Service)**.

[Anterior: RDS, Aurora y ElastiCache](../C-Bases_de_Datos/08-rds-aurora-elasticache.md) | [Siguiente: AWS Elastic Beanstalk](../E-Despliegue_y_Automatizacion/10-elastic-beanstalk.md)

---

## ECR (Elastic Container Registry)

-   Es el registro de imágenes de Docker gestionado por AWS.
-   Aquí es donde almacenas, gestionas y despliegas tus imágenes de contenedor.
-   Está completamente integrado con ECS y EKS.
-   El acceso se controla a través de políticas de IAM. Si tienes un error de permisos al intentar descargar una imagen, es casi seguro un problema de política de IAM.
-   Ofrece escaneo de vulnerabilidades, versionado y políticas de ciclo de vida de imágenes.

## ECS (Elastic Container Service)

-   Es el servicio de orquestación de contenedores propio de AWS. Permite ejecutar, detener y gestionar contenedores Docker en un clúster.

### Tipos de Lanzamiento (Launch Types): EC2 vs. Fargate (Concepto Clave)

| Característica | EC2 Launch Type | Fargate Launch Type |
| :--- | :--- | :--- |
| **Gestión de Infra** | **Tú gestionas** las instancias EC2 subyacentes (actualizaciones, parches, escalado del clúster). | **Serverless**. AWS gestiona toda la infraestructura subyacente. |
| **Control** | Mayor control sobre las instancias (puedes elegir el tipo, familia, etc.). | Menos control. Solo especificas la CPU y memoria que necesita tu tarea. |
| **Redes** | Múltiples contenedores pueden compartir la misma ENI (Interfaz de Red) de la instancia EC2. Requiere mapeo de puertos dinámico o estático. | Cada tarea obtiene su propia ENI y dirección IP privada. Simplifica la configuración de red. |
| **Costo** | Pagas por las instancias EC2 que ejecutas, independientemente de si están llenas de contenedores o no. | Pagas por la CPU y memoria solicitada por tus tareas, por el tiempo que se ejecutan. |
| **Caso de Uso** | Cargas de trabajo grandes y constantes donde puedes optimizar el uso de las instancias. | Cargas de trabajo variables, ráfagas, o si quieres eliminar la sobrecarga de gestionar servidores. |

### Componentes de ECS

-   **Task Definition (Definición de Tarea):** Es un blueprint (plano) en formato JSON que describe cómo lanzar un contenedor (o un grupo de contenedores que forman una tarea). Especifica:
    -   La imagen de Docker a usar (desde ECR).
    -   Los recursos de CPU y memoria requeridos.
    -   Los puertos a exponer.
    -   Variables de entorno y configuración de logs.
    -   El Rol de IAM de la tarea.
-   **Task (Tarea):** Una instancia en ejecución de una Task Definition.
-   **Service (Servicio):** Mantiene un número deseado de tareas ejecutándose simultáneamente. Se encarga de reiniciar tareas si fallan y se integra con los balanceadores de carga.

### Roles de IAM para ECS (Concepto de Seguridad Importante)

Hay dos roles de IAM clave en ECS:

1.  **EC2 Instance Profile (Solo para EC2 Launch Type):** Es el rol que asume la **instancia EC2** anfitriona. Se usa para que el **agente de ECS** en la instancia pueda comunicarse con el plano de control de ECS, descargar imágenes de ECR y enviar logs a CloudWatch.
2.  **ECS Task Role:** Es el rol que asume la **aplicación dentro del contenedor**. Le otorga a tu código los permisos para interactuar con otros servicios de AWS (ej: leer de un bucket de S3, escribir en una tabla de DynamoDB). Este rol se define en la Task Definition.

### Volúmenes de Datos y Almacenamiento
-   **EFS (Elastic File System):** Se puede montar en tareas de ECS (tanto EC2 como Fargate) para proporcionar almacenamiento persistente y compartido entre múltiples tareas.
-   **Bind Mounts (Solo para EC2 Launch Type):** Montan un directorio de la instancia EC2 anfitriona dentro del contenedor. Los datos persisten mientras viva la instancia.

### Auto Scaling de Servicios ECS
-   Puedes escalar automáticamente el **número de tareas** en tu servicio basándote en métricas como:
    -   Uso promedio de CPU o Memoria del servicio.
    -   Número de solicitudes por destino en el ALB.
-   Para el tipo de lanzamiento EC2, también debes escalar el clúster subyacente (el ASG de las instancias EC2) para asegurar que haya capacidad para las nuevas tareas. Los **Capacity Providers** de ECS ayudan a automatizar esto.

## AWS Copilot
-   Es una herramienta de línea de comandos (CLI) que simplifica la creación, el despliegue y la operación de aplicaciones en contenedores en AWS.
-   Abstrae gran parte de la configuración de infraestructura (VPC, ELB, ECS, etc.) permitiendo a los desarrolladores centrarse en el código.

## EKS (Elastic Kubernetes Service)
-   Es el servicio gestionado de **Kubernetes** en AWS.
-   Kubernetes es el orquestador de contenedores estándar de la industria (open-source).
-   EKS es la opción preferida si tu empresa ya utiliza Kubernetes on-premises o en otra nube y quiere migrar a AWS, o si se requiere una solución que no esté ligada a un proveedor específico (vendor-neutral).

---

### 🤔 Posibles Preguntas de Examen

1.  **Pregunta:** Un equipo de desarrollo quiere desplegar una aplicación en contenedores, pero quiere minimizar absolutamente la sobrecarga de gestión de infraestructura. No quieren parchear sistemas operativos ni gestionar clústeres de servidores. ¿Qué servicio o tipo de lanzamiento de ECS deberían elegir?
    *   **a)** ECS con EC2 Launch Type.
    *   **b)** ECS con Fargate Launch Type.
    *   **c)** EKS con nodos autogestionados.
    *   **d)** Desplegar los contenedores manualmente en instancias EC2.

    **Respuesta:** b) ECS con Fargate Launch Type. Fargate es la opción serverless que elimina la necesidad de gestionar la infraestructura subyacente.

2.  **Pregunta:** Una aplicación en contenedor que se ejecuta como una tarea de ECS necesita escribir logs en un bucket de S3. ¿Cómo deberías concederle estos permisos de la forma más segura?
    *   **a)** Adjuntar una política de S3 al rol de la instancia EC2 donde se ejecuta la tarea.
    *   **b)** Especificar un ECS Task Role con los permisos de S3 necesarios en la Task Definition.
    *   **c)** Guardar las credenciales de un usuario de IAM en las variables de entorno del contenedor.
    *   **d)** Hacer el bucket de S3 público.

    **Respuesta:** b) Especificar un ECS Task Role. Este es el mecanismo de seguridad diseñado para otorgar permisos a la propia aplicación dentro del contenedor, siguiendo el principio de privilegio mínimo.

3.  **Pregunta:** Estás configurando una Task Definition para un servicio web. Quieres que el balanceador de carga pueda enrutar el tráfico a múltiples contenedores del mismo servicio que se ejecutan en la misma instancia EC2. ¿Qué configuración de red es necesaria?
    *   **a)** Asignar una IP elástica a cada contenedor.
    *   **b)** Usar mapeo de puertos dinámico, donde el contenedor expone un puerto y el host asigna uno aleatorio.
    *   **c)** Configurar cada tarea para que se ejecute en su propia instancia EC2.
    *   **d)** Usar Fargate en lugar de EC2.

    **Respuesta:** b) Usar mapeo de puertos dinámico. El Application Load Balancer (ALB) puede registrar destinos con puertos dinámicos, lo que le permite encontrar y enrutar el tráfico al puerto correcto para cada contenedor en la misma instancia anfitriona.

[Anterior: RDS, Aurora y ElastiCache](../C-Bases_de_Datos/08-rds-aurora-elasticache.md) | [Siguiente: AWS Elastic Beanstalk](../E-Despliegue_y_Automatizacion/10-elastic-beanstalk.md)
