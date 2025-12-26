# 07: AWS CloudFront

**CloudFront** es la **Red de Entrega de Contenido (CDN - Content Delivery Network)** de AWS. Mejora significativamente el rendimiento de sitios web y APIs al cachear el contenido en las **ubicaciones de borde (Edge Locations)** de AWS, que están distribuidas por todo el mundo, más cerca de los usuarios finales.

[Anterior: AWS Route 53](./06-route53.md) | [Siguiente: RDS, Aurora y ElastiCache](../C-Bases_de_Datos/08-rds-aurora-elasticache.md)

---

## Conceptos Fundamentales de CloudFront

-   **Cómo funciona:** Cuando un usuario solicita contenido, CloudFront lo entrega desde la Edge Location que le proporciona la menor latencia. Si el contenido no está en la caché de esa ubicación, CloudFront lo recupera del **origen (Origin)**, lo almacena en la caché (según la configuración) y lo sirve al usuario.
-   **Orígenes (Origins):** Pueden ser un bucket de S3, una instancia EC2, un Application Load Balancer o cualquier otro endpoint HTTP accesible públicamente.
-   **Distribución (Distribution):** Es el recurso de CloudFront que define cómo se entregará el contenido (configuración de orígenes, caché, seguridad, etc.).

### Caché de CloudFront

-   **Clave de Caché (Cache Key):** Es el identificador único para cada objeto en la caché. Por defecto, se compone del nombre del host de la distribución y la ruta del recurso solicitado (URL).
-   **Políticas de Caché (Cache Policies):** Permiten personalizar la Cache Key para incluir elementos adicionales como:
    -   **Cabeceras HTTP (Headers):** Útil para servir contenido diferente basado en el tipo de dispositivo (`User-Agent`).
    -   **Cookies:** Para servir contenido personalizado para usuarios autenticados.
    -   **Query Strings:** Para cachear resultados de búsqueda diferentes (`/search?q=a` es diferente de `/search?q=b`).
-   **TTL (Time to Live):** Controla cuánto tiempo permanece un objeto en la caché. Se puede configurar en CloudFront o ser controlado por el origen mediante las cabeceras `Cache-Control` y `Expires`.
-   **Invalidaciones de Caché (Cache Invalidations):** Si actualizas un objeto en el origen (ej: en S3), CloudFront no lo sabrá hasta que el TTL expire. Una invalidación te permite forzar la eliminación de objetos de la caché antes de que expiren, asegurando que los usuarios reciban la versión más reciente. Se puede invalidar todo (`*`) o rutas específicas (`/images/*`).

### Comportamientos de Caché (Cache Behaviors)
-   Permiten definir diferentes configuraciones de caché y origen para diferentes patrones de URL.
-   Ejemplo:
    -   Las solicitudes a `/images/*` se enrutan a un bucket de S3 con un TTL largo.
    -   Las solicitudes a `/api/*` se enrutan a un Application Load Balancer, deshabilitando la caché para asegurar que siempre se obtengan datos dinámicos.
    -   `/*` (comportamiento por defecto) maneja todo el resto del tráfico.

### Grupos de Origen (Origin Groups)
-   Proporcionan alta disponibilidad mediante una configuración de **failover**.
-   Un grupo de origen consta de un origen primario y uno secundario. Si el origen primario falla (devuelve errores de HTTP 5xx o 4xx), CloudFront redirige automáticamente el tráfico al origen secundario.

## Seguridad en CloudFront

-   **Restricción Geográfica (Geo Restriction):**
    -   Permite restringir el acceso al contenido por país.
    -   **Allow List:** Solo los usuarios de los países en la lista pueden acceder.
    -   **Block List:** Los usuarios de los países en la lista no pueden acceder.

-   **URLs Firmadas y Cookies Firmadas (Signed URLs / Signed Cookies):**
    -   Son el método para restringir el acceso a contenido privado y asegurar que solo usuarios autorizados puedan verlo.
    -   Se adjunta una política a la URL/cookie que puede incluir una fecha de expiración, un rango de IPs permitido, etc.
    -   **URL Firmada:** Concede acceso a **un solo archivo**.
    -   **Cookie Firmada:** Concede acceso a **múltiples archivos** (ej: todos los videos de un directorio).

    **CloudFront Signed URL vs. S3 Pre-Signed URL:**
    -   **CloudFront Signed URL:** El contenido se sirve desde la caché de CloudFront, es más rápido y económico para contenido popular. Permite más controles (IP, fecha).
    -   **S3 Pre-Signed URL:** El contenido se sirve directamente desde S3, sin caché. La solicitud se realiza con los permisos del principal de IAM que la firmó.

