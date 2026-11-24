const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Reporte = sequelize.define(
        'Reporte',
        {
            id_reporte: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            id_servicio: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            id_usuario: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            motivo: {
                type: DataTypes.STRING(120),
                allowNull: false,
            },
            descripcion: {
                type: DataTypes.TEXT,
                allowNull: false,
            },
            estado: {
                type: DataTypes.STRING(30),
                allowNull: false,
                defaultValue: 'Pendiente',
            },
        },
        {
            tableName: 'reportes',
            timestamps: true,
        }
    );

    return Reporte;
};