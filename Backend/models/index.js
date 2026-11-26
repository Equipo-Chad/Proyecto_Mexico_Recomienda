const { Sequelize, DataTypes } = require('sequelize');
const config = require('../config.js');

const dbConfig = config.development || config;

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect || 'mysql',
    dialectOptions: dbConfig.dialectOptions || {},
    logging: false
  }
);

// Cargar modelos de Turismo Sustentable
const Usuario = require('./Usuario.js')(sequelize, DataTypes);
const ServicioTuristico = require('./ServicioTuristico')(sequelize, DataTypes);
const Reserva = require('./Reserva')(sequelize, DataTypes);
const Reporte = require('./Reporte')(sequelize, DataTypes);
const Comentario = require('./Comentario')(sequelize, DataTypes);
const Mensaje = require('./Mensaje')(sequelize, DataTypes);

// Relaciones
Usuario.hasMany(ServicioTuristico, { foreignKey: 'id_locatario' });
ServicioTuristico.belongsTo(Usuario, { foreignKey: 'id_locatario' });

Usuario.hasMany(Reserva, { foreignKey: 'id_usuario' });
Reserva.belongsTo(Usuario, { foreignKey: 'id_usuario' });

ServicioTuristico.hasMany(Reserva, { foreignKey: 'id_servicio' });
Reserva.belongsTo(ServicioTuristico, { foreignKey: 'id_servicio' });

module.exports = {
  sequelize,
  Sequelize,
  Usuario,
  ServicioTuristico,
  Reserva,
  Reporte,
  Comentario,
  Mensaje
};