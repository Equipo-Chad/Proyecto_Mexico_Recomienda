const express = require('express');
const router = express.Router();
const { ServicioTuristico, Reporte, Comentario, Usuario, Reserva, Mensaje } = require('../models');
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

const recalcularReputacionLocatario = async (idLocatario) => {
  if (!idLocatario) return 0;

  const locatario = await Usuario.findByPk(idLocatario);
  if (!locatario) return 0;

  const serviciosLocatario = await ServicioTuristico.findAll({
    where: { id_locatario: Number(idLocatario) },
    attributes: ['id_servicio', 'calificacion_promedio', 'total_resenas'],
  });

  if (!serviciosLocatario.length) {
    await locatario.update({ reputacion: 0 });
    return 0;
  }

  const idsServicios = serviciosLocatario.map((s) => s.id_servicio);

  const comentariosConCalif = await Comentario.findAll({
    where: { id_servicio: idsServicios },
    attributes: ['calificacion'],
  });

  const notasComentarios = comentariosConCalif
    .map((c) => Number(c.calificacion))
    .filter((n) => Number.isFinite(n) && n >= 1 && n <= 5);

  let promedio = 0;
  if (notasComentarios.length > 0) {
    const suma = notasComentarios.reduce((acc, n) => acc + n, 0);
    promedio = suma / notasComentarios.length;
  } else {
    const conPromedio = serviciosLocatario.filter(
      (s) => Number(s.total_resenas) > 0 && Number(s.calificacion_promedio) > 0
    );
    if (conPromedio.length > 0) {
      const totalRes = conPromedio.reduce((acc, s) => acc + Number(s.total_resenas), 0);
      const sumaPond = conPromedio.reduce(
        (acc, s) => acc + Number(s.calificacion_promedio) * Number(s.total_resenas),
        0
      );
      promedio = totalRes > 0 ? sumaPond / totalRes : 0;
    }
  }

  const reputacionRedondeada =
    promedio > 0 ? Math.max(1, Math.min(5, Math.round(promedio))) : 0;

  await locatario.update({ reputacion: reputacionRedondeada });
  return reputacionRedondeada;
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
      ubicacion,
      latitud,
      longitud,
    horario_dias,
    permite_ninos,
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

    let etiquetasParseadas = etiquetas;
    if (typeof etiquetas === 'string') {
      try {
        etiquetasParseadas = JSON.parse(etiquetas);
      } catch {
        etiquetasParseadas = etiquetas;
      }
    }

    let urlImagen = null;
    if (req.file) {
      urlImagen = await subirImagenAzure(req.file);
    }

    const latNum =
      latitud !== undefined && latitud !== '' && Number.isFinite(Number(latitud))
        ? Number(latitud)
        : null;
    const lngNum =
      longitud !== undefined && longitud !== '' && Number.isFinite(Number(longitud))
        ? Number(longitud)
        : null;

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
      ubicacion:
        ubicacion !== undefined && String(ubicacion).trim() !== ''
          ? String(ubicacion).trim()
          : null,
      latitud: latNum,
      longitud: lngNum,
    horario_dias: horario_dias !== undefined && String(horario_dias).trim() !== '' ? String(horario_dias).trim() : 'Lun-Dom · 08:00-19:00',
    permite_ninos: permite_ninos === undefined ? true : (permite_ninos === true || permite_ninos === 'true' || permite_ninos === '1' || permite_ninos === 1),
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
router.put('/:id', upload.fields([
    { name: 'imagen', maxCount: 1 },
    { name: 'imagenes', maxCount: 10 },
  ]), async (req, res) => {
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
      ubicacion,
      latitud,
      longitud,
    horario_dias,
    permite_ninos,
    } = req.body;

    const archivoImagenPrincipal = req.files?.imagen?.[0] || req.files?.imagenes?.[0] || null;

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
      const rawEstado = Array.isArray(estado) ? estado[0] : estado;
      const claveEstado = String(rawEstado || '').trim().toLowerCase();
      const mapaEstados = {
        activo: 'Activo',
        'en mantenimiento': 'En mantenimiento',
        mantenimiento: 'En mantenimiento',
        desactivado: 'Desactivado',
        pausado: 'Desactivado',
      };
      const estadoNormalizado = mapaEstados[claveEstado];
      if (!estadoNormalizado) {
        return res.status(400).json({ error: 'Estado de servicio no válido' });
      }
      updates.estado = estadoNormalizado;
    }
    if (ubicacion !== undefined) {
      updates.ubicacion =
        String(ubicacion).trim() !== '' ? String(ubicacion).trim() : null;
    }
    if (latitud !== undefined && latitud !== '' && Number.isFinite(Number(latitud))) {
      updates.latitud = Number(latitud);
    }
    if (longitud !== undefined && longitud !== '' && Number.isFinite(Number(longitud))) {
      updates.longitud = Number(longitud);
    }

    if (archivoImagenPrincipal) {
      updates.imagen = await subirImagenAzure(archivoImagenPrincipal);
    }
    if (horario_dias !== undefined) {
   updates.horario_dias = String(horario_dias).trim();
    }
    if (permite_ninos !== undefined) {
      updates.permite_ninos = permite_ninos === true || permite_ninos === 'true';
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


    const reputacionActualizada = await recalcularReputacionLocatario(servicio.id_locatario);
    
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

/// POST /api/servicios/:id/comentarios
router.post('/:id/comentarios', async (req, res) => {
  try {
    const id_servicio = Number(req.params.id);
    const { id_usuario, autor_nombre, contenido, calificacion } = req.body;

    if (!id_servicio || !contenido || !String(contenido).trim()) {
      return res.status(400).json({ error: 'Escribe un comentario antes de publicar.' });
    }

    const califNum = Number(calificacion);
    const calificacionValida =
      Number.isFinite(califNum) && califNum >= 1 && califNum <= 5 ? califNum : null;

    const nuevo = await Comentario.create({
      id_servicio,
      id_usuario: id_usuario ? Number(id_usuario) : null,
      autor_nombre:
        autor_nombre && String(autor_nombre).trim()
          ? String(autor_nombre).trim()
          : 'Viajero',
      contenido: String(contenido).trim(),
      calificacion: calificacionValida,
      likes: 0,
    });

    if (calificacionValida) {
      const servicio = await ServicioTuristico.findByPk(id_servicio);
      if (servicio?.id_locatario) {
        await recalcularReputacionLocatario(servicio.id_locatario);
      }
    }

    return res.status(201).json(nuevo);
  } catch (error) {
    console.error('Error al guardar comentario:', error);
    return res.status(500).json({
      error: 'Error al guardar el comentario en la base de datos.',
      detalle: error.message,
    });
  }
});
// GET /api/servicios/favoritos/:id_usuario
router.get('/favoritos/:id_usuario', async (req, res) => {
  try {
    const idUsuario = Number(req.params.id_usuario);
    if (!idUsuario) {
      return res.status(400).json({ error: 'id_usuario inválido' });
    }

    const usuario = await Usuario.findByPk(idUsuario, {
      attributes: ['id_usuario', 'nombre', 'favoritos'],
    });

    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    const idsFavoritos = Array.isArray(usuario.favoritos)
      ? usuario.favoritos.map(Number).filter(Boolean)
      : [];

    if (idsFavoritos.length === 0) {
      return res.json([]);
    }

    const serviciosFavoritos = await ServicioTuristico.findAll({
      where: { id_servicio: idsFavoritos },
    });

    return res.json(serviciosFavoritos);
  } catch (error) {
    console.error('Error al obtener favoritos:', error);
    return res.status(500).json({ error: 'Error al consultar favoritos' });
  }
});

// POST /api/servicios/:id/favorito (Agregar o quitar de favoritos del usuario)
router.post('/:id/favorito', async (req, res) => {
  try {
    const idServicio = Number(req.params.id);
    const idUsuario = Number(req.body.id_usuario);

    if (!idServicio || !idUsuario) {
      return res.status(400).json({ error: 'Faltan id_servicio o id_usuario' });
    }

    const usuario = await Usuario.findByPk(idUsuario);
    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    const actuales = Array.isArray(usuario.favoritos)
      ? usuario.favoritos.map(Number).filter(Boolean)
      : [];

    const existe = actuales.includes(idServicio);
    const actualizados = existe
      ? actuales.filter((item) => item !== idServicio)
      : [...actuales, idServicio];

    await usuario.update({ favoritos: actualizados });

    return res.json({
      favorito: !existe,
      favoritos: actualizados,
    });
  } catch (error) {
    console.error('Error al actualizar favorito:', error);
    return res.status(500).json({ error: 'Error al actualizar favoritos' });
  }
});


router.post('/:id/comentarios/:idComentario/like', async (req, res) => {
  try {
    const id_servicio = Number(req.params.id);
    const id_comentario = Number(req.params.idComentario);
    const quitar = Boolean(req.body?.quitar);

    const comentario = await Comentario.findOne({
      where: { id_comentario, id_servicio },
    });

    if (!comentario) {
      return res.status(404).json({ error: 'Comentario no encontrado' });
    }

    const actualLikes = Number(comentario.likes) || 0;
    const nuevosLikes = quitar ? Math.max(0, actualLikes - 1) : actualLikes + 1;

    await comentario.update({ likes: nuevosLikes });

    return res.json({
      id_comentario,
      likes: nuevosLikes,
    });
  } catch (error) {
    console.error('Error al actualizar like del comentario:', error);
    return res.status(500).json({ error: 'Error al actualizar el like del comentario.' });
  }
});


// Eliminar un servicio turístico y sus registros dependientes
router.delete('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'ID de servicio inválido.' });
    }

    const servicio = await ServicioTuristico.findByPk(id);
    if (!servicio) {
      return res.status(404).json({ error: 'Servicio no encontrado.' });
    }

    const idLocatarioReq = req.query?.id_locatario || req.body?.id_locatario;
    if (idLocatarioReq && Number(servicio.id_locatario) !== Number(idLocatarioReq)) {
      return res.status(403).json({ error: 'No tienes permiso para eliminar este servicio.' });
    }

    const idLocatario = servicio.id_locatario;

    // Limpiar registros asociados para evitar errores de llave foránea en MySQL
    for (const Modelo of [Reserva, Comentario, Reporte, Mensaje]) {
      if (Modelo && Modelo.rawAttributes && Modelo.rawAttributes.id_servicio) {
        await Modelo.destroy({ where: { id_servicio: id } });
      }
    }

    await servicio.destroy();

    if (typeof recalcularReputacionLocatario === 'function' && idLocatario) {
      await recalcularReputacionLocatario(idLocatario);
    }

    return res.json({ mensaje: 'Servicio eliminado correctamente.', id_servicio: id });
  } catch (error) {
    console.error('Error al eliminar servicio:', error);
    return res.status(500).json({ error: 'No se pudo eliminar el servicio.' });
  }
});

module.exports = router;
