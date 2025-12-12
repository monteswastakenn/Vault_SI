const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Secret = require('../models/Secret');
const { aesEncrypt, aesDecrypt, verifySignature } = require('../utils/crypto');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

// Middleware to authenticate
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

/**
 * GET /api/secrets
 * Retrieves all secrets for the logged-in user.
 * Decrypts content before sending (Application Level Decryption).
 */
router.get('/', authenticateToken, async (req, res) => {
    try {
        const secrets = await Secret.findAll({ where: { ownerId: req.user.userId } });

        const decryptedSecrets = secrets.map(secret => {
            const decryptedContent = aesDecrypt(secret.encryptedContent, secret.iv);
            return {
                id: secret.id,
                name: secret.name,
                content: decryptedContent,
                createdAt: secret.createdAt
            };
        });

        res.json(decryptedSecrets);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * POST /api/secrets
 * Creates a new secret.
 * Verifies authenticity (Signature) before Encrypting (Confidentiality).
 */
router.post('/', authenticateToken, async (req, res) => {
    try {
        const { name, content, signature } = req.body;
        const userId = req.user.userId;

        // 1. Get User's Public Key
        const user = await User.findByPk(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        // 2. Verify Signature (Authenticity & Non-Repudiation)
        console.log('--- Debug Verification ---');
        console.log('User Public Key (DB):', JSON.stringify(user.publicKey));
        console.log('Signature (Received):', signature);
        console.log('Content:', content);

        const isValid = verifySignature(content, signature, user.publicKey);
        console.log('Is Valid:', isValid);

        if (!isValid) {
            return res.status(403).json({ message: 'Invalid Signature! Integrity check failed.' });
        }

        // 3. Encrypt Content (Confidentiality)
        const { iv, content: encryptedContent } = aesEncrypt(content);

        // 4. Save to DB
        const newSecret = await Secret.create({
            name,
            encryptedContent,
            iv,
            ownerId: userId,
            signature
        });

        res.status(201).json({ message: 'Secret stored securely', id: newSecret.id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
