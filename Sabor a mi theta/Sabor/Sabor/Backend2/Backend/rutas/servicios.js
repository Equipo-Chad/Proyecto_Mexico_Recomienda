const express = require('express');
const router = express.Router();
const { ServicioTuristico } = require('../models');

// NUEVO: GET /api/servicios (Obtiene todos los servicios para el carrusel de Inicio.jsx)
router.get('/', async (req, res) => {
  try {
    const servicios = await ServicioTuristico.findAll();
    res.json(servicios);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener la lista de servicios' });
  }
});

// GET /api/servicios/locatario/:id
router.get('/locatario/:id', async (req, res) => {
  try {
    const servicios = await ServicioTuristico.findAll({ where: { id_locatario: req.params.id } });
    res.json(servicios);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener servicios' });
  }
});

// GET /api/servicios/:id (OBTENER EL DETALLE DE UN SERVICIO ESPECÍFICO)
router.get('/:id', async (req, res) => {
  try {
    const servicio = await ServicioTuristico.findByPk(req.params.id);
    if (!servicio) return res.status(404).json({ error: 'Servicio no encontrado' });
    res.json(servicio);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener el detalle del servicio' });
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