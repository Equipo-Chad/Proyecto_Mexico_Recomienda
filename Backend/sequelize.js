const { Sequelize } = require('sequelize');
const config = require('./config');

const dbConfig = config.development || config;

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect,
    dialectOptions: dbConfig.dialectOptions || {},
    logging: false
  }
);

module.exports = sequelize;