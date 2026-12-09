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
        type: DataTypes.TEXT,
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
        defaultValue: 'Activo',
      },
      calificacion_promedio: {
        type: DataTypes.DECIMAL(3, 2),
        allowNull: false,
        defaultValue: 5.0,
      },
      imagen: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      ubicacion: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      latitud: {
        type: DataTypes.DECIMAL(10, 7),
        allowNull: true,
      },
      longitud: {
        type: DataTypes.DECIMAL(10, 7),
        allowNull: true,
      },
      total_resenas: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      horario_dias: {
        type: DataTypes.STRING(150),
        allowNull: true,
        defaultValue: 'Lun–Dom · 08:00–19:00',
      },
      permite_ninos: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      tableName: 'servicio_turistico',
      timestamps: false,
    }
  );

  return ServicioTuristico;
};