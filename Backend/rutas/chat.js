const express = require('express');
const router = express.Router();
const { Mensaje, Usuario, ServicioTuristico } = require('../models');

// GET /api/chat/conversacion?id_turista=4&id_locatario=2
router.get('/conversacion', async (req, res) => {
    try {
        const id_turista = Number(req.query.id_turista);
        const id_locatario = String(req.query.id_locatario || '').trim();

        if (!id_turista || !id_locatario) {
            return res.status(400).json({ error: 'Faltan parámetros de conversación' });
        }

        const mensajes = await Mensaje.findAll({
            where: { id_turista, id_locatario },
            order: [['id_mensaje', 'ASC']],
        });

        res.json(mensajes);
    } catch (error) {
        console.error('Error al cargar conversación:', error);
        res.status(500).json({ error: 'Error al obtener mensajes' });
    }
});

// GET /api/chat/turista/:id_turista (Servicios donde el turista inició conversación)
router.get('/turista/:id_turista', async (req, res) => {
    try {
        const id_turista = Number(req.params.id_turista);
        if (!id_turista) return res.status(400).json({ error: 'ID inválido' });

        const mensajes = await Mensaje.findAll({
            where: { id_turista },
            order: [['id_mensaje', 'DESC']],
        });

        const conversaciones = new Map();
        for (const m of mensajes) {
            if (!conversaciones.has(m.id_locatario)) {
                const locatario = !Number.isNaN(Number(m.id_locatario))
                    ? await Usuario.findByPk(Number(m.id_locatario))
                    : null;

                let idServicio = m.id_servicio || null;
                let nombreServicio = m.servicio_nombre || null;

                if (!nombreServicio && !Number.isNaN(Number(m.id_locatario))) {
                    const srv = await ServicioTuristico.findOne({
                        where: { id_locatario: Number(m.id_locatario) },
                    });
                    if (srv) {
                        idServicio = idServicio || srv.id_servicio;
                        nombreServicio = srv.nombre;
                    }
                }

                conversaciones.set(m.id_locatario, {
                    id_locatario: m.id_locatario,
                    nombre_locatario:
                        locatario?.nombre ||
                        (m.remitente_rol === 'Locatario' ? m.remitente_nombre : `Locatario #${m.id_locatario}`),
                    id_servicio: idServicio,
                    servicio_nombre: nombreServicio || 'Servicio Comunitario',
                    ultimo_mensaje: m.contenido,
                    fecha: m.createdAt,
                });
            } else {
                const actual = conversaciones.get(m.id_locatario);
                if (!actual.id_servicio && m.id_servicio) actual.id_servicio = m.id_servicio;
                if ((!actual.servicio_nombre || actual.servicio_nombre === 'Servicio Comunitario') && m.servicio_nombre) {
                    actual.servicio_nombre = m.servicio_nombre;
                }
            }
        }

        res.json([...conversaciones.values()]);
    } catch (error) {
        console.error('Error en conversaciones del turista:', error);
        res.status(500).json({ error: 'Error al consultar conversaciones del turista' });
    }
});

// GET /api/chat/locatario/:id_locatario (Bandeja de turistas que escribieron al locatario)
router.get('/locatario/:id_locatario', async (req, res) => {
    try {
        const id_locatario = String(req.params.id_locatario || '').trim();
        if (!id_locatario) return res.status(400).json({ error: 'ID inválido' });

        const mensajes = await Mensaje.findAll({
            where: { id_locatario },
            order: [['id_mensaje', 'DESC']],
        });

        const conversaciones = new Map();
        for (const m of mensajes) {
            if (!conversaciones.has(m.id_turista)) {
                const turista = await Usuario.findByPk(m.id_turista);
                conversaciones.set(m.id_turista, {
                    id_turista: m.id_turista,
                    nombre_turista:
                        turista?.nombre ||
                        (m.remitente_rol === 'Turista' ? m.remitente_nombre : `Turista #${m.id_turista}`),
                    servicio_nombre: m.servicio_nombre || null,
                    ultimo_mensaje: m.contenido,
                    fecha: m.createdAt,
                });
            }
        }

        res.json([...conversaciones.values()]);
    } catch (error) {
        console.error('Error en bandeja del locatario:', error);
        res.status(500).json({ error: 'Error al consultar conversaciones' });
    }
});

// POST /api/chat/enviar
router.post('/enviar', async (req, res) => {
    try {
        const {
            id_turista,
            id_locatario,
            id_servicio,
            servicio_nombre,
            remitente_rol,
            remitente_nombre,
            contenido,
        } = req.body;

        if (!id_turista || !id_locatario || !contenido || !String(contenido).trim()) {
            return res.status(400).json({ error: 'Datos incompletos para enviar el mensaje' });
        }

        const nuevo = await Mensaje.create({
            id_turista: Number(id_turista),
            id_locatario: String(id_locatario).trim(),
            id_servicio: id_servicio ? Number(id_servicio) : null,
            servicio_nombre: servicio_nombre ? String(servicio_nombre).trim() : null,
            remitente_rol: remitente_rol || 'Turista',
            remitente_nombre: remitente_nombre || 'Usuario',
            contenido: String(contenido).trim(),
        });

        res.status(201).json(nuevo);
    } catch (error) {
        console.error('Error al enviar mensaje:', error);
        res.status(500).json({ error: 'Error al guardar mensaje' });
    }
});

// DELETE /api/chat/conversacion?id_turista=4&id_locatario=2
router.delete('/conversacion', async (req, res) => {
    try {
        const id_turista = Number(req.query.id_turista);
        const id_locatario = String(req.query.id_locatario || '').trim();

        if (!id_turista || !id_locatario) {
            return res.status(400).json({ error: 'Faltan parámetros para borrar la conversación' });
        }

        const eliminados = await Mensaje.destroy({
            where: { id_turista, id_locatario },
        });

        res.json({
            mensaje: 'Conversación eliminada correctamente',
            eliminados,
        });
    } catch (error) {
        console.error('Error al borrar conversación:', error);
        res.status(500).json({ error: 'Error al borrar la conversación' });
    }
});

module.exports = router;