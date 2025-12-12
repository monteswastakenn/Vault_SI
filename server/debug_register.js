const axios = require('axios');

async function testRegister() {
    try {
        console.log('Attempting to register test user...');
        const response = await axios.post('http://localhost:3000/api/auth/register', {
            username: 'testuser_' + Date.now(), // Ensure unique
            password: 'password123',
            publicKey: '-----BEGIN PUBLIC KEY-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAz...\n-----END PUBLIC KEY-----'
        });
        console.log('Success:', response.data);
    } catch (error) {
        console.error('Registration Failed:', error.response ? error.response.data : error.message);
    }
}

testRegister();
