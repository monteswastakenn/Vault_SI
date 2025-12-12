const Sequelize = require('sequelize');
const dotenv = require('dotenv');
dotenv.config();

const path = require('path');
const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: process.env.DB_STORAGE || path.join(__dirname, '..', 'database.sqlite'),
    logging: false
});

module.exports = sequelize;
