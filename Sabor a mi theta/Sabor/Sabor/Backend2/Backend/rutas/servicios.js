const express = require('express');
const router = express.Router();
const { ServicioTuristico } = require('../models');

// GET /api/servicios/locatario/:id_locatario
router.get('/locatario/:id', async (req, res) => {
  try {
    const servicios = await ServicioTuristico.findAll({ where: { id_locatario: req.params.id } });
    res.json(servicios);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener servicios' });
  }
});

// POST /api/servicios
router.post('/', async (req, res) => {
  try {
    const { id_locatario, nombre, descripcion, categoria, precio, limite_carga } = req.body;
    const nuevoServicio = await ServicioTuristico.create({
      id_locatario,
      nombre,
      descripcion,
      categoria,
      precio,
      limite_carga
    });
    res.status(201).json(nuevoServicio);
  } catch (error) {
    res.status(500).json({ error: 'Error al guardar el servicio' });
  }
});

module.exports = router;