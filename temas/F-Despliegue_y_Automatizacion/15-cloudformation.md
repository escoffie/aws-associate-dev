# 13: AWS CloudFormation

**CloudFormation** es el servicio de **Infraestructura como Código (IaC)** de AWS. Permite modelar, aprovisionar y gestionar recursos de AWS de una manera declarativa y automatizada.

[Anterior: CLI, SDK y Roles de IAM](./12-cli-sdk-iam-roles.md) | [Siguiente: Volver al Índice](../../README.md)

---

## Conceptos Fundamentales de CloudFormation

-   **Enfoque Declarativo:** En lugar de escribir comandos para crear recursos (enfoque imperativo), tú **declaras** el estado final deseado de tu infraestructura en un archivo de plantilla, y CloudFormation se encarga de averiguar cómo llegar a ese estado.
-   **Plantillas (Templates):** Son archivos de texto en formato **YAML** o **JSON** que describen todos los recursos de AWS que deseas crear y configurar.
-   **Stacks:** Son los conjuntos de recursos que CloudFormation crea, actualiza o elimina al gestionar una plantilla. Un stack se gestiona como una sola unidad. Si eliminas el stack, se eliminan todos los recursos que contiene.

## Estructura de una Plantilla de CloudFormation

Una plantilla se compone de varias secciones. Las más importantes son:

-   **Resources (Recursos) - (Obligatoria):** Es el corazón de la plantilla. Aquí declaras los recursos de AWS que quieres crear, como `AWS::EC2::Instance`, `AWS::S3::Bucket`, etc.

-   **Parameters (Parámetros):** Permiten introducir valores personalizados a tu plantilla en el momento de la creación o actualización del stack. Esto hace que las plantillas sean reutilizables. Por ejemplo, puedes parametrizar el tipo de instancia EC2 o el nombre de un entorno (`dev`, `prod`).

-   **Mappings (Mapeos):** Son variables fijas y codificadas en la plantilla. Son útiles para definir valores que cambian según un contexto, como la región de AWS o el entorno. Por ejemplo, puedes mapear un ID de AMI diferente para cada región.

-   **Outputs (Salidas):** Declaran valores de salida que puedes ver en la consola o, más importante, **importar en otros stacks**. Por ejemplo, un stack de red puede exportar el ID de una VPC para que un stack de aplicación pueda usarlo.

-   **Conditions (Condiciones):** Controlan si ciertos recursos se crean o si ciertas propiedades se asignan, basándose en una condición (ej: `CreateProdResources` si el parámetro de entorno es `prod`).

### Funciones Intrínsecas (Intrinsic Functions) - Concepto Clave

Son funciones integradas que puedes usar en tus plantillas para asignar valores de forma dinámica.

-   `!Ref` (Fn::Ref):
    -   Referencia el valor de un **parámetro**.
    -   Referencia el ID físico de un **recurso** (ej: el ID de una instancia EC2).

-   `!GetAtt` (Fn::GetAtt):
    -   Recupera el valor de un **atributo** de un recurso. Ejemplo: `!GetAtt MyEC2Instance.PublicIp` para obtener la IP pública de una instancia.
    -   Los atributos disponibles varían para cada tipo de recurso y están en la documentación.

-   `!FindInMap` (Fn::FindInMap):
    -   Recupera un valor de la sección `Mappings`. Sintaxis: `!FindInMap [MapName, TopLevelKey, SecondLevelKey]`.

-   `!Join` (Fn::Join):
    -   Une una lista de valores con un delimitador. Ejemplo: `!Join [":", ["a", "b", "c"]]` resulta en `"a:b:c"`.

-   `!Sub` (Fn::Sub):
    -   Sustituye variables en una cadena de texto. Es muy útil para construir nombres o ARNs dinámicamente. Ejemplo: `!Sub "arn:aws:s3:::${MyBucketName}"`.

## Despliegue y Gestión de Stacks

-   **Rollbacks:**
    -   **En caso de fallo en la creación:** Por defecto, CloudFormation elimina todos los recursos creados hasta el momento del fallo (rollback completo) para evitar estados inconsistentes.
    -   **En caso de fallo en la actualización:** CloudFormation revierte el stack al último estado de funcionamiento conocido.

