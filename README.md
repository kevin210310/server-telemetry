###

# server-telemetry
Servidor MQTTS para conexión de dispositivos fisicos y WSS para el monitoreo de la información en tiempo real.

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
- 🎫 Autenticación mediante certificados para dispositivos fisicos

## 🛠️ Tecnologías

- **Servicio:** Mosquitto

## 📦 Requisitos Previos

- Node.js >= 22.14.0
- PostgreSQL >= 14.4
- npm
- Docker

## 🚀 Instalación

1. Clona el repositorio:
```bash
git clone https://github.com/kevin210310/server-telemetry.git
cd server-telemetry
```

2. Crear certificados autofirmados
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

3. Crear usuario y contraseña
```bash
# Crear archivo passwd
New-Item -Path "mosquitto\config\passwd" -ItemType File -Force

# Agregar nuevo usuario
docker exec mosquitto mosquitto_passwd -b /mosquitto/config/passwd admin admin123 
```

4. Agregar config.js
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
npm install
# o
yarn install
```

6. Ejecutar dispositivos y monitor
```bash
# Monitor
node monitor.js

# Simulador dispositivos
node devices.js
```
7. Abrir vizualizador index.html


8. En caso de error
```
"Certificate verification failed"
Causa: Certificado autofirmado no aceptado
Soluciones:
Navegador:
1. Visita https://localhost:9002
2. Acepta la advertencia
3. Recarga el dashboard
```

###

## 📁 Estructura del Proyecto
```
server-telemetry/
├── certs/                   # Certificados autofirmados
├── mosquitto/
│   ├── config/              # Configuraciones
|   |   |── mosquitto.conf   # Archivo configuración del servidor.
|   |   └── passwd           # Archivo con las credenciales para permitir la conexión de los clientes.
│   ├── data/                
│   └── log/
├── simulator/
│   ├── baseDevice.js             # Clase base para la conectividad mqtt
│   ├── devices.js                # Dispositivos a simular
│   ├── monitor.js                # Monitor base para cliente MQTTS
│   └── index.html                # Visualizador de dispositivos basado en WSS sobre MQTTS    
├── .gitignore
├── compose.yml
└── README.md
```

