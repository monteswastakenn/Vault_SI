const crypto = require('crypto');
const dotenv = require('dotenv');
dotenv.config();

const ALGORITHM = 'aes-256-cbc';
const MASTER_KEY = Buffer.from(process.env.MASTER_KEY_HEX || '0000000000000000000000000000000000000000000000000000000000000000', 'hex');

/**
 * Encrypts data using the Server Master Key (Symmetric - Data at Rest)
 * Returns { iv, content }
 */
function aesEncrypt(text) {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(ALGORITHM, MASTER_KEY, iv);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return {
        iv: iv.toString('hex'),
        content: encrypted
    };
}

/**
 * Decrypts data using the Server Master Key (Symmetric - Data at Rest)
 */
function aesDecrypt(encryptedHex, ivHex) {
    const iv = Buffer.from(ivHex, 'hex');
    const decipher = crypto.createDecipheriv(ALGORITHM, MASTER_KEY, iv);
    let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
}

/**
 * Generates an RSA Key Pair (2048 bit)
 */
function generateRSAKeyPair() {
    return crypto.generateKeyPairSync('rsa', {
        modulusLength: 2048,
        publicKeyEncoding: {
            type: 'spki',
            format: 'pem'
        },
        privateKeyEncoding: {
            type: 'pkcs8',
            format: 'pem'
        }
    });
}

/**
 * Decrypts data (AES Key) using RSA Private Key (Digital Envelope Unpacking)
 */
function rsaDecrypt(encryptedDataBase64, privateKeyPem) {
    const buffer = Buffer.from(encryptedDataBase64, 'base64');
    const decrypted = crypto.privateDecrypt(
        {
            key: privateKeyPem,
            padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
            oaepHash: 'sha256',
        },
        buffer
    );
    return decrypted.toString('utf8');
}

/**
 * Verifies a signature using RSA Public Key (Authenticity)
 */
function verifySignature(data, signatureBase64, publicKeyPem) {
    const verify = crypto.createVerify('SHA256');
    verify.update(data);
    verify.end();
    return verify.verify(publicKeyPem, signatureBase64, 'base64');
}

module.exports = {
    aesEncrypt,
    aesDecrypt,
    generateRSAKeyPair,
    rsaDecrypt,
    verifySignature
};
