const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const sequelize = require('./config/database');
const { generateRSAKeyPair } = require('./utils/crypto');

// Models
const User = require('./models/User');
const Secret = require('./models/Secret');

const app = express();
app.use(cors());
app.use(express.json());

// Ensure Server Keys Exist
const PRIVATE_KEY_PATH = path.join(__dirname, 'server_private.pem');
const PUBLIC_KEY_PATH = path.join(__dirname, 'server_public.pem');

if (!fs.existsSync(PRIVATE_KEY_PATH) || !fs.existsSync(PUBLIC_KEY_PATH)) {
    console.log('Generating Server RSA Keys...');
    const { publicKey, privateKey } = generateRSAKeyPair();
    fs.writeFileSync(PUBLIC_KEY_PATH, publicKey);
    fs.writeFileSync(PRIVATE_KEY_PATH, privateKey);
}

// Routes
const authRoutes = require('./routes/auth');
const secretsRoutes = require('./routes/secrets');

app.use('/api/auth', authRoutes);
app.use('/api/secrets', secretsRoutes);

app.get('/api/public-key', (req, res) => {
    const publicKey = fs.readFileSync(PUBLIC_KEY_PATH, 'utf8');
    res.json({ publicKey });
});

const PORT = process.env.PORT || 3000;

sequelize.sync({ force: false }).then(() => {
    console.log('Database synced');
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}).catch(err => {
    console.error('Unable to sync database:', err);
});
