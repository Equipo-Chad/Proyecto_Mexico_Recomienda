const express = require('express');
const router = express.Router();
const { ServicioTuristico, Reporte, Comentario, Usuario } = require('../models');
const multer = require('multer');
const { subirImagenAzure } = require('../utils/azureStorage');

const ESTADOS_VALIDOS = ['Activo', 'En mantenimiento', 'Desactivado'];

const normalizarEtiquetas = (etiquetas) => {
  if (!Array.isArray(etiquetas)) return [];
  return [...new Set(etiquetas.map((e) => String(e).trim()).filter(Boolean))];
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // Máximo 5 MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Solo se permiten archivos de imagen (JPG, PNG, WEBP).'));
    }
  },
});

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
    const servicio = await ServicioTuristico.findByPk(req.params.id, {
      include: [{ model: Usuario, attributes: ['id_usuario', 'nombre'] }]
    });
    if (!servicio) return res.status(404).json({ error: 'Servicio no encontrado' });
    res.json(servicio);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener el detalle del servicio' });
  }
});

// POST /api/servicios
router.post('/', upload.single('imagen'), async (req, res) => {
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

    if (
      !id_locatario ||
      !nombre ||
      !descripcion ||
      !categoria ||
      precio === undefined ||
      precio === ''
    ) {
      return res.status(400).json({
        error: 'Faltan campos obligatorios para crear el servicio.',
      });
    }

    const estadoLimpio = ESTADOS_VALIDOS.includes(estado) ? estado : 'Activo';

    // Si FormData mandó "etiquetas" como JSON string, lo parseamos antes de normalizar
    let etiquetasParseadas = etiquetas;
    if (typeof etiquetas === 'string') {
      try {
        etiquetasParseadas = JSON.parse(etiquetas);
      } catch {
        etiquetasParseadas = etiquetas;
      }
    }

    // Subir imagen a Azure Blob Storage si se adjuntó archivo
    let urlImagen = null;
    if (req.file) {
      urlImagen = await subirImagenAzure(req.file);
    }

    const nuevo = await ServicioTuristico.create({
      id_locatario: Number(id_locatario),
      nombre: String(nombre).trim(),
      descripcion: String(descripcion).trim(),
      categoria: String(categoria).trim(),
      precio: Number(precio),
      limite_carga: limite_carga ? Number(limite_carga) : 15,
      etiquetas: normalizarEtiquetas(etiquetasParseadas),
      estado: estadoLimpio,
      imagen: urlImagen,
    });

    return res.status(201).json({
      mensaje: 'Servicio creado correctamente',
      servicio: nuevo,
    });
  } catch (error) {
    console.error('Error al crear servicio:', error);
    return res.status(500).json({
      error: error.message || 'Error al guardar el servicio en la base de datos.',
    });
  }
});

// PUT /api/servicios/:id (Edición completa: datos, etiquetas e imagen opcional)
router.put('/:id', upload.single('imagen'), async (req, res) => {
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
    if (nombre !== undefined && String(nombre).trim() !== '') {
      updates.nombre = String(nombre).trim();
    }
    if (descripcion !== undefined && String(descripcion).trim() !== '') {
      updates.descripcion = String(descripcion).trim();
    }
    if (categoria !== undefined && String(categoria).trim() !== '') {
      updates.categoria = String(categoria).trim();
    }
    if (precio !== undefined && precio !== '') {
      updates.precio = Number(precio);
    }
    if (limite_carga !== undefined && limite_carga !== '') {
      updates.limite_carga = Number(limite_carga);
    }
    if (etiquetas !== undefined) {
      let etiquetasParseadas = etiquetas;
      if (typeof etiquetas === 'string') {
        try {
          etiquetasParseadas = JSON.parse(etiquetas);
        } catch {
          etiquetasParseadas = etiquetas
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
        }
      }
      updates.etiquetas = normalizarEtiquetas(etiquetasParseadas);
    }
    if (estado !== undefined) {
      if (!ESTADOS_VALIDOS.includes(estado)) {
        return res.status(400).json({ error: 'Estado de servicio no válido' });
      }
      updates.estado = estado;
    }

    if (req.file) {
      updates.imagen = await subirImagenAzure(req.file);
    }

    await servicio.update(updates);
    const actualizado = await ServicioTuristico.findByPk(id);

    return res.json({
      mensaje: 'Servicio actualizado correctamente',
      servicio: actualizado,
    });
  } catch (error) {
    console.error('Error al actualizar servicio:', error);
    return res.status(500).json({
      error: error.message || 'Error al actualizar el servicio.',
    });
  }
});

