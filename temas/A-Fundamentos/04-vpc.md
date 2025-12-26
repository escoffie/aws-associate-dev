# 04: AWS VPC (Virtual Private Cloud)

**VPC** te permite aprovisionar una sección lógicamente aislada de la nube de AWS donde puedes lanzar recursos de AWS en una red virtual que tú defines. Tienes control total sobre tu entorno de red virtual.

[Anterior: AWS S3](./03-s3.md) | [Siguiente: ELB y ASG](../B-Redes_y_Entrega_de_Contenido/05-elb-asg.md)

---

## Componentes Clave de una VPC

-   **VPC (Virtual Private Cloud):** Una red privada para tus recursos. Es un recurso regional.
-   **Subredes (Subnets):** Particiones de tu VPC. Permiten agrupar recursos para fines de enrutamiento y seguridad. Son un recurso de Zona de Disponibilidad (AZ).
    -   **Subred Pública:** Tiene una ruta directa al exterior a través de un **Internet Gateway**. Los recursos en ella pueden tener una IP pública y acceder a Internet.
    -   **Subred Privada:** No tiene acceso directo a Internet. Los recursos en ella necesitan un **NAT Gateway** o **NAT Instance** para iniciar comunicación hacia el exterior.
-   **Tablas de Rutas (Route Tables):** Definen las reglas, llamadas rutas, que determinan a dónde se dirige el tráfico de red desde tu subred o gateway.

Por defecto, cada cuenta de AWS viene con una VPC predeterminada en cada región, con una subred pública en cada AZ.

## Acceso a Internet

-   **Internet Gateway (IGW):** Permite la comunicación entre tu VPC e Internet. Es un componente horizontalmente escalado, redundante y altamente disponible. Un IGW realiza dos funciones: proporciona un objetivo en tus tablas de rutas para el tráfico enrutable por Internet y realiza la traducción de direcciones de red (NAT) para las instancias que tienen direcciones IP públicas.
-   **NAT Gateway y NAT Instance:**
    -   Permiten que las instancias en una **subred privada** inicien conexiones salientes a Internet (ej: para descargar actualizaciones de software), pero impiden que Internet inicie conexiones con esas instancias.
    -   **NAT Gateway:** Es un servicio gestionado por AWS, más escalable, disponible y preferido.
    -   **NAT Instance:** Es una instancia EC2 que configuras tú mismo. Es menos robusta y requiere autogestión.

## Seguridad de Red en la VPC

### Network ACL (NACL) vs. Security Groups (SG)

Esta es una comparación fundamental para el examen.

| Característica | Security Group (SG) | Network ACL (NACL) |
| :--- | :--- | :--- |
| **Nivel de Operación** | A nivel de instancia (ENI) | A nivel de subred |
| **Tipo de Reglas** | Solo reglas de `PERMITIR` (Allow) | Reglas de `PERMITIR` y `DENEGAR` (Deny) |
| **Estado (State)** | **Stateful**: El tráfico de retorno se permite automáticamente. | **Stateless**: Debes crear reglas explícitas tanto para el tráfico de entrada como para el de salida. |
| **Evaluación de Reglas**| Todas las reglas se evalúan. | Las reglas se evalúan en orden numérico, de menor a mayor. La primera regla que coincide se aplica. |
| **A quién se aplica** | A una Interfaz de Red Elástica (ENI), que está adjunta a una instancia. | A una o más subredes. |

**Analogía:** Un Security Group es como el guardia de seguridad en la puerta de un apartamento (la instancia). Una NACL es como el control de seguridad en la entrada del barrio (la subred).

## Monitoreo y Conectividad

### VPC Flow Logs
-   Captura información sobre el tráfico IP que entra y sale de las interfaces de red en tu VPC.
-   Es esencial para monitorear y solucionar problemas de conectividad, auditar la seguridad y analizar el tráfico.
-   Los logs pueden ser publicados en **Amazon S3** o **CloudWatch Logs**.

