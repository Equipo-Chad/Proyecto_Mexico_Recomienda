const PREFIJO_STORAGE = 'mr_itinerarios_turista_';

export const ITINERARIOS_SUGERIDOS_BASE = [
  {
    id: 'sugerido-cultural-gastronomica',
    esSugerido: true,
    titulo: 'Exploración Cultural y Gastronómica',
    destino: 'CDMX - Puebla',
    categoria: 'CULTURA · GASTRONOMÍA',
    icono: '🌮',
    clasePortada: 'itinerario-cdmx',
    ecoScore: '92.5% Eco',
    resumen:
      'CDMX - Puebla. Tours gastronómicos con cocineras tradicionales y senderismo regulado.',
    duracion_dias: 3,
    presupuesto_estimado: 3800,
    personas: 2,
    viajan_ninos: false,
    dias: [
      {
        dia: 1,
        actividades: [
          {
            nombre: 'Ruta gastronómica con cocineras tradicionales',
            descripcion:
              'Recorrido por mercados locales y degustación de platillos originarios con ingredientes de temporada.',
            costo_estimado: 1200,
          },
        ],
      },
      {
        dia: 2,
        actividades: [
          {
            nombre: 'Taller artesanal y patrimonio comunitario',
            descripcion:
              'Visita guiada a talleres familiares de talavera y barro con comercio justo directo.',
            costo_estimado: 1300,
          },
        ],
      },
      {
        dia: 3,
        actividades: [
          {
            nombre: 'Senderismo regulado en reserva natural',
            descripcion:
              'Caminata interpretativa de bajo impacto ambiental acompañada por guías comunitarios.',
            costo_estimado: 1300,
          },
        ],
      },
    ],
    observaciones: [
      'Ruta sugerida con prestadores locales certificados.',
      'Lleva calzado cómodo y botella reutilizable.',
    ],
  },
  {
    id: 'sugerido-natural-artesanal',
    esSugerido: true,
    titulo: 'Aventura Natural y Artesanal',
    destino: 'Valle de Bravo',
    categoria: 'NATURALEZA · ARTESANÍAS',
    icono: '🏞️',
    clasePortada: 'itinerario-valle',
    ecoScore: '95% Eco',
    resumen:
      'Valle de Bravo. Hospedaje ecológico en cooperativa local y talleres de alfarería.',
    duracion_dias: 2,
    presupuesto_estimado: 2900,
    personas: 2,
    viajan_ninos: true,
    dias: [
      {
        dia: 1,
        actividades: [
          {
            nombre: 'Estancia en cabaña ecológica comunitaria',
            descripcion:
              'Alojamiento sustentable rodeado de bosque con captación pluvial y alimentos orgánicos.',
            costo_estimado: 1650,
          },
        ],
      },
      {
        dia: 2,
        actividades: [
          {
            nombre: 'Taller de alfarería tradicional y sendero del bosque',
            descripcion:
              'Experiencia práctica con artesanos locales y recorrido guiado por miradores naturales.',
            costo_estimado: 1250,
          },
        ],
      },
    ],
    observaciones: [
      'Ideal para viajar en familia y apoyar cooperativas forestales.',
    ],
  },
];

const obtenerClaveUsuario = (idUsuario) =>
  `${PREFIJO_STORAGE}${idUsuario || 'invitado'}`;

export const obtenerItinerariosGuardados = (idUsuario) => {
  try {
    const raw = localStorage.getItem(obtenerClaveUsuario(idUsuario));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const obtenerTodosLosItinerarios = (idUsuario) => {
  const guardados = obtenerItinerariosGuardados(idUsuario);
  return [...guardados, ...ITINERARIOS_SUGERIDOS_BASE];
};

export const obtenerItinerarioPorId = (idItinerario, idUsuario) => {
  const todos = obtenerTodosLosItinerarios(idUsuario);
  return todos.find((item) => String(item.id) === String(idItinerario)) || null;
};

export const guardarItinerarioIA = (idUsuario, itinerarioCrudo, meta = {}) => {
  const base =
    typeof itinerarioCrudo === 'string'
      ? {
          titulo: `Itinerario en ${meta.destino || 'México'}`,
          destino: meta.destino || 'México',
          duracion_dias: Number(meta.dias || 1),
          presupuesto_estimado: Number(meta.presupuesto_mxn || 0),
          dias: [],
          observaciones: [itinerarioCrudo],
        }
      : itinerarioCrudo || {};

  const diasArray = Array.isArray(base.dias) ? base.dias : [];
  const primerDiaAct = diasArray[0]?.actividades?.[0]?.nombre || '';
  const resumenAuto =
    primerDiaAct
      ? `${base.destino || meta.destino || 'México'}. Incluye ${primerDiaAct} y ${diasArray.length} día(s) planificados con IA.`
      : `Ruta personalizada en ${base.destino || meta.destino || 'México'} optimizada según tus intereses.`;

  const nuevoRegistro = {
    id: `ia-${Date.now()}`,
    esSugerido: false,
    creadoEn: new Date().toISOString(),
    titulo: base.titulo || `Itinerario en ${meta.destino || 'México'}`,
    destino: base.destino || meta.destino || 'México',
    categoria: 'PLAN IA · PERSONALIZADO',
    icono: '🧭',
    clasePortada: 'itinerario-cdmx',
    ecoScore: '96% Eco · IA',
    resumen: resumenAuto,
    duracion_dias: Number(base.duracion_dias || meta.dias || diasArray.length || 1),
    presupuesto_estimado: Number(
      base.presupuesto_estimado || meta.presupuesto_mxn || 0
    ),
    personas: Number(meta.personas || 1),
    viajan_ninos: Boolean(meta.viajan_ninos),
    dias: diasArray,
    observaciones: Array.isArray(base.observaciones) ? base.observaciones : [],
  };

  const actuales = obtenerItinerariosGuardados(idUsuario);
  const actualizados = [nuevoRegistro, ...actuales];
  localStorage.setItem(
    obtenerClaveUsuario(idUsuario),
    JSON.stringify(actualizados)
  );

  return nuevoRegistro;
};

export const eliminarItinerarioGuardado = (idItinerario, idUsuario) => {
  const actuales = obtenerItinerariosGuardados(idUsuario);
  const filtrados = actuales.filter(
    (item) => String(item.id) !== String(idItinerario)
  );
  localStorage.setItem(
    obtenerClaveUsuario(idUsuario),
    JSON.stringify(filtrados)
  );
  return filtrados;
};