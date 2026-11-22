const express = require('express');
const router = express.Router();
const { ServicioTuristico } = require('../models');

// NUEVO: GET /api/servicios (Obtiene todos los servicios para el carrusel de Inicio.jsx)
router.get('/', async (req, res) => {
  try {
    const { id_locatario } = req.query;
    const where = {};

    if (id_locatario) {
      where.id_locatario = Number(id_locatario);
    }

    const servicios = await ServicioTuristico.findAll({
      where,
      order: [['id_servicio', 'DESC']]
    });

    return res.json(servicios);
  } catch (error) {
    console.error('Error al obtener servicios:', error);
    return res.status(500).json({ error: 'Error al consultar los servicios en la base de datos.' });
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
    console.log("se entro correctamente");
    if (!id_locatario || !nombre || !descripcion || !categoria || precio === undefined) {
      return res.status(400).json({ error: 'Faltan campos obligatorios para crear el servicio.' });
    }

    const nuevo = await ServicioTuristico.create({
      id_locatario: Number(id_locatario),
      nombre,
      descripcion,
      categoria,
      precio: Number(precio),
      limite_carga: limite_carga ? Number(limite_carga) : 15
    });

    return res.status(201).json({
      mensaje: 'Servicio creado correctamente',
      servicio: nuevo
    });
  } catch (error) {
    console.error('Error al crear servicio:', error);
    return res.status(500).json({ error: 'Error al guardar el servicio en la base de datos.' });
  }
});

module.exports = router;