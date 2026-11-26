const express = require('express');
const router = express.Router();
const { Reserva, ServicioTuristico, Usuario } = require('../models');

const ESTADOS_RESERVA = ['Confirmada', 'Pendiente', 'Cancelada'];

// GET /api/reservas/turista/:id_usuario
router.get('/turista/:id_usuario', async (req, res) => {
  try {
    const idUsuario = Number(req.params.id_usuario);
    if (!idUsuario) {
      return res.status(400).json({ error: 'id_usuario inválido' });
    }

    const reservas = await Reserva.findAll({
      where: { id_usuario: idUsuario },
      include: [
        {
          model: ServicioTuristico,
          attributes: ['id_servicio', 'nombre', 'categoria', 'precio', 'imagen', 'ubicacion', 'id_locatario'],
          include: [
            {
              model: Usuario,
              attributes: ['id_usuario', 'nombre']
            }
          ]
        }
      ],
      order: [['id_reserva', 'DESC']]
    });

    const resultado = reservas.map((r) => {
      const plain = r.toJSON();
      const srv = plain.ServicioTuristico || null;
      const loc = srv?.Usuario || null;
      return {
        id_reserva: plain.id_reserva,
        id_usuario: plain.id_usuario,
        id_servicio: plain.id_servicio,
        id_locatario: srv?.id_locatario || loc?.id_usuario || null,
        nombre_locatario: loc?.nombre || 'Locatario comunitario',
        servicio_nombre: srv?.nombre || 'Itinerario / Experiencia',
        categoria: srv?.categoria || 'Experiencia',
        imagen: srv?.imagen || null,
        ubicacion: srv?.ubicacion || null,
        monto_total: Number(plain.monto_total || 0),
        estado: plain.estado || 'Confirmada',
        fecha_actividad: plain.fecha_actividad
      };
    });

    res.json(resultado);
  } catch (error) {
    console.error('Error al obtener reservas del turista:', error);
    res.status(500).json({ error: 'Error al obtener reservas del turista' });
  }
});

// GET /api/reservas/locatario/:id_locatario
router.get('/locatario/:id_locatario', async (req, res) => {
  try {
    const idLocatario = Number(req.params.id_locatario);
    if (!idLocatario) {
      return res.status(400).json({ error: 'id_locatario inválido' });
    }

    const reservas = await Reserva.findAll({
      include: [
        {
          model: ServicioTuristico,
          where: { id_locatario: idLocatario },
          required: true,
          attributes: ['id_servicio', 'nombre', 'categoria', 'precio', 'id_locatario']
        },
        {
          model: Usuario,
          attributes: ['id_usuario', 'nombre', 'correo']
        }
      ],
      order: [['id_reserva', 'DESC']]
    });

    const resultado = reservas.map((r) => {
      const plain = r.toJSON();
      const srv = plain.ServicioTuristico || {};
      const tur = plain.Usuario || {};
      return {
        id_reserva: plain.id_reserva,
        id_usuario: plain.id_usuario,
        nombre_turista: tur?.nombre || 'Turista',
        correo_turista: tur?.correo || null,
        id_servicio: plain.id_servicio,
        servicio_nombre: srv?.nombre || 'Servicio',
        categoria: srv?.categoria || '',
        monto_total: Number(plain.monto_total || 0),
        estado: plain.estado || 'Pendiente',
        fecha_actividad: plain.fecha_actividad
      };
    });

    res.json(resultado);
  } catch (error) {
    console.error('Error al obtener reservas del locatario:', error);
    res.status(500).json({ error: 'Error al obtener reservas del locatario' });
  }
});

// PATCH /api/reservas/:id/estado
router.patch('/:id/estado', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { estado } = req.body;
    const clave = String(estado || '').trim().toLowerCase();
    const mapa = {
      confirmada: 'Confirmada',
      confirmar: 'Confirmada',
      pendiente: 'Pendiente',
      cancelada: 'Cancelada',
      cancelar: 'Cancelada'
    };
    const estadoNormalizado = mapa[clave];
    if (!id || !estadoNormalizado || !ESTADOS_RESERVA.includes(estadoNormalizado)) {
      return res.status(400).json({ error: 'Estado de reserva no válido' });
    }

    const reserva = await Reserva.findByPk(id);
    if (!reserva) {
      return res.status(404).json({ error: 'Reserva no encontrada' });
    }

    await reserva.update({ estado: estadoNormalizado });
    res.json({ ok: true, reserva });
  } catch (error) {
    console.error('Error al actualizar estado de reserva:', error);
    res.status(500).json({ error: 'Error al actualizar estado de reserva' });
  }
});

module.exports = router;
