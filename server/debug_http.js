const http = require('http');

const data = JSON.stringify({
    username: 'debug_http_user_' + Date.now(),
    password: 'password123',
    publicKey: '-----BEGIN PUBLIC KEY-----...fake...-----END PUBLIC KEY-----'
});

const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/auth/register',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
    }
};

const req = http.request(options, res => {
    console.log(`StatusCode: ${res.statusCode}`);

    let responseBody = '';
    res.on('data', d => {
        responseBody += d;
    });

    res.on('end', () => {
        console.log('Response:', responseBody);
    });
});

req.on('error', error => {
    console.error('Request Error:', error);
});

req.write(data);
req.end();
