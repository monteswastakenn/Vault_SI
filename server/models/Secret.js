const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Secret = sequelize.define('Secret', {
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    encryptedContent: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    iv: {
        type: DataTypes.STRING,
        allowNull: false
    },
    ownerId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    signature: {
        type: DataTypes.TEXT, // Digital signature of the content
        allowNull: true
    }
});

module.exports = Secret;
