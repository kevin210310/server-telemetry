const IoTDevice = require('./baseDevice');

const BROKER_URL = 'mqtts://localhost:8883';
const clientId = 'monitor-' + Math.random().toString(16).substr(2, 8);

const client = new IoTDevice(clientId, BROKER_URL);

client.connect();

setTimeout(() => {
    client.subscribeToCommands();
}, 1000);