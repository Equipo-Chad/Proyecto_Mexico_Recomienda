const { Router } = require('express');
const router = Router();

function distanciaHaversineKm(lat1, lon1, lat2, lon2) {
  const radioTierraKm = 6371.0;
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const dPhi = ((lat2 - lat1) * Math.PI) / 180;
  const dLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dPhi / 2) ** 2 +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLambda / 2) ** 2;
  return 2 * radioTierraKm * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function extraerCoordenadas(servicio) {
  const lat = servicio.lat ?? servicio.latitud;
  const lon = servicio.lon ?? servicio.longitud;
  if (lat === undefined || lat === null || lon === undefined || lon === null) {
    return null;
  }
  const latNum = Number(lat);
  const lonNum = Number(lon);
  if (!Number.isFinite(latNum) || !Number.isFinite(lonNum)) return null;
  return [latNum, lonNum];
}

function filtrarServiciosPorPresupuesto(servicios, presupuestoMxn, preferenciasTexto, viajanNinos) {
  if (!Array.isArray(servicios) || servicios.length === 0) return [];

  const tokensConsulta = new Set(
    `${preferenciasTexto || ''} ${viajanNinos ? 'ninos familia' : ''}`
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)
  );

  const candidatos = servicios.map((srv) => {
    const costoRaw = srv.costo_estimado ?? srv.precio ?? srv.precio_mxn ?? 0;
    const costoNum = Number(costoRaw);
    const peso = Math.max(1, Math.round(Number.isFinite(costoNum) ? costoNum : 0));

    const textoSrv = [
      srv.nombre,
      srv.titulo,
      srv.descripcion,
      srv.categoria,
      srv.ubicacion,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    const tokensSrv = new Set(textoSrv.split(/\s+/).filter(Boolean));
    let inter = 0;
    for (const t of tokensConsulta) {
      if (tokensSrv.has(t)) inter += 1;
    }

    const simScore = tokensConsulta.size > 0 ? Math.min(1, 0.3 + inter / tokensConsulta.size) : 0.5;
    const bonusSustentable = /sustentable|ecoturismo|comunitario|local/.test(textoSrv) ? 0.25 : 0;

    return { srv, peso, densidad: (simScore + bonusSustentable) / peso };
  });

  const capacidad = Math.max(0, Math.round(Number(presupuestoMxn)));
  const ordenados = [...candidatos].sort((a, b) => b.densidad - a.densidad);

  let acumulado = 0;
  const seleccionados = [];
  for (const item of ordenados) {
    if (acumulado + item.peso <= capacidad) {
      seleccionados.push(item.srv);
      acumulado += item.peso;
    }
  }

  return seleccionados.length > 0 ? seleccionados : servicios;
}

router.post('/generar-itinerario', async (req, res) => {
  console.log('¡LA RUTA DE IA FUE ALCANZADA!');
  console.log('Datos recibidos:', req.body);

  try {
    const preferenciasUsuario = req.body || {};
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

    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey) {
      return res.status(500).json({
        error: 'Falta configurar GEMINI_API_KEY en el servidor',
      });
    }

    const preferenciasTexto =
      typeof preferenciasUsuario.preferencias_texto === 'string'
        ? preferenciasUsuario.preferencias_texto
        : '';
    const serviciosDisponibles = Array.isArray(preferenciasUsuario.servicios_disponibles)
      ? preferenciasUsuario.servicios_disponibles
      : [];

    const serviciosOptimizados = filtrarServiciosPorPresupuesto(
      serviciosDisponibles,
      presupuesto_mxn,
      preferenciasTexto,
      viajan_ninos
    );

    const prompt = `
Eres el motor de Inteligencia Artificial de la plataforma de turismo sustentable México Recomienda.
Genera un itinerario turístico personalizado.

INFORMACIÓN DEL TURISTA:
- Destino: ${destino}
- Duración: ${dias} días
- Presupuesto total: $${presupuesto_mxn} MXN
- Número de personas: ${personas}
- Viajan niños: ${viajan_ninos ? 'Sí' : 'No'}
- Preferencias adicionales: ${preferenciasTexto || 'No especificadas'}

SERVICIOS DISPONIBLES:
${JSON.stringify(serviciosOptimizados)}

REGLAS OBLIGATORIAS:
1. El itinerario debe durar exactamente ${dias} días.
2. No debes superar el presupuesto total indicado ($${presupuesto_mxn} MXN para todo el grupo).
3. Utiliza exclusivamente los servicios proporcionados; no inventes nombres, precios, ubicaciones ni identificadores.
4. Si viajan niños (${viajan_ninos}), prioriza servicios con permite_ninos !== false y evita actividades extremas; toma en cuenta horario_dias y prioriza turismo sustentable y prestadores locales.
5. Devuelve exclusivamente JSON válido con esta estructura:
{
  "titulo": "Nombre del itinerario",
  "destino": "${destino}",
  "duracion_dias": ${dias},
  "presupuesto_estimado": 0,
  "dias": [
    {
      "dia": 1,
      "actividades": [
        {
          "servicio_id": 1,
          "nombre": "Nombre del servicio",
          "descripcion": "Descripción",
          "costo_estimado": 0
        }
      ]
    }
  ],
  "observaciones": []
}
`.trim();

    const modelo = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      modelo
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const respuestaGemini = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.4,
        },
      }),
      signal: AbortSignal.timeout(60000),
    });

    const dataGemini = await respuestaGemini.json();
    if (!respuestaGemini.ok) {
      console.error('Error de Gemini API:', dataGemini);
      return res.status(respuestaGemini.status).json({
        error: dataGemini?.error?.message || 'Error al consultar el modelo de IA',
      });
    }

    const textoJson =
      dataGemini?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const itinerario = JSON.parse(textoJson);

    return res.json({
      estatus: 'exitoso',
      itinerario_generado: itinerario,
    });
  } catch (error) {
    console.error('Error en la ruta IA:', error);
    return res.status(500).json({
      error: 'No se pudo generar el itinerario inteligente',
      detalle: error.cause?.code || error.message,
    });
  }
});

module.exports = router;

