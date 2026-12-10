const express = require('express');
const router = express.Router();
const { ServicioTuristico, Usuario, sequelize } = require('../models');
const { QueryTypes } = require('sequelize');

// GET /api/admin/servicios?estado=todos|Activo|Suspendido|Eliminado
router.get('/servicios', async (req, res) => {
  try {
    const estadoFiltro = String(req.query.estado || 'todos').trim();
    const where = {};

    if (estadoFiltro && estadoFiltro.toLowerCase() !== 'todos') {
      where.estado = estadoFiltro;
    }

    const servicios = await ServicioTuristico.findAll({
      where,
      order: [['id_servicio', 'DESC']],
    });

    const locatarios = await Usuario.findAll({
      attributes: ['id_usuario', 'nombre', 'correo'],
    });
    const mapaLocatarios = new Map(
      locatarios.map((u) => [Number(u.id_usuario), u])
    );

    const resultado = servicios.map((s) => {
      const plain = s.toJSON ? s.toJSON() : s;
      const loc = mapaLocatarios.get(Number(plain.id_locatario));
      return {
        ...plain,
        nombre_locatario: loc?.nombre || `Locatario #${plain.id_locatario}`,
        correo_locatario: loc?.correo || '',
      };
    });

    res.json(resultado);
  } catch (error) {
    console.error('Error al listar servicios en admin:', error);
    res.status(500).json({ error: 'Error al obtener servicios' });
  }
});

// PATCH /api/admin/servicios/:id/estado
router.patch('/servicios/:id/estado', async (req, res) => {
  try {
    const idServicio = Number(req.params.id);
    const { estado, dias_suspension } = req.body;

    const estadosPermitidos = ['Activo', 'Suspendido', 'Eliminado'];
    if (!idServicio || !estadosPermitidos.includes(estado)) {
      return res.status(400).json({ error: 'Estado o ID de servicio inválido' });
    }

    const servicio = await ServicioTuristico.findByPk(idServicio);
    if (!servicio) {
      return res.status(404).json({ error: 'Servicio no encontrado' });
    }

    await servicio.update({ estado });

    res.json({
      mensaje: `Servicio actualizado a ${estado}`,
      dias_suspension: estado === 'Suspendido' ? Number(dias_suspension || 7) : null,
      servicio,
    });
  } catch (error) {
    console.error('Error al cambiar estado de servicio:', error);
    res.status(500).json({ error: 'No se pudo actualizar el estado del servicio' });
  }
});

// GET /api/admin/reportes (trae datos del usuario y del servicio reportado)
// GET /api/admin/reportes
router.get('/reportes', async (req, res) => {
  try {
    const reportes = await sequelize.query(
      `SELECT
         r.id_reporte,
         r.id_servicio,
         r.id_usuario,
         r.motivo,
         r.descripcion,
         r.estado,
         r.createdAt,
         r.updatedAt,
         u.nombre AS nombre_usuario,
         u.correo AS correo_usuario,
         s.nombre AS servicio_nombre,
         s.id_locatario,
         s.estado AS estado_servicio
       FROM reportes r
       LEFT JOIN usuario u ON u.id_usuario = r.id_usuario
       LEFT JOIN servicio_turistico s ON s.id_servicio = r.id_servicio
       ORDER BY r.id_reporte DESC`,
      { type: QueryTypes.SELECT }
    );
    res.json(reportes);
  } catch (error) {
    console.error('Error al consultar reportes:', error);
    res.status(500).json({ error: 'Error al obtener reportes' });
  }
});

// PATCH /api/admin/reportes/:id/estado
router.patch('/reportes/:id/estado', async (req, res) => {
  try {
    const idReporte = Number(req.params.id);
    const estado = String(req.body?.estado || 'Atendido').trim();

    if (!idReporte) {
      return res.status(400).json({ error: 'ID de reporte inválido' });
    }

    await sequelize.query(
      `UPDATE reportes
       SET estado = :estado,
           updatedAt = NOW()
       WHERE id_reporte = :idReporte`,
      {
        replacements: { idReporte, estado },
        type: QueryTypes.UPDATE,
      }
    );

    res.json({ mensaje: 'Reporte actualizado correctamente', estado });
  } catch (error) {
    console.error('Error al actualizar reporte:', error);
    res.status(500).json({ error: 'Error al actualizar el reporte' });
  }
});

// PATCH /api/admin/reportes/:id/estado
router.patch('/reportes/:id/estado', async (req, res) => {
  try {
    const idReporte = Number(req.params.id);
    const estado = String(req.body?.estado || 'Atendido').trim();

    if (!idReporte) {
      return res.status(400).json({ error: 'ID de reporte inválido' });
    }

    await sequelize.query(
      `UPDATE reporte
       SET estado = :estado,
           updatedAt = NOW()
       WHERE id_reporte = :idReporte`,
      {
        replacements: { idReporte, estado },
        type: QueryTypes.UPDATE,
      }
    );

    res.json({ mensaje: 'Reporte actualizado correctamente', estado });
  } catch (error) {
    console.error('Error al actualizar reporte:', error);
    res.status(500).json({ error: 'Error al actualizar el reporte' });
  }
});

module.exports = router;