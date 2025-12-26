# 05: ELB (Elastic Load Balancing) y ASG (Auto Scaling Groups)

ELB y ASG son dos servicios que trabajan en conjunto para crear aplicaciones web escalables, altamente disponibles y tolerantes a fallos en AWS.

[Anterior: AWS VPC](../A-Fundamentos/04-vpc.md) | [Siguiente: AWS Route 53](./06-route53.md)

---

## ELB (Elastic Load Balancing)

**ELB** distribuye automáticamente el tráfico entrante de la aplicación a través de múltiples destinos, como instancias EC2, contenedores, direcciones IP y funciones Lambda.

AWS ofrece 4 tipos de balanceadores de carga:

1.  **Application Load Balancer (ALB):**
    -   Opera en la **Capa 7 (HTTP/HTTPS)**. Es ideal para aplicaciones web modernas.
    -   Permite el enrutamiento basado en reglas complejas (por ruta de URL, por nombre de host). Por ejemplo, `dominio.com/api` puede ir a un grupo de servidores y `dominio.com/imágenes` a otro.
    -   Se integra perfectamente con servicios de contenedores como **ECS** y **EKS**.
    -   Soporta redirecciones (HTTP a HTTPS), autenticación de usuarios y hosts con IP fija.

2.  **Network Load Balancer (NLB):**
    -   Opera en la **Capa 4 (TCP/UDP/TLS)**. Está diseñado para un rendimiento ultra alto.
    -   Capaz de manejar millones de solicitudes por segundo con latencia muy baja.
    -   Proporciona una **dirección IP estática por Zona de Disponibilidad** y puede asociarse con una Elastic IP, lo cual es útil para hacer *whitelisting* en firewalls de clientes.
    -   Ideal para cargas de trabajo de TCP/UDP, como servidores de juegos, aplicaciones financieras de alta frecuencia o cualquier aplicación donde el rendimiento extremo sea clave.

3.  **Gateway Load Balancer (GWLB):**
    -   Opera en la **Capa 3 (Red)**. Permite desplegar, escalar y gestionar dispositivos virtuales de terceros, como firewalls, sistemas de detección de intrusiones (IDS/IPS), etc.
    -   Funciona como un punto único de entrada y salida para todo el tráfico que se desea inspeccionar.

4.  **Classic Load Balancer (CLB):**
    -   La generación anterior (v1). **Está obsoleto** y no se recomienda para nuevas aplicaciones. No es un tema relevante para el examen actual.

### Conceptos Clave de ELB

-   **Health Checks (Comprobaciones de Estado):** El ELB realiza comprobaciones periódicas a sus destinos (ej: instancias EC2) para asegurarse de que están saludables. Si un destino falla la comprobación, el ELB deja de enviarle tráfico hasta que se recupere.
-   **Sticky Sessions (Sesiones Adherentes):** Permite que un cliente específico sea redirigido consistentemente a la misma instancia de destino. Esto es útil para aplicaciones que almacenan información de sesión localmente. Se gestiona a través de cookies.
-   **Cross-Zone Load Balancing:**
    -   Si está habilitado, el ELB distribuye el tráfico de manera uniforme entre todas las instancias registradas en todas las Zonas de Disponibilidad.
    -   Si está deshabilitado, cada nodo del ELB solo distribuye el tráfico a las instancias dentro de su propia AZ.
    -   **En ALB, está habilitado por defecto.** En NLB, está deshabilitado por defecto.
-   **SSL/TLS Termination:** El ELB puede gestionar los certificados SSL/TLS, lo que descarga el trabajo de cifrado y descifrado de las instancias EC2. Esto simplifica la gestión de certificados y permite que las instancias se centren en su lógica de negocio.
-   **Server Name Indication (SNI):** Permite al ELB alojar múltiples certificados SSL en el mismo listener, lo que le permite servir tráfico seguro para múltiples dominios (ej: `api.dominio.com` y `www.dominio.com`) desde el mismo balanceador.
-   **Connection Draining / Deregistration Delay:** Cuando una instancia se está des-registrando (ya sea por un escalado hacia adentro o por no estar saludable), esta característica asegura que las solicitudes en curso (in-flight requests) tengan tiempo de completarse antes de que la conexión se cierre por completo.

## ASG (Auto Scaling Groups)

**ASG** ayuda a garantizar que tengas el número correcto de instancias EC2 disponibles para manejar la carga de tu aplicación. Es el pilar de la elasticidad en AWS.

