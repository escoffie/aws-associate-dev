# 11: Amazon API Gateway

**API Gateway** es un servicio totalmente gestionado que permite a los desarrolladores crear, publicar, mantener, monitorear y proteger APIs a cualquier escala. Actúa como la "puerta de entrada" para que las aplicaciones accedan a la lógica de negocio, los datos o la funcionalidad de tus servicios backend.

[Anterior: AWS Lambda](./10-lambda.md) | [Siguiente: AWS Step Functions](./12-step-functions.md)

---

## Tipos de API

-   **REST API:** El tipo más completo en características. Ofrece control granular sobre la solicitud y la respuesta, así como gestión de API, planes de uso, etc.
-   **HTTP API:** Una nueva generación de APIs. Son hasta un 71% más baratas y un 60% más rápidas que las REST APIs, pero tienen un conjunto de características más reducido. Son ideales para crear APIs sencillas que actúan como proxy para funciones Lambda o backends HTTP.
-   **WebSocket API:** Para aplicaciones que necesitan comunicación bidireccional en tiempo real, como aplicaciones de chat o paneles de control en vivo.

### Tipos de Endpoints de API

-   **Edge-Optimized (Optimizado para el Borde):** El tipo por defecto. Las solicitudes se enrutan a través de la red de ubicaciones de borde de **CloudFront**, lo que mejora el rendimiento para clientes distribuidos geográficamente.
-   **Regional:** Para clientes que se encuentran en la misma región que la API. No utiliza la red de CloudFront.
-   **Privado (Private):** Solo se puede acceder a la API desde dentro de tu VPC a través de un VPC Endpoint de interfaz.

## Integraciones de Backend

API Gateway conecta las solicitudes del cliente con la lógica de backend a través de integraciones.

-   **Integración con Lambda:** Es el patrón más común en arquitecturas serverless.
    -   **Integración de Proxy Lambda (Lambda Proxy Integration):** Es la forma más simple y recomendada. API Gateway pasa el evento de solicitud completo (cabeceras, cuerpo, parámetros) a la función Lambda. La función Lambda devuelve un objeto JSON con el `statusCode`, `headers` y `body`.
    -   **Integración sin Proxy (Non-Proxy / Custom):** Ofrece más control, permitiendo transformar la solicitud entrante antes de enviarla a Lambda y la respuesta de Lambda antes de enviarla al cliente. Es más complejo de configurar.
-   **Integración HTTP:** Permite que API Gateway actúe como un proxy HTTP, reenviando solicitudes a un backend HTTP existente (ej: un ALB o un servicio en EC2).
-   **Integración de Servicio de AWS:** Permite integrar una ruta de la API directamente con la API de un servicio de AWS, **sin necesidad de una función Lambda intermedia**. Por ejemplo, puedes tener un endpoint que escriba directamente en una cola de SQS o lea de una tabla de DynamoDB.

## Seguridad y Autorización (Concepto Clave)

API Gateway proporciona múltiples mecanismos para proteger tus APIs.

-   **Autenticación y Autorización de IAM:** Utiliza roles y políticas de IAM para controlar quién puede invocar tu API. Las solicitudes deben estar firmadas con credenciales de AWS (Signature V4).
-   **Autorizadores Lambda (Lambda Authorizers / Custom Authorizers):** Utiliza una función Lambda para ejecutar lógica de autorización personalizada. Es la forma más flexible.
    -   Un caso de uso común es validar un token de autenticación (ej: un JWT Bearer token) que el cliente envía en una cabecera. La función Lambda valida el token y devuelve una política de IAM que permite o deniega la solicitud.
-   **Autorizadores de Grupos de Usuarios de Cognito (Cognito User Pools):** Se integra directamente con Cognito para autenticar y autorizar a los usuarios de tu aplicación. El cliente primero se autentica con Cognito para obtener un token de identidad o de acceso, y luego lo presenta a la API.
-   **Claves de API y Planes de Uso (API Keys & Usage Plans):**
    -   Las **Claves de API** son cadenas que distribuyes a los clientes de tu API. No son un mecanismo de autenticación, sino de identificación.
    -   Los **Planes de Uso** se asocian con las Claves de API y permiten establecer límites de tasa (throttling) y cuotas en las solicitudes para diferentes clientes.

## CORS (Cross-Origin Resource Sharing)

-   CORS es un mecanismo de seguridad del navegador que impide que una página web realice solicitudes a un dominio diferente al que sirvió la página.
-   Si tu API es invocada por una aplicación web de un solo origen (Single Page Application - SPA) alojada en un dominio diferente, **debes habilitar CORS** en tu API.
-   API Gateway puede gestionar esto automáticamente añadiendo las cabeceras CORS necesarias (como `Access-Control-Allow-Origin`) a las respuestas de la API.

## Etapas y Dominios Personalizados

-   **Etapas (Stages):** Son instantáneas de tu API, que te permiten gestionar diferentes versiones del despliegue (ej: `v1`, `dev`, `test`, `prod`). Cada etapa tiene su propia URL de invocación.
-   **Dominios Personalizados (Custom Domains):** Permiten asociar un nombre de dominio amigable (ej: `api.miempresa.com`) a tu API, en lugar de usar la URL de invocación por defecto generada por AWS.

---

### 🤔 Posibles Preguntas de Examen

1.  **Pregunta:** Estás construyendo una API REST para una aplicación móvil. La autenticación se gestiona a través de un proveedor de identidad de terceros que emite tokens JWT. ¿Qué mecanismo de autorización de API Gateway es el más adecuado para validar estos tokens antes de permitir el acceso al backend?
    *   **a)** Roles y políticas de IAM.
    *   **b)** Un Autorizador Lambda (Lambda Authorizer).
    *   **c)** Un Plan de Uso con Claves de API.
    *   **d)** Un Grupo de Usuarios de Cognito.

    **Respuesta:** b) Un Autorizador Lambda. Es la herramienta perfecta para implementar lógica de autorización personalizada, como la decodificación y validación de un token JWT de un tercero.

2.  **Pregunta:** Un desarrollador está creando una API simple para un proyecto interno. Los requisitos son un bajo costo y la menor latencia posible. La API solo necesita actuar como un proxy para unas pocas funciones Lambda. ¿Qué tipo de API Gateway debería elegir?
    *   **a)** REST API con un endpoint Edge-Optimized.
    *   **b)** HTTP API.
    *   **c)** WebSocket API.
    *   **d)** REST API con un endpoint Privado.

    **Respuesta:** b) HTTP API. Están diseñadas para ser más baratas y rápidas que las REST APIs y son ideales para casos de uso simples como el proxy Lambda.

3.  **Pregunta:** Una aplicación web de una sola página (SPA) alojada en `www.mi-app.com` intenta realizar una llamada a tu API Gateway alojada en un dominio diferente, pero recibe un error de "CORS" en el navegador. ¿Cuál es la causa más probable?
    *   **a)** La función Lambda del backend tiene un error.
    *   **b)** La API no tiene CORS habilitado, por lo que no devuelve la cabecera `Access-Control-Allow-Origin`.
    *   **c)** El usuario no está autenticado con IAM.
    *   **d)** La API Key es inválida.

    **Respuesta:** b) La falta de cabeceras CORS es la causa de los errores de este tipo en el navegador cuando se realizan solicitudes entre diferentes dominios.

[Anterior: AWS Lambda](./10-lambda.md) | [Siguiente: AWS Step Functions](./12-step-functions.md)