### VPC Peering
-   Permite conectar dos VPC de forma privada utilizando la red de AWS, haciendo que se comporten como si estuvieran en la misma red.
-   **Importante:**
    -   Los rangos de IP (CIDR) de las VPC no deben superponerse.
    -   La conexión de peering **no es transitiva**. Si VPC A está conectada a VPC B, y VPC B a VPC C, esto no significa que VPC A pueda comunicarse con VPC C. Se necesitaría una conexión de peering directa entre A y C.

### VPC Endpoints
-   Permiten conectar tu VPC a servicios de AWS **sin pasar por la red pública de Internet**. Esto mejora la seguridad y puede reducir la latencia.
-   **Endpoint de Gateway (Gateway Endpoint):** Es un gateway que especificas como un objetivo para una ruta en tu tabla de rutas. Soporta **S3** y **DynamoDB**.
-   **Endpoint de Interfaz (Interface Endpoint):** Utiliza una Interfaz de Red Elástica (ENI) con una IP privada en tu VPC. Soporta la mayoría de los demás servicios de AWS y es más flexible.

---

### 🤔 Posibles Preguntas de Examen

1.  **Pregunta:** Un administrador de red ha configurado un Security Group para permitir el tráfico entrante en el puerto 80. Un usuario reporta que puede acceder al servidor web, pero el servidor no puede descargar actualizaciones de un repositorio externo. ¿Cuál es la configuración más probable en la Network ACL (NACL) de la subred?
    *   **a)** La NACL no tiene una regla de `PERMITIR` para el tráfico saliente en el puerto 80.
    *   **b)** La NACL no tiene una regla de `PERMITIR` para el tráfico entrante en puertos efímeros (1024-65535).
    *   **c)** La NACL no tiene una regla de `PERMITIR` para el tráfico saliente en puertos efímeros.
    *   **d)** La NACL está bloqueando el tráfico saliente en el puerto 443.

    **Respuesta:** b) y d) podrían ser correctas, pero la más precisa es b). Las NACL son *stateless*. Cuando el servidor inicia una conexión saliente (ej: al puerto 443 para descargar una actualización), la respuesta del servidor externo regresa a un puerto efímero. La NACL de entrada debe permitir este tráfico de respuesta en el rango de puertos efímeros.

2.  **Pregunta:** Tienes una flota de instancias EC2 en una subred privada que necesitan acceder a la API de Amazon SQS para procesar mensajes. Quieres asegurarte de que este tráfico nunca salga a la red pública de Internet por motivos de seguridad. ¿Qué deberías configurar?
    *   **a)** Un NAT Gateway en una subred pública.
    *   **b)** Un Internet Gateway adjunto a la VPC.
    *   **c)** Un VPC Endpoint de Interfaz para SQS.
    *   **d)** Una conexión de VPC Peering con la región de SQS.

    **Respuesta:** c) Un VPC Endpoint de Interfaz para SQS. Esto crea una conexión privada y segura entre tu VPC y el servicio de SQS, manteniendo todo el tráfico dentro de la red de AWS.

3.  **Pregunta:** Estás configurando las capas de seguridad de tu red. Quieres establecer una primera línea de defensa a nivel de subred para bloquear explícitamente un rango de IPs maliciosas conocidas. ¿Qué componente de AWS deberías usar?
    *   **a)** Security Group.
    *   **b)** IAM Policy.
    *   **c)** Network ACL (NACL).
    *   **d)** VPC Flow Logs.

    **Respuesta:** c) Network ACL (NACL). Las NACL son la herramienta adecuada para este propósito porque operan a nivel de subred y, lo más importante, soportan reglas explícitas de `DENEGAR` (Deny).

[Anterior: AWS S3](./03-s3.md) | [Siguiente: ELB y ASG](../B-Redes_y_Entrega_de_Contenido/05-elb-asg.md)
