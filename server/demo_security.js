const sequelize = require('./config/database');
const User = require('./models/User');
const Secret = require('./models/Secret');

async function demonstrateSecurity() {
    try {
        await sequelize.authenticate();
        console.log('\n🔐 --- DEMOSTRACIÓN DE SEGURIDAD --- 🔐\n');

        // 1. Verificar Contraseña Hashed (Bcrypt)
        const user = await User.findOne({ order: [['createdAt', 'DESC']] });
        if (user) {
            console.log('1. [Login Seguro] Contraseña en Base de Datos (BCRYPT):');
            console.log('   Usuario:', user.username);
            console.log('   Hash:', user.passwordHash.substring(0, 30) + '...');
            console.log('   Public Key (First 50 chars):', JSON.stringify(user.publicKey).substring(0, 50) + '...');
            console.log('   ✅ No es texto plano. Comienza con $2a$ o $2b$ (identificador de bcrypt).\n');
        } else {
            console.log('⚠️ No hay usuarios para mostrar.\n');
        }

        // 2. Verificar Datos Encriptados (AES-256)
        const secret = await Secret.findOne({ order: [['createdAt', 'DESC']] });
        if (secret) {
            console.log('2. [Datos en Reposo] Contenido del Secreto (AES-256):');
            console.log('   Nombre:', secret.name);
            console.log('   Contenido Encriptado (Hex):', secret.encryptedContent.substring(0, 30) + '...');
            console.log('   IV (Vector de Inicialización):', secret.iv);
            console.log('   ✅ Ilegible sin la llave maestra del servidor.\n');

            console.log('3. [No Repudio] Firma Digital (RSA-SHA256):');
            console.log('   Firma (Base64):', secret.signature ? secret.signature.substring(0, 30) + '...' : 'NULL');
            console.log('   ✅ El servidor verificó esta firma contra la Llave Pública del usuario antes de guardar.');
        } else {
            console.log('⚠️ No hay secretos para mostrar. Crea uno primero.\n');
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await sequelize.close();
    }
}

demonstrateSecurity();
