const express = require('express');
const router = express.Router();
const { ServicioTuristico } = require('../models');

const ESTADOS_VALIDOS = ['Activo', 'En mantenimiento', 'Desactivado'];

const normalizarEtiquetas = (etiquetas) => {
  if (!Array.isArray(etiquetas)) return [];
  return [...new Set(etiquetas.map((e) => String(e).trim()).filter(Boolean))];
};

// GET /api/servicios
router.get('/', async (req, res) => {
  try {
    const { id_locatario } = req.query;
    const where = id_locatario ? { id_locatario: Number(id_locatario) } : {};

    const servicios = await ServicioTuristico.findAll({
      where,
      order: [['id_servicio', 'ASC']],
    });
    res.json(servicios);
  } catch (error) {
    console.error('Error al obtener servicios:', error);
    res.status(500).json({ error: 'Error al obtener servicios' });
  }
});

// GET /api/servicios/locatario/:id_locatario
router.get('/locatario/:id_locatario', async (req, res) => {
  try {
    const idLocatario = Number(req.params.id_locatario);
    if (!idLocatario) {
      return res.status(400).json({ error: 'id_locatario inválido' });
    }

    const servicios = await ServicioTuristico.findAll({
      where: { id_locatario: idLocatario },
      order: [['id_servicio', 'ASC']],
    });
    res.json(servicios);
  } catch (error) {
    console.error('Error al obtener servicios del locatario:', error);
    res.status(500).json({ error: 'Error al obtener servicios del locatario' });
  }
});

// GET /api/servicios/:id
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
    const {
      id_locatario,
      nombre,
      descripcion,
      categoria,
      precio,
      limite_carga,
      etiquetas,
      estado,
    } = req.body;

    if (!id_locatario || !nombre || !descripcion || !categoria || precio === undefined) {
      return res.status(400).json({ error: 'Faltan campos obligatorios para crear el servicio.' });
    }

    const estadoLimpio = ESTADOS_VALIDOS.includes(estado) ? estado : 'Activo';

    const nuevo = await ServicioTuristico.create({
      id_locatario: Number(id_locatario),
      nombre: String(nombre).trim(),
      descripcion: String(descripcion).trim(),
      categoria: String(categoria).trim(),
      precio: Number(precio),
      limite_carga: limite_carga ? Number(limite_carga) : 15,
      etiquetas: normalizarEtiquetas(etiquetas),
      estado: estadoLimpio,
    });

    return res.status(201).json({
      mensaje: 'Servicio creado correctamente',
      servicio: nuevo,
    });
  } catch (error) {
    console.error('Error al crear servicio:', error);
    return res.status(500).json({ error: 'Error al guardar el servicio en la base de datos.' });
  }
});

// PUT /api/servicios/:id (Modificar descripción, etiquetas, estado y demás campos)
router.put('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'ID de servicio inválido' });
    }

    const servicio = await ServicioTuristico.findByPk(id);
    if (!servicio) {
      return res.status(404).json({ error: 'Servicio no encontrado' });
    }

    const {
      nombre,
      descripcion,
      categoria,
      precio,
      limite_carga,
      etiquetas,
      estado,
    } = req.body;

    const updates = {};
    if (nombre !== undefined) updates.nombre = String(nombre).trim();
    if (descripcion !== undefined) updates.descripcion = String(descripcion).trim();
    if (categoria !== undefined) updates.categoria = String(categoria).trim();
    if (precio !== undefined) updates.precio = Number(precio);
    if (limite_carga !== undefined) updates.limite_carga = Number(limite_carga);
    if (etiquetas !== undefined) updates.etiquetas = normalizarEtiquetas(etiquetas);
    if (estado !== undefined) {
      if (!ESTADOS_VALIDOS.includes(estado)) {
        return res.status(400).json({ error: 'Estado de servicio no válido' });
      }
      updates.estado = estado;
    }

    await servicio.update(updates);
    const actualizado = await ServicioTuristico.findByPk(id);

    return res.json({
      mensaje: 'Servicio actualizado correctamente',
      servicio: actualizado,
    });
  } catch (error) {
    console.error('Error al actualizar servicio:', error);
    return res.status(500).json({ error: 'Error al actualizar el servicio.' });
  }
});

module.exports = router;