-   **Change Sets (Conjuntos de Cambios):**
    -   Es una **vista previa** de los cambios que CloudFormation realizará antes de aplicarlos.
    -   Te muestra qué recursos se crearán, modificarán o eliminarán. Es una práctica recomendada fundamental para evitar cambios inesperados en entornos de producción.

-   **Nested Stacks vs. Cross-Stack References:**
    -   **Nested Stacks (Stacks Anidados):** Un stack que crea otros stacks. Útil para reutilizar plantillas comunes (ej: una plantilla estándar para crear un ALB). El ciclo de vida de los stacks anidados está ligado al del stack principal.
    -   **Cross-Stack References (Referencias Cruzadas):** Un stack **exporta** un valor de salida (Output), y otro stack lo **importa** usando `!ImportValue`. Esto permite desacoplar los ciclos de vida de los stacks. **No puedes eliminar un stack que está exportando un valor si otro stack lo está utilizando.**

-   **StackSets:**
    -   Permiten crear, actualizar o eliminar stacks en **múltiples cuentas y regiones de AWS** con una sola operación. Ideal para desplegar una línea base de recursos en toda una organización.

-   **Stack Policies (Políticas de Stack):**
    -   Un documento JSON que protege los recursos de un stack contra **actualizaciones no intencionadas**.
    -   Por defecto, todas las actualizaciones están permitidas. Una política de stack lo cambia a "todo denegado por defecto". Debes permitir explícitamente las acciones de actualización sobre los recursos que sí quieres que puedan cambiar.
    -   Es una red de seguridad para recursos críticos, como bases de datos o VPCs.

---

### 🤔 Posibles Preguntas de Examen

1.  **Pregunta:** Un desarrollador quiere pasar el ID de una VPC creada en un stack de red (NetworkStack) a un stack de aplicación (AppStack). Quiere que ambos stacks tengan ciclos de vida independientes. ¿Cuál es la mejor manera de lograr esto?
    *   **a)** Usar un stack anidado, donde AppStack está anidado dentro de NetworkStack.
    *   **b)** Hacer que NetworkStack exporte el ID de la VPC en su sección `Outputs` y que AppStack lo importe usando la función `!ImportValue`.
    *   **c)** Escribir el ID de la VPC en un archivo en S3 y leerlo desde AppStack.
    *   **d)** Usar la función `!Ref` para referenciar la VPC directamente desde el otro stack.

    **Respuesta:** b) Exportar e importar. Este es el patrón de referencias cruzadas (cross-stack reference) diseñado para compartir recursos entre stacks con ciclos de vida independientes.

2.  **Pregunta:** Antes de actualizar un stack de CloudFormation en producción, el equipo de operaciones quiere revisar exactamente qué recursos serán modificados o eliminados. ¿Qué característica de CloudFormation deberían usar?
    *   **a)** Una política de stack (Stack Policy).
    *   **b)** Un conjunto de cambios (Change Set).
    *   **c)** El log de eventos del stack.
    *   **d)** La opción de rollback.

    **Respuesta:** b) Un conjunto de cambios (Change Set). Su propósito es precisamente proporcionar una vista previa detallada de los cambios antes de su ejecución.

3.  **Pregunta:** Has definido una plantilla de CloudFormation para crear una instancia EC2 y un Security Group. Quieres que el Security Group se cree solo si el parámetro de entorno es "prod". ¿Qué sección de la plantilla deberías usar para definir esta lógica?
    *   **a)** `Parameters`.
    *   **b)** `Mappings`.
    *   **c)** `Outputs`.
    *   **d)** `Conditions`.

    **Respuesta:** d) `Conditions`. Las condiciones se utilizan para controlar la creación de recursos o la asignación de propiedades basándose en la evaluación de otras entradas como los parámetros.

[Anterior: CLI, SDK y Roles de IAM](./12-cli-sdk-iam-roles.md) | [Siguiente: Volver al Índice](../../README.md)
