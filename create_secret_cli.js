const axios = require('axios');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const forge = require('node-forge');
const readline = require('readline');

// Configuration
const API_URL = 'http://localhost:3000/api';

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

// --- Crypto Utilities (Directly implemented for CLI) ---
function signData(data, privateKeyPem) {
    const validPrivateKey = privateKeyPem.replace(/\\n/g, '\n');
    const privateKey = forge.pki.privateKeyFromPem(validPrivateKey);
    const md = forge.md.sha256.create();
    md.update(data, 'utf8');
    const signature = privateKey.sign(md);
    return forge.util.encode64(signature);
}

async function main() {
    console.log('\n🔐 --- CLI: Crear Secreto Seguro --- 🔐\n');

    try {
        // 1. Credentials
        console.log('--- Paso 1: Autenticación ---');
        const username = await question('Usuario: ');
        const password = await question('Contraseña: ');

        // Login
        const loginRes = await axios.post(`${API_URL}/auth/login`, { username, password });
        const token = loginRes.data.token;
        console.log('✅ Login exitoso.\n');

        // 2. Private Key
        console.log('--- Paso 2: Firma Digital ---');
        console.log('Para crear un secreto, necesitas tu Llave Privada (.pem).');
        const keyPath = await question('Ruta al archivo .pem (ej. ./usuario_private_key.pem): ');

        // Resolve path (handle ~ for home dir if needed, but keeping simple for now)
        let resolvedPath = path.resolve(keyPath.trim());
        if (!fs.existsSync(resolvedPath)) {
            throw new Error(`No se encontró el archivo: ${resolvedPath}`);
        }

        const privateKeyPem = fs.readFileSync(resolvedPath, 'utf8');
        console.log('✅ Llave privada cargada.\n');

        // 3. Secret Data
        console.log('--- Paso 3: Datos del Secreto ---');
        const name = await question('Título del secreto: ');
        const content = await question('Contenido secreto: ');

        // 4. Sign
        console.log('\nFirmando digitalmente...');
        const signature = signData(content, privateKeyPem);
        console.log('Firma generada (SHA256):', signature.substring(0, 20) + '...');

        // 5. Send
        console.log('Enviando al servidor...');
        const res = await axios.post(`${API_URL}/secrets`, {
            name,
            content,
            signature
        }, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        console.log('\n🎉 ¡ÉXITO! Secreto guardado correctamente.');
        console.log(`ID del Secreto: ${res.data.id}`);

    } catch (error) {
        if (error.response) {
            console.error('\n❌ Error del Servidor:', error.response.status, error.response.data);
        } else {
            console.error('\n❌ Error:', error.message);
        }
    } finally {
        rl.close();
    }
}

main();
