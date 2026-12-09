const { Router } = require('express');
const router = Router();

const DEFAULT_AI_URL = 'http://127.0.0.1:8000/api/generar-itinerario';

function resolverUrlMicroservicioIA() {
  const rawUrl = (process.env.AI_SERVICE_URL || '').trim();
  if (!rawUrl) return DEFAULT_AI_URL;

  const sinBarra = rawUrl.replace(/\/+$/, '');
  if (sinBarra.endsWith('/api/generar-itinerario')) {
    return sinBarra;
  }
  return `${sinBarra}/api/generar-itinerario`;
}

router.post('/generar-itinerario', async (req, res) => {
  console.log('¡LA RUTA DE IA FUE ALCANZADA!');
  console.log('Datos recibidos:', req.body);

  try {
    const preferenciasUsuario = req.body;

    const {
      destino,
      dias,
      presupuesto_mxn,
      personas,
      viajan_ninos,
    } = preferenciasUsuario;

    if (
      !destino ||
      !dias ||
      !presupuesto_mxn ||
      !personas ||
      typeof viajan_ninos !== 'boolean'
    ) {
      return res.status(400).json({
        error: 'Faltan datos o existen datos inválidos',
      });
    }

    const urlDestino = resolverUrlMicroservicioIA();

    const respuestaPython = await fetch(urlDestino, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...preferenciasUsuario,
        preferencias_texto:
          typeof preferenciasUsuario.preferencias_texto === 'string'
            ? preferenciasUsuario.preferencias_texto
            : '',
        servicios_disponibles: Array.isArray(preferenciasUsuario.servicios_disponibles)
          ? preferenciasUsuario.servicios_disponibles
          : [],
      }),
      signal: AbortSignal.timeout(60000),
    });

    const resultado = await respuestaPython.json();

    if (!respuestaPython.ok) {
      return res.status(respuestaPython.status).json({
        error: resultado.detail || 'Error en el microservicio IA',
      });
    }

    return res.json(resultado);
  } catch (error) {
    console.error('Error en la ruta IA:', error);

    return res.status(500).json({
      error: 'No se pudo generar el itinerario inteligente',
      detalle: error.cause?.code || error.message,
    });
  }
});

module.exports = router;