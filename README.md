###

# server-telemetry
Servidor MQTTS para conexión de dispositivos físicos y WSS para el monitoreo de la información en tiempo real.

###

<div align="center">
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg" height="60" alt="javascript logo"  />
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/docker/docker-original.svg" height="60" alt="docker logo"/>
</div>

###

<div align="center">
  <img src="https://img.shields.io/static/v1?message=LinkedIn&logo=linkedin&label=&color=0077B5&logoColor=white&labelColor=&style=for-the-badge" height="25" alt="linkedin logo"  />
  <img src="https://img.shields.io/static/v1?message=Twitter&logo=twitter&label=&color=1DA1F2&logoColor=white&labelColor=&style=for-the-badge" height="25" alt="twitter logo"  />
  <img src="https://img.shields.io/static/v1?message=Discord&logo=discord&label=&color=7289DA&logoColor=white&labelColor=&style=for-the-badge" height="25" alt="discord logo"  />
  <img src="https://img.shields.io/static/v1?message=Twitch&logo=twitch&label=&color=9146FF&logoColor=white&labelColor=&style=for-the-badge" height="25" alt="twitch logo"  />
  <img src="https://img.shields.io/static/v1?message=dev.to&logo=dev.to&label=&color=0A0A0A&logoColor=white&labelColor=&style=for-the-badge" height="25" alt="devto logo"  />
</div>

###

## ✨ Características

- 🔑 Usuario y contraseña para websockets
- 🎫 Autenticación mediante certificados para dispositivos físicos
- 📡 Tres modos de conexión: MQTT, MQTTS (TLS) y WSS
- 🖥️ Simulador de dispositivos IoT (sensores de temperatura, humedad y termostatos)
- 📊 Dashboard web en tiempo real

## 🛠️ Tecnologías

- **Broker:** Eclipse Mosquitto
- **Simulador:** Node.js + mqtt v5.15.0
- **Dashboard:** HTML + MQTT.js (CDN)
- **Infraestructura:** Docker

## 📦 Requisitos Previos

- Node.js >= 22.14.0
- npm
- Docker

## 🚀 Instalación

1. Clona el repositorio:
```bash
git clone https://github.com/kevin210310/server-telemetry.git
cd server-telemetry
```

2. Crear certificados autofirmados:
```bash
mkdir -p certs
cd certs

# Generar CA
openssl genrsa -out ca.key 2048
openssl req -new -x509 -days 365 -key ca.key -out ca.crt

# Generar certificado del servidor
openssl genrsa -out server.key 2048
openssl req -new -key server.key -out server.csr
openssl x509 -req -in server.csr -CA ca.crt -CAkey ca.key -CAcreateserial -out server.crt -days 365
```

3. Crear usuario y contraseña:
```bash
# Crear archivo passwd
New-Item -Path "mosquitto\config\passwd" -ItemType File -Force

# Agregar nuevo usuario
docker exec mosquitto mosquitto_passwd -b /mosquitto/config/passwd admin admin123
```

4. Agregar `simulator/config/config.js`:
```javascript
const CONFIG = {
    BROKER_URL: 'wss://localhost:9002',
    USERNAME: 'admin',
    PASSWORD: 'admin123',
    REJECT_UNAUTHORIZED: false,
    QOS: 1,
    RECONNECT_PERIOD: 1000
};
```

5. Instala las dependencias:
```bash
cd simulator
npm install
```

6. Iniciar el broker:
```bash
docker compose up -d
```

El broker queda disponible en:

| Protocolo | Puerto | Uso |
|-----------|--------|-----|
| MQTT      | `1883` | Conexiones sin TLS (red local) |
| MQTTS     | `8883` | MQTT con TLS |
| WSS       | `9002` | WebSockets seguros (dashboard web) |

7. Ejecutar dispositivos y monitor:
```bash
# Monitor de telemetría
node simulator/monitor.js

# Simulador de dispositivos
node simulator/devices.js
```

El simulador lanza **7 dispositivos** en paralelo:

| Tipo | Cantidad | Intervalo |
|------|----------|-----------|
| `sensor-temp` | 3 | cada 3 s |
| `sensor-hum`  | 2 | cada 5 s |
| `thermostat`  | 2 | cada 7 s |

8. Abrir el visualizador `simulator/index.html` en el navegador.

## 📨 Formato de telemetría

Cada dispositivo publica en `devices/<deviceId>/telemetry`:

```json
{
  "deviceId": "sensor-temp-1",
  "timestamp": "2026-03-26T10:00:00.000Z",
  "temperature": 22.45,
  "humidity": 58.32,
  "battery": 99.87
}
```

Puedes enviar comandos publicando en `devices/<deviceId>/commands`:

```json
{ "action": "reset" }
```

## ⚠️ Resolución de errores

**`Certificate verification failed`**
Causa: Certificado autofirmado no aceptado por el navegador.

```
Solución:
1. Visita https://localhost:9002 en el navegador
2. Acepta la advertencia de seguridad
3. Recarga el dashboard
```

###

## 📁 Estructura del Proyecto

```
server-telemetry/
├── certs/                        # Certificados TLS (CA + servidor)
│   ├── ca.crt                    # Certificado de la Autoridad Certificadora
│   ├── ca.key                    # Clave privada de la CA
│   ├── server.crt                # Certificado del servidor
│   ├── server.csr                # Solicitud de firma del certificado
│   └── server.key                # Clave privada del servidor
├── mosquitto/
│   ├── config/
│   │   ├── mosquitto.conf        # Configuración principal del broker
│   │   └── passwd                # Credenciales de usuarios
│   ├── data/
│   │   └── mosquitto.db          # Base de datos de persistencia
│   └── log/
│       └── mosquitto.log         # Logs del broker
├── simulator/
│   ├── config/
│   │   ├── config.js             # Configuración activa (ignorada por git)
│   │   └── config.js.example     # Plantilla de configuración
│   ├── baseDevice.js             # Clase IoTDevice base (MQTT + telemetría)
│   ├── devices.js                # Lanza múltiples dispositivos simulados
│   ├── monitor.js                # Monitor de telemetría por consola
│   └── index.html                # Dashboard web (WSS + MQTT.js)
├── .gitignore
├── compose.yml                   # Definición del servicio Docker
└── README.md
```