// POST /api/servicios/:id/calificar (Sistema de calificación de 1 a 5 estrellas)
router.post('/:id/calificar', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const calificacion = Number(req.body.calificacion);

    if (!id || !Number.isFinite(calificacion) || calificacion < 1 || calificacion > 5) {
      return res.status(400).json({ error: 'La calificación debe ser un número entre 1 y 5.' });
    }

    const servicio = await ServicioTuristico.findByPk(id);
    if (!servicio) {
      return res.json({
        mensaje: 'Calificación registrada en modo local',
        calificacion_promedio: calificacion,
        total_resenas: 1,
      });
    }

    const totalActual = Number(servicio.total_resenas) || 0;
    const promedioActual = Number(servicio.calificacion_promedio) || 0;
    const nuevoTotal = totalActual + 1;
    const nuevoPromedio =
      totalActual === 0
        ? calificacion
        : (promedioActual * totalActual + calificacion) / nuevoTotal;

    await servicio.update({
      calificacion_promedio: Number(nuevoPromedio.toFixed(2)),
      total_resenas: nuevoTotal,
    });

    return res.json({
      mensaje: 'Calificación registrada correctamente',
      calificacion_promedio: Number(nuevoPromedio.toFixed(2)),
      total_resenas: nuevoTotal,
    });
  } catch (error) {
    console.error('Error al calificar servicio:', error);
    return res.status(500).json({ error: 'Error al guardar la calificación.' });
  }
});

// POST /api/servicios/:id/reportar (Sistema de reportes de irregularidades)
router.post('/:id/reportar', async (req, res) => {
  try {
    const id_servicio = Number(req.params.id);
    const { id_usuario, motivo, descripcion } = req.body;

    if (!id_servicio || !motivo || !descripcion || !String(descripcion).trim()) {
      return res.status(400).json({ error: 'Selecciona un motivo y describe el reporte.' });
    }

    const nuevoReporte = await Reporte.create({
      id_servicio,
      id_usuario: Number(id_usuario) || 1,
      motivo: String(motivo).trim(),
      descripcion: String(descripcion).trim(),
    });

    return res.status(201).json({
      mensaje: 'Reporte enviado correctamente. Nuestro equipo lo revisará.',
      reporte: nuevoReporte,
    });
  } catch (error) {
    console.error('Error al crear reporte:', error);
    return res.status(500).json({ error: 'Error al registrar el reporte en la base de datos.' });
  }
});

// GET /api/servicios/:id/reportes
router.get('/:id/reportes', async (req, res) => {
  try {
    const id_servicio = Number(req.params.id);
    const reportes = await Reporte.findAll({
      where: { id_servicio },
      order: [['createdAt', 'DESC']],
    });
    return res.json(reportes);
  } catch (error) {
    console.error('Error al obtener reportes:', error);
    return res.status(500).json({ error: 'Error al consultar los reportes.' });
  }
});

// GET /api/servicios/:id/comentarios
router.get('/:id/comentarios', async (req, res) => {
  try {
    const id_servicio = Number(req.params.id);
    const comentarios = await Comentario.findAll({
      where: { id_servicio },
      order: [['createdAt', 'DESC']],
    });
    return res.json(comentarios);
  } catch (error) {
    console.error('Error al obtener comentarios:', error);
    return res.status(500).json({ error: 'Error al consultar los comentarios.' });
  }
});

// POST /api/servicios/:id/comentarios
router.post('/:id/comentarios', async (req, res) => {
  try {
    const id_servicio = Number(req.params.id);
    const { id_usuario, autor_nombre, contenido } = req.body;

    if (!id_servicio || !contenido || !String(contenido).trim()) {
      return res.status(400).json({ error: 'Escribe un comentario antes de publicar.' });
    }

    const nuevo = await Comentario.create({
      id_servicio,
      id_usuario: id_usuario ? Number(id_usuario) : null,
      autor_nombre: autor_nombre && String(autor_nombre).trim() ? String(autor_nombre).trim() : 'Viajero',
      contenido: String(contenido).trim(),
    });

    return res.status(201).json(nuevo);
  } catch (error) {
    console.error('Error al guardar comentario:', error);
    return res.status(500).json({ error: 'Error al guardar el comentario en la base de datos.' });
  }
});

module.exports = router;