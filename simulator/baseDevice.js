const mqtt = require('mqtt');
const fs = require('fs');

class IoTDevice {
    constructor(deviceId, brokerUrl, options = {}) {
        this.deviceId = deviceId;
        this.brokerUrl = brokerUrl;
        this.client = null;
        this.connected = false;

        this.config = {
            temperature: 20 + Math.random() * 10,
            humidity: 40 + Math.random() * 30,
            battery: 100,
            ...options
        };
    }

    connect() {
        const connectOptions = {
            clientId: this.deviceId,
            clean: true,
            connectTimeout: 4000,
            reconnectPeriod: 1000,
            rejectUnauthorized: false,
            ca: fs.readFileSync('../certs/ca.crt'),
        };

        this.client = mqtt.connect(this.brokerUrl, connectOptions);

        this.client.on('connect', () => {
            console.log(`[${this.deviceId}] Conectado al broker`);
            this.connected = true;

            // Suscribirse a comandos para este dispositivo
            this.client.subscribe(`devices/${this.deviceId}/commands`, (err) => {
                if (!err) {
                    console.log(`[${this.deviceId}] Suscrito a comandos`);
                }
            });
        });

        this.client.on('message', (topic, message) => {
            console.log(`[${this.deviceId}] Comando recibido: ${message.toString()}`);
            this.handleCommand(message.toString());
        });

        this.client.on('error', (error) => {
            console.error(`[${this.deviceId}] Error:`, error.message);
        });

        this.client.on('close', () => {
            console.log(`[${this.deviceId}] Desconectado`);
            this.connected = false;
        });
    }

    handleCommand(command) {
        try {
            const cmd = JSON.parse(command);
            if (cmd.action === 'reset') {
                this.config.temperature = 20 + Math.random() * 10;
                console.log(`[${this.deviceId}] Configuración reseteada`);
            }
        } catch (e) {
            console.log(`[${this.deviceId}] Comando no válido`);
        }
    }

    sendTelemetry() {
        if (!this.connected) return;

        this.config.temperature += (Math.random() - 0.5) * 2;
        this.config.humidity += (Math.random() - 0.5) * 5;
        this.config.battery -= 0.01;

        const telemetry = {
            deviceId: this.deviceId,
            timestamp: new Date().toISOString(),
            temperature: parseFloat(this.config.temperature.toFixed(2)),
            humidity: parseFloat(this.config.humidity.toFixed(2)),
            battery: parseFloat(this.config.battery.toFixed(2)),
        };

        const topic = `devices/${this.deviceId}/telemetry`;
        this.client.publish(topic, JSON.stringify(telemetry), { qos: 1 }, (err) => {
            if (err) {
                console.error(`[${this.deviceId}] Error al enviar:`, err);
            } else {
                console.log(`[${this.deviceId}] Telemetría enviada:`, telemetry);
            }
        });
    }

    startSendingData(intervalMs = 5000) {
        this.intervalId = setInterval(() => {
            this.sendTelemetry();
        }, intervalMs);
    }

    stopSendingData() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
        }
    }

    subscribeToCommands() {
        this.client.subscribe(`devices/+/telemetry`, { qos: 1 }, (err) => {
            if (!err) {
                console.log(`[${this.deviceId}] Suscrito a comandos`);
            }
        });
    }

    disconnect() {
        this.stopSendingData();
        if (this.client) {
            this.client.end();
        }
    }
}

module.exports = IoTDevice;