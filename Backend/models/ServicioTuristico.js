module.exports = (sequelize, DataTypes) => {
  const ServicioTuristico = sequelize.define('ServicioTuristico', {
    id_servicio: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    id_locatario: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    nombre: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    descripcion: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    categoria: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    precio: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    limite_carga: {
      type: DataTypes.INTEGER,
      defaultValue: 15
    }
  }, {
    tableName: 'servicio_turistico', // 👈 Asegura el nombre correcto de la tabla
    timestamps: false
  });

  return ServicioTuristico;
};