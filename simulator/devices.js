const IoTDevice = require('./baseDevice');


const BROKER_URL = 'mqtts://localhost:8883';

const deviceTypes = [
    { prefix: 'sensor-temp', count: 3, interval: 3000 },
    { prefix: 'sensor-hum', count: 2, interval: 5000 },
    { prefix: 'thermostat', count: 2, interval: 7000 },
];

const devices = [];

console.log('Iniciando simulación de dispositivos IoT...\n');

deviceTypes.forEach(type => {
    for (let i = 1; i <= type.count; i++) {
        const deviceId = `${type.prefix}-${i}`;
        const device = new IoTDevice(deviceId, BROKER_URL);

        device.connect();

        setTimeout(() => {
            device.startSendingData(type.interval);
        }, 1000);

        devices.push(device);
    }
});

process.on('SIGINT', () => {
    console.log('\n\n Cerrando dispositivos...');
    devices.forEach(device => device.disconnect());

    setTimeout(() => {
        console.log('Todos los dispositivos desconectados');
        process.exit(0);
    }, 1000);
});

console.log(`\n Total de dispositivos: ${devices.length}`);
console.log('Presiona Ctrl+C para detener la simulación\n');