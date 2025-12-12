const sequelize = require('./config/database');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

async function testDirectInsert() {
    try {
        await sequelize.authenticate();
        console.log('DB Connection OK');

        // Sync to ensure table exists (logging might show errors)
        await sequelize.sync();

        console.log('Attempting direct create...');
        const user = await User.create({
            username: 'debug_user_' + Date.now(),
            passwordHash: await bcrypt.hash('pass', 10),
            publicKey: 'fake_key'
        });
        console.log('User created:', user.id);
    } catch (error) {
        console.error('Direct DB Error:', error);
    } finally {
        await sequelize.close();
    }
}

testDirectInsert();
