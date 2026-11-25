const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Comentario = sequelize.define(
        'Comentario',
        {
            id_comentario: {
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
                allowNull: true,
            },
            autor_nombre: {
                type: DataTypes.STRING(100),
                allowNull: false,
                defaultValue: 'Viajero',
            },
            contenido: {
                type: DataTypes.TEXT,
                allowNull: false,
            },
            calificacion: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            likes: {
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue: 0,
            },
        },
        {
            tableName: 'comentarios',
            timestamps: true,
        }
    );

    return Comentario;
};