# 06: AWS Route 53

**Route 53** es el servicio de **Sistema de Nombres de Dominio (DNS)** de AWS. Es altamente disponible, escalable, y es el único servicio de AWS con un SLA (Acuerdo de Nivel de Servicio) del 100% de disponibilidad.

[Anterior: ELB y ASG](./05-elb-asg.md) | [Siguiente: AWS CloudFront](./07-cloudfront.md)

---

## Conceptos Fundamentales de Route 53

-   **Funciones Principales:**
    -   **DNS Gestionado:** Traduce nombres de dominio legibles por humanos (como `www.ejemplo.com`) a direcciones IP numéricas (`192.0.2.1`).
    -   **Registro de Dominios:** Puedes comprar y gestionar nombres de dominio directamente en Route 53.
    -   **Comprobaciones de Estado (Health Checks):** Monitorea la salud de tus recursos (servidores web, etc.).

-   **Hosted Zones (Zonas Alojadas):**
    -   Un contenedor para los registros (records) que definen cómo enrutar el tráfico para un dominio y sus subdominios.
    -   **Hosted Zone Pública:** Contiene registros para enrutar tráfico en Internet.
    -   **Hosted Zone Privada:** Contiene registros para enrutar tráfico dentro de una o más VPCs.

### Tipos de Registros (Records)

-   **A:** Mapea un nombre de host a una dirección **IPv4**.
-   **AAAA:** Mapea un nombre de host a una dirección **IPv6**.
-   **CNAME (Canonical Name):** Mapea un nombre de host a otro nombre de host.
    -   **Importante:** No se puede crear un registro CNAME para el dominio raíz (Zone Apex), por ejemplo, `ejemplo.com`. Solo para subdominios como `www.ejemplo.com`.
-   **NS (Name Server):** Especifica los servidores de nombres autorizados para la zona alojada.
-   **Alias Record (Registro de Alias):**
    -   Es una **extensión específica de AWS** al DNS.
    -   Funciona de manera similar a un CNAME, pero con ventajas clave:
        -   **Puede usarse en el Zone Apex** (dominio raíz).
        -   Mapea un nombre de host a un **recurso de AWS** (ej: un ELB, una distribución de CloudFront, un bucket de S3).
        -   Route 53 detecta automáticamente los cambios de IP del recurso de AWS subyacente.
        -   Las consultas a registros de alias son gratuitas.
        -   No se puede establecer un TTL; hereda el TTL del recurso de AWS al que apunta.

**Alias vs CNAME es un tema muy importante para el examen.** Usa un Alias siempre que puedas apuntar a un recurso de AWS.

## Políticas de Enrutamiento (Routing Policies)

Route 53 no enruta el tráfico directamente, sino que responde a las consultas de DNS con una o más direcciones IP según la política configurada. El cliente (navegador) es quien establece la conexión.

-   **Simple:**
    -   La configuración por defecto. Responde a una consulta de DNS con uno o más valores (ej: múltiples IPs). Si se devuelven múltiples valores, el cliente elige uno al azar.
    -   No se puede asociar con Health Checks.

-   **Failover (Conmutación por Error):**
    -   Configuración **Activo-Pasivo**.
    -   Dirige el tráfico a un recurso primario. Si este se vuelve insalubre (según un Health Check), Route 53 redirige automáticamente el tráfico al recurso secundario.

-   **Weighted (Ponderada):**
    -   Permite dividir el tráfico entre múltiples recursos en porcentajes que tú defines (pesos).
    -   Ejemplo: 80% del tráfico al recurso A, 20% al recurso B.
    -   Útil para pruebas A/B, despliegues Canary o para balancear carga entre regiones. Se puede asociar con Health Checks.

-   **Latency-based (Basada en Latencia):**
    -   Redirige a los usuarios al recurso de AWS que les proporciona la menor latencia.
    -   Por ejemplo, un usuario en Europa será dirigido a la región de Frankfurt, mientras que uno en Asia será dirigido a la región de Tokio.

-   **Geolocation (Geolocalización):**
    -   Redirige a los usuarios basándose en su **ubicación geográfica** (continente, país o estado de EE. UU.).
    -   Útil para personalizar contenido (localización) o para restringir la distribución de contenido por derechos de autor.
    -   Se debe crear un registro "Default" para los usuarios que no coincidan con ninguna ubicación definida.

-   **Multi-value Answer (Respuesta Multivalor):**
    -   Similar a la política Simple, pero permite asociar **Health Checks** a cada registro.
    -   Route 53 responde con hasta 8 registros saludables y el cliente elige uno al azar.
    -   Es una forma de lograr una especie de balanceo de carga del lado del cliente y alta disponibilidad, pero no reemplaza a un ELB.

-   **Geoproximity (Geoproximidad):**
    -   Una política avanzada (usada con Route 53 Traffic Flow) que enruta el tráfico basándose en la ubicación geográfica tanto de tus usuarios como de tus recursos.
    -   Permite definir un "sesgo" (bias) para expandir o contraer el tamaño de la región geográfica desde la que se enruta el tráfico a un recurso.

### Health Checks (Comprobaciones de Estado)
-   Route 53 puede monitorear la salud de un endpoint (IP o nombre de dominio).
-   Aproximadamente 15 verificadores de salud globales comprueban el endpoint. Si un número suficiente de ellos lo considera insalubre, el Health Check falla.
-   Los Health Checks son cruciales para las políticas de Failover, Weighted, Latency y Multi-value, ya que permiten a Route 53 dejar de devolver endpoints que no están funcionando.

---

### 🤔 Posibles Preguntas de Examen

1.  **Pregunta:** Quieres que tu dominio `miempresa.com` apunte directamente a un Application Load Balancer. ¿Qué tipo de registro de Route 53 deberías crear?
    *   **a)** Un registro CNAME apuntando al DNS del ALB.
    *   **b)** Un registro A apuntando a las direcciones IP del ALB.
    *   **c)** Un registro de Alias de tipo A apuntando al ALB.
    *   **d)** Un registro NS apuntando al ALB.

    **Respuesta:** c) Un registro de Alias. No se puede usar un CNAME para el dominio raíz (Zone Apex). Un registro de Alias sí se puede usar y es la forma correcta de apuntar un dominio (raíz o subdominio) a un recurso de AWS como un ALB.

2.  **Pregunta:** Tienes una aplicación desplegada en las regiones de `us-east-1` y `eu-west-1`. Quieres que los usuarios sean dirigidos a la región que les ofrezca el menor tiempo de respuesta. ¿Qué política de enrutamiento de Route 53 deberías usar?
    *   **a)** Geolocation.
    *   **b)** Weighted.
    *   **c)** Latency-based.
    *   **d)** Failover.

    **Respuesta:** c) Latency-based. Esta política está diseñada específicamente para enrutar el tráfico al centro de datos de AWS que proporciona la menor latencia al usuario final.

3.  **Pregunta:** Estás lanzando una nueva versión de tu sitio web y quieres enviar el 10% de tu tráfico a la nueva versión y el 90% a la versión antigua para realizar una prueba Canary. Ambas versiones están detrás de sus propios balanceadores de carga. ¿Qué política de enrutamiento deberías utilizar?
    *   **a)** Simple.
    *   **b)** Weighted.
    *   **c)** Geolocation.
    *   **d)** Multi-value Answer.

    **Respuesta:** b) Weighted. La política ponderada te permite distribuir el tráfico entre diferentes recursos según porcentajes específicos, lo cual es perfecto para despliegues Canary.

[Anterior: ELB y ASG](./05-elb-asg.md) | [Siguiente: AWS CloudFront](./07-cloudfront.md)
