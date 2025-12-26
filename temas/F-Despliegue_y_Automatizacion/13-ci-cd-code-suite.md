# 14: CI/CD en AWS (CodeCommit, CodeBuild, CodeDeploy, CodePipeline)

AWS proporciona un conjunto de servicios, conocidos como la **CodeSuite**, para ayudar a los desarrolladores a implementar prácticas de **CI/CD (Integración Continua y Despliegue Continuo)** de forma nativa en la nube.

[Anterior: AWS Step Functions](../D-Serverless/12-step-functions.md) | [Siguiente: Monitoreo y Observabilidad (CloudWatch, X-Ray)](../H-Seguridad_y_Monitoreo/15-cloudwatch-xray.md)

---

## AWS CodeCommit

-   **¿Qué es?** Un servicio de control de código fuente totalmente gestionado que aloja repositorios Git privados. Es la alternativa de AWS a GitHub o Bitbucket.
-   **Características:**
    -   Seguro: Cifra los repositorios en reposo y en tránsito. Se integra con IAM para la autenticación y autorización.
    -   Altamente disponible y escalable.

## AWS CodeBuild

-   **¿Qué es?** Un servicio de compilación e integración continua totalmente gestionado.
-   **¿Cómo funciona?** CodeBuild compila el código fuente, ejecuta pruebas unitarias y produce artefactos de software listos para desplegar.
-   **`buildspec.yml`:** La configuración de la compilación se define en un archivo llamado `buildspec.yml` que se coloca en la raíz del repositorio. Este archivo especifica los comandos a ejecutar en diferentes fases del ciclo de vida de la compilación:
    -   `install`: Instalar dependencias.
    -   `pre_build`: Comandos a ejecutar antes de la compilación (ej: autenticación con un registro).
    -   `build`: Los comandos principales de compilación y pruebas.
    -   `post_build`: Comandos finales (ej: empaquetar artefactos, subirlos a S3).
-   **Efímero:** Cada compilación se ejecuta en un entorno de contenedor limpio y temporal, lo que garantiza compilaciones consistentes y sin efectos secundarios.

## AWS CodeDeploy

-   **¿Qué es?** Un servicio que automatiza los despliegues de código a una variedad de servicios de cómputo, incluyendo instancias **EC2**, tareas de **ECS**, funciones **Lambda** e incluso servidores on-premises.
-   **`appspec.yml`:** La configuración del despliegue se define en un archivo `appspec.yml`. Este archivo le dice al agente de CodeDeploy qué hacer en cada fase del despliegue.
    -   **Para EC2/On-Premises:** Define qué archivos copiar y dónde, y especifica scripts a ejecutar en diferentes "ganchos" (hooks) del ciclo de vida como `BeforeInstall`, `AfterInstall`, `ApplicationStart`, y `ValidateService`.
    -   **Para Lambda/ECS:** Es más simple y generalmente define la versión de la función Lambda o la definición de tarea de ECS a desplegar.
-   **Estrategias de Despliegue:**
    -   **In-Place (En el sitio):** La aplicación se detiene en cada instancia, se instala la nueva versión y se inicia la nueva versión. Causa tiempo de inactividad.
    -   **Blue/Green:** La forma preferida. CodeDeploy aprovisiona un nuevo conjunto de instancias ("Green"), instala la nueva versión de la aplicación, y luego redirige el tráfico del entorno antiguo ("Blue") al nuevo. Permite un rollback rápido y seguro.

## AWS CodePipeline

-   **¿Qué es?** Es el servicio de orquestación que automatiza el flujo de lanzamiento de software completo (el "pipeline").
-   **¿Cómo funciona?** CodePipeline conecta todos los servicios anteriores para crear un flujo de CI/CD. Define una serie de etapas (Stages) por las que pasa el código cada vez que hay un cambio.
-   **Estructura de un Pipeline Típico:**
    1.  **Etapa de Origen (Source Stage):** Se activa cuando hay un cambio en el código fuente.
        -   *Proveedor:* **CodeCommit**, GitHub, Bitbucket, S3.
    2.  **Etapa de Compilación (Build Stage):** Toma el código fuente y produce un artefacto.
        -   *Proveedor:* **CodeBuild**.
    3.  **Etapa de Despliegue (Deploy Stage):** Despliega el artefacto a un entorno (ej: test o prod).
        -   *Proveedor:* **CodeDeploy**, CloudFormation, Elastic Beanstalk.

**Flujo Completo:** Un `git push` a **CodeCommit** dispara **CodePipeline**. Pipeline toma el código y se lo pasa a **CodeBuild**. CodeBuild ejecuta las pruebas y crea un artefacto (ej: un .jar o un conjunto de archivos). Si la compilación es exitosa, Pipeline toma el artefacto y se lo pasa a **CodeDeploy**, que lo despliega en las instancias EC2 o en Lambda.

---

### 🤔 Posibles Preguntas de Examen

1.  **Pregunta:** Un desarrollador necesita definir los comandos para compilar su aplicación Java y ejecutar las pruebas de JUnit. ¿En qué servicio y archivo debería definir estos pasos?
    *   **a)** En CodeDeploy, usando el archivo `appspec.yml`.
    *   **b)** En CodePipeline, en la configuración de la etapa de Build.
    *   **c)** En CodeBuild, usando el archivo `buildspec.yml`.
    *   **d)** En CodeCommit, como un hook de pre-commit.

    **Respuesta:** c) En CodeBuild, usando el archivo `buildspec.yml`. Este archivo es el lugar canónico para definir los comandos de compilación y prueba.

2.  **Pregunta:** Estás automatizando el despliegue de una aplicación a un clúster de EC2. Quieres asegurarte de que la aplicación se inicie correctamente y pase una serie de pruebas de salud antes de que el despliegue se considere exitoso. ¿En qué hook del ciclo de vida del `appspec.yml` de CodeDeploy deberías colocar el script que verifica la salud de la aplicación?
    *   **a)** `BeforeInstall`.
    *   **b)** `AfterInstall`.
    *   **c)** `ApplicationStart`.
    *   **d)** `ValidateService`.

    **Respuesta:** d) `ValidateService`. Este es el último hook en un despliegue y está diseñado específicamente para ejecutar pruebas que validen que el servicio se ha desplegado y está funcionando correctamente.

3.  **Pregunta:** ¿Cuál es el rol principal de AWS CodePipeline en el proceso de CI/CD?
    *   **a)** Almacenar el código fuente de la aplicación de forma segura.
    *   **b)** Compilar el código y ejecutar pruebas unitarias.
    *   **c)** Orquestar y automatizar el flujo de trabajo de lanzamiento, conectando las etapas de código fuente, compilación y despliegue.
    *   **d)** Desplegar la aplicación en servidores EC2 y Lambda.

    **Respuesta:** c) CodePipeline es el orquestador. No realiza las acciones por sí mismo, sino que invoca a otros servicios (como CodeCommit, CodeBuild y CodeDeploy) para que realicen las acciones en cada etapa.

[Anterior: AWS Step Functions](../D-Serverless/12-step-functions.md) | [Siguiente: Monitoreo y Observabilidad (CloudWatch, X-Ray)](../H-Seguridad_y_Monitoreo/15-cloudwatch-xray.md)
