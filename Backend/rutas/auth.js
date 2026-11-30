const express = require('express');
const router = express.Router();
const { Usuario } = require('../models');

const parsearIntereses = (raw) => {
  if (Array.isArray(raw)) return raw;
  if (!raw) return [];
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
};

// POST /api/registro
router.post('/registro', async (req, res) => {
  try {
    const { nombre, correo, password, rol } = req.body;

    const existe = await Usuario.findOne({ where: { correo } });
    if (existe) {
      return res.status(400).json({ error: 'El correo ya está registrado' });
    }

    const nuevoUsuario = await Usuario.create({
      nombre,
      correo,
      password,
      rol: rol || 'Turista'
    });

    res.status(201).json({
      mensaje: 'Usuario registrado con éxito',
      id_usuario: nuevoUsuario.id_usuario,
      usuario: {
        id_usuario: nuevoUsuario.id_usuario,
        nombre: nuevoUsuario.nombre,
        correo: nuevoUsuario.correo,
        rol: nuevoUsuario.rol,
        intereses: []
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error interno del servidor al registrar' });
  }
});

// POST /api/login
router.post('/login', async (req, res) => {
  try {
    const { correo, password } = req.body;

    const usuario = await Usuario.findOne({ where: { correo, password } });

    if (!usuario) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    res.json({
      mensaje: 'Inicio de sesión exitoso',
      usuario: {
        id_usuario: usuario.id_usuario,
        nombre: usuario.nombre,
        correo: usuario.correo,
        rol: usuario.rol,
        edad: usuario.edad,
        sexo: usuario.sexo,
        intereses: parsearIntereses(usuario.intereses)
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al iniciar sesión' });
  }
});

// GET /api/usuarios/:id
router.get('/usuarios/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ error: 'ID inválido' });

    const usuario = await Usuario.findByPk(id);
    if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });

    res.json({
      id_usuario: usuario.id_usuario,
      nombre: usuario.nombre,
      correo: usuario.correo,
      rol: usuario.rol,
      edad: usuario.edad,
      sexo: usuario.sexo,
      intereses: parsearIntereses(usuario.intereses),
      reputacion: Number(usuario.reputacion) || 0,
    });
  } catch (error) {
    console.error('Error al obtener perfil:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// PUT /api/usuarios/:id/preferencias
router.put('/usuarios/:id/preferencias', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'ID de usuario inválido' });
    }

    const { edad, sexo, intereses } = req.body;

    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    const listaIntereses = Array.isArray(intereses) ? intereses : [];
    const attrTipo = Usuario.rawAttributes?.intereses?.type?.key;
    const valorIntereses =
      attrTipo === 'JSON' || attrTipo === 'JSONB'
        ? listaIntereses
        : JSON.stringify(listaIntereses);

    await usuario.update({
      edad: edad !== undefined && edad !== '' ? parseInt(edad, 10) : usuario.edad,
      sexo: sexo ?? usuario.sexo,
      intereses: valorIntereses
    });

    const usuarioRecargado = await Usuario.findByPk(id);

    res.json({
      mensaje: 'Preferencias guardadas con éxito',
      usuario: {
        id_usuario: usuarioRecargado.id_usuario,
        nombre: usuarioRecargado.nombre,
        correo: usuarioRecargado.correo,
        rol: usuarioRecargado.rol,
        edad: usuarioRecargado.edad,
        sexo: usuarioRecargado.sexo,
        intereses: parsearIntereses(usuarioRecargado.intereses)
      }
    });
  } catch (error) {
    console.error('Error al guardar preferencias:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;