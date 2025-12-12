const sequelize = require('./config/database');
const User = require('./models/User');

async function resetUser(username) {
    try {
        await sequelize.authenticate();
        console.log(`Searching for user: ${username}...`);

        const user = await User.findOne({ where: { username } });

        if (!user) {
            console.log(`User '${username}' not found.`);
            return;
        }

        await user.destroy();
        console.log(`✅ User '${username}' deleted successfully.`);
        console.log('You can now re-register this user to generate fresh keys.');

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await sequelize.close();
    }
}

// Get username from arg or default to 'root'
const targetUser = process.argv[2] || 'root';
resetUser(targetUser);
