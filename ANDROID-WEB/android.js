// Variables globales
let bluetoothDevice = null;
let bluetoothCharacteristic = null;
let isConnected = false;
let pumpActive = false;
let lastCommand = 'NONE';

// Elementos del DOM
const connectionStatus = document.getElementById('connectionStatus');
const connectionText = document.getElementById('connectionText');
const connectBtn = document.getElementById('connectBtn');
const pumpStatus = document.getElementById('pumpStatus');
const pumpStatusText = document.getElementById('pumpStatusText');
const pumpDetails = document.getElementById('pumpDetails');
const logContent = document.getElementById('logContent');
const deviceInfo = document.getElementById('deviceInfo');

// Botones
const onBtn = document.getElementById('onBtn');
const offBtn = document.getElementById('offBtn');
const statusBtn = document.getElementById('statusBtn');
const helpBtn = document.getElementById('helpBtn');

// Función principal de conexión Bluetooth
async function connectBluetooth() {
    try {
        addLog('🔍 Buscando dispositivo Bluetooth...');
        
        // Solicitar dispositivo Bluetooth
        bluetoothDevice = await navigator.bluetooth.requestDevice({
            filters: [
                { namePrefix: 'HC-' },  // HC-05, HC-06
                { namePrefix: 'ESP' },  // ESP32 Bluetooth
                { namePrefix: 'Arduino' }
            ],
            optionalServices: ['0000ffe0-0000-1000-8000-00805f9b34fb'] // Serial service UUID
        });

        addLog(`📱 Dispositivo encontrado: ${bluetoothDevice.name}`);
        
        // Conectar al GATT server
        const server = await bluetoothDevice.gatt.connect();
        addLog('🔗 Conectando al dispositivo...');
        
        // Obtener servicio
        const service = await server.getPrimaryService('0000ffe0-0000-1000-8000-00805f9b34fb');
        
        // Obtener característica
        bluetoothCharacteristic = await service.getCharacteristic('0000ffe1-0000-1000-8000-00805f9b34fb');
        
        // Configurar notificaciones
        await bluetoothCharacteristic.startNotifications();
        bluetoothCharacteristic.addEventListener('characteristicvaluechanged', handleBluetoothData);
        
        // Actualizar UI
        updateConnectionStatus(true);
        addLog('✅ Conexión establecida exitosamente');
        
        // Solicitar estado inicial
        setTimeout(() => sendCommand('STATUS'), 1000);
        
    } catch (error) {
        console.error('Error de conexión Bluetooth:', error);
        addLog(`❌ Error: ${error.message}`);
        updateConnectionStatus(false);
    }
}

// Función para enviar comandos
async function sendCommand(command) {
    if (!isConnected || !bluetoothCharacteristic) {
        addLog('❌ No conectado al Arduino');
        return;
    }

    try {
        addLog(`📤 Enviando: ${command}`);
        
        // Convertir comando a bytes y enviar
        const encoder = new TextEncoder();
        const data = encoder.encode(command + '\n');
        await bluetoothCharacteristic.writeValue(data);
        
        lastCommand = command;
        
        // Actualizar UI según el comando
        updateButtonStates(command);
        
    } catch (error) {
        console.error('Error enviando comando:', error);
        addLog(`❌ Error enviando comando: ${error.message}`);
    }
}

// Manejar datos recibidos del Arduino
function handleBluetoothData(event) {
    const decoder = new TextDecoder();
    const data = decoder.decode(event.target.value);
    
    addLog(`📥 Arduino: ${data.trim()}`);
    
    // Procesar respuesta del Arduino
    parseArduinoResponse(data.trim());
}

// Procesar respuestas del Arduino
function parseArduinoResponse(response) {
    // Detectar estado de la bomba
    if (response.includes('BOMBA ENCENDIDA') || response.includes('✅')) {
        updatePumpStatus(true);
    } else if (response.includes('BOMBA APAGADA') || response.includes('🛑')) {
        updatePumpStatus(false);
    }
    
    // Detectar información de estado
    if (response.includes('Estado: ON')) {
        updatePumpStatus(true);
    } else if (response.includes('Estado: OFF')) {
        updatePumpStatus(false);
    }
    
    // Detectar emergencia
    if (response.includes('EMERGENCIA') || response.includes('🚨')) {
        updatePumpStatus(false);
        showEmergencyAlert();
    }
}

// Actualizar estado de conexión
function updateConnectionStatus(connected) {
    isConnected = connected;
    
    if (connected) {
        connectionStatus.classList.add('connected');
        connectionText.textContent = 'Conectado';
        connectBtn.textContent = '🔗 Conectado';
        connectBtn.disabled = true;
        
        // Habilitar botones de control
        enableControlButtons(true);
        
        deviceInfo.innerHTML = `
            Dispositivo: ${bluetoothDevice.name}<br>
            Arduino: Bomba v2.3<br>
            Estado: Conectado ✅
        `;
        
    } else {
        connectionStatus.classList.remove('connected');
        connectionText.textContent = 'Desconectado';
        connectBtn.textContent = 'Conectar Arduino';
        connectBtn.disabled = false;
        
        // Deshabilitar botones de control
        enableControlButtons(false);
        updatePumpStatus(false);
        
        deviceInfo.innerHTML = `
            Dispositivo: No conectado<br>
            Arduino: Bomba v2.3<br>
            Estado: Desconectado ❌
        `;
    }
}

