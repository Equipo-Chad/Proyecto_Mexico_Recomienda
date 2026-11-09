const { Sequelize, DataTypes } = require('sequelize');
const config = require('../config.js');

// Leemos la configuración de 'development'
const dbConfig = config.development || config;

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host || 'localhost',
    dialect: dbConfig.dialect || 'mysql',
    logging: false
  }
);

// Cargar modelos de Turismo Sustentable
const Usuario = require('./Usuario.js')(sequelize, DataTypes);
const ServicioTuristico = require('./ServicioTuristico')(sequelize, DataTypes);
const Reserva = require('./Reserva')(sequelize, DataTypes);

// Relaciones
Usuario.hasMany(ServicioTuristico, { foreignKey: 'id_locatario' });
ServicioTuristico.belongsTo(Usuario, { foreignKey: 'id_locatario' });

Usuario.hasMany(Reserva, { foreignKey: 'id_usuario' });
Reserva.belongsTo(Usuario, { foreignKey: 'id_usuario' });

module.exports = {
  sequelize,
  Sequelize,
  Usuario,
  ServicioTuristico,
  Reserva
};