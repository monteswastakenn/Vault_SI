import forge from 'node-forge';

/**
 * Generates an RSA Key Pair (2048 bit)
 * Returns { publicKeyPem, privateKeyPem }
 */
export const generateKeyPair = () => {
    const keypair = forge.pki.rsa.generateKeyPair({ bits: 2048, e: 0x10001 });
    const publicKeyPem = forge.pki.publicKeyToPem(keypair.publicKey);
    const privateKeyPem = forge.pki.privateKeyToPem(keypair.privateKey);

    return {
        publicKeyPem,
        privateKeyPem
    };
};

/**
 * Signs data using RSA Private Key (SHA-256)
 * Returns signature in Base64
 */
export const signData = (data, privateKeyPem) => {
    const validPrivateKey = privateKeyPem.replace(/\\n/g, '\n');
    const privateKey = forge.pki.privateKeyFromPem(validPrivateKey);
    const md = forge.md.sha256.create();
    md.update(data, 'utf8');
    const signature = privateKey.sign(md);
    return forge.util.encode64(signature);
};