// Habilitar/deshabilitar botones de control
function enableControlButtons(enable) {
    onBtn.disabled = !enable;
    offBtn.disabled = !enable;
    statusBtn.disabled = !enable;
    helpBtn.disabled = !enable;
}

// Actualizar estado de la bomba
function updatePumpStatus(active) {
    pumpActive = active;
    
    if (active) {
        pumpStatus.classList.remove('inactive');
        pumpStatus.classList.add('active');
        pumpStatusText.innerHTML = '<span class="indicator green"></span>Bomba Encendida';
        pumpDetails.innerHTML = `
            Estado: ON ✅<br>
            Último comando: ${lastCommand}<br>
            Funcionando desde: ${new Date().toLocaleTimeString()}
        `;
        
        // Actualizar botones
        onBtn.disabled = true;
        onBtn.textContent = '✅ Bomba Encendida';
        offBtn.disabled = false;
        offBtn.textContent = '🛑 Apagar Bomba';
        
    } else {
        pumpStatus.classList.remove('active');
        pumpStatus.classList.add('inactive');
        pumpStatusText.innerHTML = '<span class="indicator red"></span>Bomba Apagada';
        pumpDetails.innerHTML = `
            Estado: OFF ❌<br>
            Último comando: ${lastCommand}<br>
            Apagada: ${new Date().toLocaleTimeString()}
        `;
        
        // Actualizar botones
        onBtn.disabled = false;
        onBtn.textContent = '✅ Encender Bomba';
        offBtn.disabled = true;
        offBtn.textContent = '🛑 Bomba Apagada';
    }
}

// Actualizar estados de botones según comando
function updateButtonStates(command) {
    switch(command) {
        case 'ON':
            onBtn.classList.add('pulse');
            setTimeout(() => onBtn.classList.remove('pulse'), 2000);
            break;
        case 'OFF':
            offBtn.classList.add('pulse');
            setTimeout(() => offBtn.classList.remove('pulse'), 2000);
            break;
        case 'STATUS':
            statusBtn.classList.add('pulse');
            setTimeout(() => statusBtn.classList.remove('pulse'), 1000);
            break;
    }
}

// Agregar entrada al log
function addLog(message) {
    const timestamp = new Date().toLocaleTimeString();
    logContent.innerHTML += `[${timestamp}] ${message}<br>`;
    logContent.scrollTop = logContent.scrollHeight;
    
    // Mantener solo las últimas 20 líneas
    const lines = logContent.innerHTML.split('<br>');
    if (lines.length > 20) {
        logContent.innerHTML = lines.slice(-20).join('<br>');
    }
}

// Mostrar alerta de emergencia
function showEmergencyAlert() {
    // Efecto visual de emergencia
    document.body.style.backgroundColor = '#ffcdd2';
    setTimeout(() => {
        document.body.style.backgroundColor = '';
    }, 3000);
    
    // Vibración (si está disponible)
    if ('vibrate' in navigator) {
        navigator.vibrate([200, 100, 200, 100, 200]);
    }
    
    addLog('🚨 ¡ALERTA DE EMERGENCIA! Bomba apagada por seguridad');
}

// Manejar desconexión del dispositivo
function handleDisconnection() {
    addLog('⚠️ Dispositivo desconectado');
    updateConnectionStatus(false);
    bluetoothDevice = null;
    bluetoothCharacteristic = null;
}

// Inicialización de la aplicación
document.addEventListener('DOMContentLoaded', function() {
    addLog('📱 Aplicación iniciada');
    addLog('💡 Presiona "Conectar Arduino" para comenzar');
    
    // Verificar soporte para Web Bluetooth
    if (!navigator.bluetooth) {
        addLog('❌ Web Bluetooth no soportado en este dispositivo');
        connectBtn.textContent = 'Bluetooth No Disponible';
        connectBtn.disabled = true;
    }
});

// Manejar eventos del ciclo de vida de la página
window.addEventListener('beforeunload', function() {
    if (bluetoothDevice && bluetoothDevice.gatt.connected) {
        bluetoothDevice.gatt.disconnect();
    }
});

// Funciones de utilidad adicionales
function clearLog() {
    logContent.innerHTML = 'Log limpiado...<br>';
}

// Auto-actualizar estado cada 30 segundos
setInterval(() => {
    if (isConnected) {
        sendCommand('STATUS');
    }
}, 30000);