-   **Origin Access Identity (OAI) y Origin Access Control (OAC):**
    -   OAI (antiguo) y OAC (nuevo, recomendado) son mecanismos para restringir el acceso a un bucket de S3 para que **solo se pueda acceder a través de CloudFront**.
    -   Esto evita que los usuarios se salten CloudFront y accedan a los objetos directamente desde S3 usando la URL del bucket. Se configura una política de bucket que solo permite el acceso desde la identidad de CloudFront.

-   **Field-Level Encryption (Cifrado a Nivel de Campo):**
    -   Permite cifrar datos sensibles (ej: números de tarjeta de crédito, PII) en solicitudes `POST` en la Edge Location, antes de que la solicitud llegue a tu origen.
    -   La información se cifra con una clave pública y solo tu aplicación en el origen (con la clave privada) puede descifrarla.

---

### 🤔 Posibles Preguntas de Examen

1.  **Pregunta:** Tienes un sitio web de streaming de video con contenido premium. Quieres que solo los suscriptores de pago puedan acceder a los videos, y quieres que los videos se sirvan desde la ubicación de CloudFront más cercana al usuario para un rendimiento óptimo. ¿Qué combinación de servicios y características deberías usar?
    *   **a)** Un bucket de S3 público con una distribución de CloudFront.
    *   **b)** Un bucket de S3 privado, una distribución de CloudFront y URLs firmadas de CloudFront.
    *   **c)** Un bucket de S3 privado y URLs prefirmadas de S3.
    *   **d)** Un bucket de S3 con una política que permite el acceso solo a IPs de suscriptores.

    **Respuesta:** b) Un bucket de S3 privado, una distribución de CloudFront y URLs firmadas. El bucket privado y las URLs firmadas protegen el contenido, mientras que CloudFront proporciona el rendimiento de la CDN.

2.  **Pregunta:** Has desplegado una nueva hoja de estilos CSS para tu sitio web, pero los usuarios siguen viendo la versión antigua. El contenido se sirve a través de CloudFront desde un bucket de S3. ¿Cuál es la forma más rápida de asegurar que todos los usuarios reciban el nuevo archivo CSS?
    *   **a)** Esperar a que el TTL del objeto en la caché de CloudFront expire.
    *   **b)** Eliminar la distribución de CloudFront y crear una nueva.
    *   **c)** Crear una invalidación de caché para el archivo CSS (ej: `/styles/main.css`).
    -   **d)** Cambiar el nombre del archivo CSS y actualizar el HTML.

    **Respuesta:** c) Crear una invalidación de caché. Esto fuerza a CloudFront a eliminar el objeto de todas sus cachés de borde, de modo que la próxima solicitud obtendrá la nueva versión del origen. (d) también funcionaría, pero la invalidación es el mecanismo diseñado para este propósito.

3.  **Pregunta:** Tu aplicación tiene una API (`/api/*`) y un frontend de React con assets estáticos (`/static/*`). Quieres que las llamadas a la API nunca se cacheen y siempre lleguen a tu Application Load Balancer, mientras que los assets estáticos se cacheen en CloudFront por un largo tiempo. ¿Cómo deberías configurar tu distribución de CloudFront?
    *   **a)** Crear una única política de caché para toda la distribución.
    *   **b)** Configurar dos orígenes (S3 y ALB) y usar comportamientos de caché (Cache Behaviors) con diferentes patrones de ruta (`/api/*` y `/static/*`).
    *   **c)** Usar un grupo de origen (Origin Group) para que falle entre S3 y el ALB.
    *   **d)** Poner todos los assets en un bucket de S3 y la API en otro.

    **Respuesta:** b) Configurar dos orígenes y usar comportamientos de caché. Los comportamientos permiten definir reglas de enrutamiento y caché específicas para diferentes partes de tu aplicación, lo cual es exactamente lo que se necesita aquí.

[Anterior: AWS Route 53](./06-route53.md) | [Siguiente: RDS, Aurora y ElastiCache](../C-Bases_de_Datos/08-rds-aurora-elasticache.md)
