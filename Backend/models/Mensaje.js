const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Mensaje = sequelize.define(
        'Mensaje',
        {
            id_mensaje: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            id_turista: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            id_locatario: {
                type: DataTypes.STRING(100),
                allowNull: false,
            },
            id_servicio: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            servicio_nombre: {
                type: DataTypes.STRING(150),
                allowNull: true,
            },
            remitente_rol: {
                type: DataTypes.STRING(20),
                allowNull: false,
            },
            remitente_nombre: {
                type: DataTypes.STRING(100),
                allowNull: false,
            },
            contenido: {
                type: DataTypes.TEXT,
                allowNull: false,
            },
        },
        {
            tableName: 'mensajes',
            timestamps: true,
        }
    );

    return Mensaje;
};