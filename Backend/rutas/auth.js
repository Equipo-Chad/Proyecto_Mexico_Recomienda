const express = require('express');
const router = express.Router();
const { Usuario } = require('../models');

// POST /api/registro
router.post('/registro', async (req, res) => {
  try {
    const { nombre, correo, password, rol } = req.body;
    
    const existe = await Usuario.findOne({ where: { correo } });
    if (existe) {
      return res.status(400).json({ error: 'El correo ya está registrado' });
    }

    console.log("Campos recibidos:", Object.keys(req.body || {}));
    console.log("Edad recibida:", req.body?.edad);
    console.log("Nombre recibido:", req.body?.nombre_usuario);
    console.log("¿Se recibió contraseña?:", 
        typeof req.body?.contraseña === "string"
    );

    const nuevoUsuario = await Usuario.create({
      nombre,
      correo,
      password, // Para producción se recomienda usar bcrypt.hash
      rol: rol || 'Turista'
    });

    res.status(201).json({ mensaje: 'Usuario registrado con éxito', id_usuario: nuevoUsuario.id_usuario });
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
        rol: usuario.rol
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al iniciar sesión' });
  }
});

// Endpoint para guardar/actualizar preferencias del turista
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
      usuario: usuarioRecargado
    });
  } catch (error) {
    console.error('Error al guardar preferencias:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;