-   **Funcionalidades Principales:**
    -   **Scale-out (Escalado hacia afuera):** Añade instancias EC2 para manejar un aumento de la carga.
    -   **Scale-in (Escalado hacia adentro):** Elimina instancias EC2 para reducir costos durante períodos de baja demanda.
    -   **Mantener la Salud:** Si una instancia se termina o se vuelve insalubre, el ASG la reemplaza automáticamente para mantener el número deseado de instancias.
-   **Componentes de un ASG:**
    -   **Launch Template / Launch Configuration:** Una plantilla que define qué tipo de instancia EC2 lanzar (AMI, tipo de instancia, Security Groups, Rol de IAM, etc.). Los **Launch Templates** son más nuevos y recomendados.
    -   **Min / Max / Desired Capacity:** Define el número mínimo, máximo y deseado de instancias que el ASG debe mantener.

### Políticas de Escalado (Scaling Policies)

-   **Target Tracking Scaling (Seguimiento de Objetivo):** La más simple. "Quiero que el uso promedio de CPU de mis instancias sea del 50%". El ASG ajustará el número de instancias para mantener esa métrica en el objetivo.
-   **Step Scaling:** "Si el uso de CPU supera el 70%, añade 2 instancias". "Si cae por debajo del 30%, elimina 1 instancia".
-   **Scheduled Actions (Acciones Programadas):** Escala la capacidad en función de patrones predecibles. "Todos los viernes a las 5 PM, aumenta la capacidad mínima a 10 instancias".
-   **Predictive Scaling (Escalado Predictivo):** Utiliza Machine Learning para predecir la carga futura y programar los ajustes de capacidad por adelantado.

### Conceptos Clave de ASG

-   **Scaling Cooldown:** Un período de tiempo después de una actividad de escalado durante el cual el ASG no iniciará ni terminará instancias adicionales. Esto permite que las métricas se estabilicen.
-   **Instance Refresh:** Permite realizar una actualización gradual de las instancias en un ASG, por ejemplo, cuando se actualiza la AMI en el Launch Template.

---

### 🤔 Posibles Preguntas de Examen

1.  **Pregunta:** Estás diseñando una arquitectura para una aplicación de juegos multijugador masivo en línea que utiliza el protocolo UDP para la comunicación en tiempo real. La aplicación necesita un rendimiento extremadamente alto y una latencia muy baja. ¿Qué tipo de balanceador de carga es el más adecuado?
    *   **a)** Application Load Balancer (ALB).
    *   **b)** Classic Load Balancer (CLB).
    *   **c)** Gateway Load Balancer (GWLB).
    *   **d)** Network Load Balancer (NLB).

    **Respuesta:** d) Network Load Balancer (NLB). Es el único que opera en la Capa 4 y está optimizado para un rendimiento extremo y baja latencia con protocolos como TCP y UDP.

2.  **Pregunta:** Un Auto Scaling Group está configurado con una capacidad mínima de 2 y máxima de 10. La política de escalado es de tipo "Target Tracking" con el objetivo de mantener la utilización de CPU en un 60%. Actualmente, hay 4 instancias y el uso promedio de CPU es del 85%. ¿Qué acción tomará el ASG?
    *   **a)** Terminará instancias (scale-in).
    *   **b)** Lanzará nuevas instancias (scale-out).
    *   **c)** No hará nada porque ya está dentro de los límites de min/max.
    *   **d)** Enviará una notificación a CloudWatch.

    **Respuesta:** b) Lanzará nuevas instancias (scale-out). El uso de CPU (85%) está por encima del objetivo (60%), por lo que el ASG añadirá instancias para distribuir la carga y reducir el promedio de CPU.

3.  **Pregunta:** Una aplicación web requiere que los usuarios permanezcan conectados a la misma instancia EC2 durante su sesión para mantener el estado del carrito de compras, que se almacena localmente en la instancia. ¿Qué característica del Application Load Balancer (ALB) debería habilitarse?
    *   **a)** Cross-Zone Load Balancing.
    *   **b)** Health Checks.
    *   **c)** Sticky Sessions.
    *   **d)** SSL Termination.

    **Respuesta:** c) Sticky Sessions. Esta función asegura que las solicitudes de un mismo cliente se dirijan a la misma instancia de destino, preservando el estado de la sesión local.

[Anterior: AWS VPC](../A-Fundamentos/04-vpc.md) | [Siguiente: AWS Route 53](./06-route53.md)
