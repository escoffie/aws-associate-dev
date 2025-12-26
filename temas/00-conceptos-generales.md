# 00: Conceptos Generales de AWS

Esta sección cubre los fundamentos esenciales que todo desarrollador de AWS debe conocer antes de profundizar en servicios específicos.

[Anterior: Volver al Índice](../../README.md) | [Siguiente: AWS IAM](../A-Fundamentos/01-iam.md)

---

## ¿Cómo elegir tu región de AWS?

La elección de una región no es trivial y debe basarse en varios factores clave. Una decisión incorrecta puede impactar la latencia, los costos y el cumplimiento normativo.

1.  **Cumplimiento (Compliance):** Requisitos de gobernanza de datos y legales. Ciertas leyes (como el GDPR en Europa) exigen que los datos de los residentes se mantengan dentro de una ubicación geográfica específica. Si tu aplicación maneja datos sensibles, debes desplegarla en una región que cumpla con la soberanía de datos requerida.

2.  **Proximidad:** Para reducir la latencia para tus usuarios finales. Desplegar tus recursos cerca de tu base de usuarios principal mejora significativamente la experiencia del usuario. Por ejemplo, si tus clientes están principalmente en Sudamérica, la región de São Paulo (`sa-east-1`) sería una opción lógica.

3.  **Servicios Disponibles:** No todos los servicios de AWS están disponibles en todas las regiones. Los servicios más nuevos a menudo se lanzan primero en regiones más grandes como `us-east-1` (Norte de Virginia) antes de estar disponibles globalmente. Siempre verifica que los servicios que necesitas estén disponibles en la región que planeas usar.

4.  **Precios:** Los precios pueden variar entre regiones. Factores como el costo de la electricidad, los impuestos y la infraestructura local pueden hacer que un mismo servicio sea más caro o más barato en una región u otra.

## Puertos Clásicos que Debes Conocer

Entender los puertos de red estándar es crucial para configurar correctamente los **Security Groups** y **Network ACLs**.

-   `22` = **SSH** (Secure Shell) - Usado para iniciar sesión en una instancia Linux de forma segura.
-   `21` = **FTP** (File Transfer Protocol) - Protocolo para transferir archivos (obsoleto y no seguro).
-   `22` = **SFTP** (Secure File Transfer Protocol) - Una alternativa segura a FTP que se ejecuta sobre SSH para cargar archivos.
-   `80` = **HTTP** - Usado para acceder a sitios web no seguros.
-   `443` = **HTTPS** - Usado para acceder a sitios web seguros (HTTP sobre SSL/TLS).
-   `3389` = **RDP** (Remote Desktop Protocol) - Usado para iniciar sesión en una instancia de Windows.

> **Nota de Seguridad:** Cuando descargas una clave `.pem` para conectarte a una instancia EC2, esta suele tener permisos `0644`, que son demasiado abiertos. Para usarla con SSH, debes restringir los permisos a solo lectura para el propietario, usando el comando `chmod 400 mi-clave.pem`.

## Zonas de Disponibilidad (Availability Zones - AZ)

-   Una región de AWS es un área geográfica física.
-   Cada región consta de múltiples ubicaciones aisladas conocidas como Zonas de Disponibilidad o AZ.
-   Una AZ es uno o más centros de datos discretos, cada uno con energía, refrigeración y redes redundantes. Están lo suficientemente cerca para tener baja latencia entre ellas, pero lo suficientemente lejos para que un desastre en una no afecte a las otras.
-   Las regiones de AWS tienen un mínimo de 3 AZ y un máximo de 6 por región.
-   Desplegar tu aplicación en múltiples AZ es la estrategia fundamental para lograr alta disponibilidad (High Availability - HA).

---

### 🤔 Posibles Preguntas de Examen

1.  **Pregunta:** Una empresa de salud en Estados Unidos necesita procesar datos de pacientes que están protegidos por la ley HIPAA. ¿Cuál de los siguientes factores es el más crítico al seleccionar una región de AWS?
    *   **a)** Proximidad al equipo de desarrollo.
    *   **b)** Menor costo de las instancias EC2.
    *   **c)** Cumplimiento normativo y gobernanza de datos.
    *   **d)** Disponibilidad del servicio más reciente de Machine Learning.

    **Respuesta:** c) Cumplimiento normativo y gobernanza de datos. Las regulaciones como HIPAA dictan cómo y dónde se pueden almacenar y procesar los datos de salud.

2.  **Pregunta:** Un desarrollador intenta conectarse a su instancia EC2 Linux recién creada usando SSH, pero la conexión agota el tiempo de espera (timeout). ¿Cuál es la causa más probable del problema?
    *   **a)** La instancia no tiene una dirección IP pública.
    *   **b)** El Security Group de la instancia no permite el tráfico entrante en el puerto 22 desde la IP del desarrollador.
    *   **c)** El usuario olvidó instalar un servidor SSH en la instancia.
    *   **d)** La instancia está en una Zona de Disponibilidad diferente a la del desarrollador.

    **Respuesta:** b) El Security Group de la instancia no permite el tráfico entrante en el puerto 22. Este es el problema más común al no poder conectarse vía SSH.

[Anterior: Volver al Índice](../../README.md) | [Siguiente: AWS IAM](../A-Fundamentos/01-iam.md)
