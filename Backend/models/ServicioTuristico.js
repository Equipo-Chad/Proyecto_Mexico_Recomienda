const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ServicioTuristico = sequelize.define(
    'ServicioTuristico',
    {
      id_servicio: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      id_locatario: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      nombre: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      descripcion: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      categoria: {
        type: DataTypes.STRING(80),
        allowNull: false,
      },
      precio: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      limite_carga: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 15,
      },
      etiquetas: {
        type: DataTypes.TEXT, // Guardamos JSON stringificado para compatibilidad amplia en MySQL
        allowNull: true,
        defaultValue: '[]',
        get() {
          const raw = this.getDataValue('etiquetas');
          if (!raw) return [];
          if (Array.isArray(raw)) return raw;
          try {
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
          } catch {
            return String(raw)
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean);
          }
        },
        set(val) {
          if (Array.isArray(val)) {
            this.setDataValue('etiquetas', JSON.stringify(val));
          } else if (typeof val === 'string') {
            this.setDataValue('etiquetas', val);
          } else {
            this.setDataValue('etiquetas', '[]');
          }
        },
      },
      estado: {
        type: DataTypes.STRING(30),
        allowNull: false,
        defaultValue: 'Activo', // 'Activo' | 'En mantenimiento' | 'Desactivado'
      },
    },
    {
      tableName: 'servicios_turisticos',
      timestamps: true,
    }
  );

  return ServicioTuristico;
};