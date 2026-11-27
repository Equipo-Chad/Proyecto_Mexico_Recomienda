const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Usuario = sequelize.define('Usuario', {
    id_usuario: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    nombre: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    correo: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    rol: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    edad: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    sexo: {
      type: DataTypes.ENUM('Masculino', 'Femenino', 'Otro', 'Prefiero no decir'),
      allowNull: true
    },
    favoritos: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: []
    },
    reputacion: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    intereses: {
      type: DataTypes.JSON,
      allowNull: true
    }
  }, {
    tableName: 'usuario',
    timestamps: true
  });

  return Usuario;
};