const express = require('express');
const router = express.Router();
const { Reserva } = require('../models');

// POST /api/itinerarios/generar (Simulación de recomendación por IA)
router.post('/generar', async (req, res) => {
  const { presupuesto_max_mxn } = req.body.preferencias || {};
  
  // Simulación de respuesta optimizada
  res.json({
    estatus: 'exitoso',
    itinerarios: [
      {
        id_itinerario: "itin_7788",
        titulo: "EXPLORACIÓN CULTURAL Y GASTRONÓMICA: CDMX - PUEBLA",
        duracion: "3 Días",
        costo_total: presupuesto_max_mxn ? Math.min(presupuesto_max_mxn, 3800) : 3800,
        puntaje_sustentabilidad: 92.5,
        descripcion: "Itinerario optimizado con cocineras tradicionales y límites de carga de la CONANP."
      },
      {
        id_itinerario: "itin_9912",
        titulo: "AVENTURA NATURAL Y ARTESANAL: VALLE DE BRAVO",
        duracion: "2 Días",
        costo_total: 2900.00,
        puntaje_sustentabilidad: 95.0,
        descripcion: "Talleres vivenciales de alfarería y hospedaje sustentable."
      }
    ]
  });
});

// POST /api/itinerarios/reservar
router.post('/reservar', async (req, res) => {
  try {
    const { id_usuario, monto_total } = req.body;
    const nuevaReserva = await Reserva.create({ id_usuario, monto_total });
    res.status(201).json({ mensaje: 'Reserva creada con éxito', reserva: nuevaReserva });
  } catch (error) {
    res.status(500).json({ error: 'Error al procesar reserva' });
  }
});

module.exports = router;