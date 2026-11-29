import estadosGeoJSON from '../EstadosMexico.json';

/* =========================================================
   Utilidades para ubicar un servicio dentro de un estado de México.
   Primero se usan las coordenadas (punto dentro del polígono del estado);
   si no hay, se intenta con el texto de la ubicación ("Mazamitla, Jalisco").
   ========================================================= */

export const ESTADOS_GEOJSON = estadosGeoJSON;

// Encuadre inicial del país: [[sur, oeste], [norte, este]]
export const LIMITES_MEXICO = [
  [14.3, -118.8],
  [32.9, -86.4],
];

// Límite máximo de navegación del mapa (deja un margen alrededor del país)
export const LIMITES_NAVEGACION = [
  [8, -126],
  [37, -80],
];

// Coordenadas por defecto del formulario "Nuevo servicio" (centro de la CDMX)
const CDMX_POR_DEFECTO = [19.4326, -99.1332];

export const normalizarTexto = (txt = '') =>
  String(txt)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const numeroValido = (valor) => {
  if (valor === null || valor === undefined || valor === '') return null;
  const n = Number(valor);
  return Number.isFinite(n) ? n : null;
};

/* ---------- Normalización de coordenadas (por si vienen invertidas) ---------- */

const corregirLatLng = (latRaw, lngRaw) => {
  if (latRaw === null || lngRaw === null) return { lat: null, lng: null };

  // En México, la latitud suele estar entre ~14 y ~33, y la longitud entre ~-119 y ~-86
  const pareceInvertido =
    (Math.abs(latRaw) > 90 && Math.abs(lngRaw) <= 90) ||
    (latRaw < 0 && lngRaw > 0);

  if (pareceInvertido) {
    return { lat: lngRaw, lng: latRaw };
  }
  return { lat: latRaw, lng: lngRaw };
};

/* ---------- Nombres y alias de los estados ---------- */

const ALIAS_EXTRA = {
  'MX-AGU': ['ags', 'aguascalientes'],
  'MX-BCN': ['bc', 'baja california norte', 'b c'],
  'MX-BCS': ['bcs', 'baja california sur', 'b c s'],
  'MX-CAM': ['camp', 'campeche'],
  'MX-CHP': ['chis', 'chiapas'],
  'MX-CHH': ['chih', 'chihuahua'],
  'MX-CMX': ['cdmx', 'ciudad de mexico', 'distrito federal', 'd f', 'df', 'mexico df', 'cd de mexico'],
  'MX-COA': ['coah', 'coahuila', 'coahuila de zaragoza'],
  'MX-COL': ['col', 'colima'],
  'MX-DUR': ['dgo', 'durango'],
  'MX-MEX': ['estado de mexico', 'edo de mexico', 'edomex', 'edo mex', 'mex', 'estado mex'],
  'MX-GUA': ['gto', 'guanajuato'],
  'MX-GRO': ['gro', 'guerrero'],
  'MX-HID': ['hgo', 'hidalgo'],
  'MX-JAL': ['jal', 'jalisco'],
  'MX-MIC': ['mich', 'michoacan', 'michoacan de ocampo'],
  'MX-MOR': ['mor', 'morelos'],
  'MX-NAY': ['nay', 'nayarit'],
  'MX-NLE': ['nl', 'n l', 'nuevo leon', 'nvo leon'],
  'MX-OAX': ['oax', 'oaxaca'],
  'MX-PUE': ['pue', 'puebla'],
  'MX-QUE': ['qro', 'queretaro', 'queretaro de arteaga'],
  'MX-ROO': ['q roo', 'qroo', 'quintana roo', 'q ro'],
  'MX-SLP': ['slp', 'san luis potosi', 'san luis'],
  'MX-SIN': ['sin', 'sinaloa'],
  'MX-SON': ['son', 'sonora'],
  'MX-TAB': ['tab', 'tabasco'],
  'MX-TAM': ['tamps', 'tam', 'tamaulipas'],
  'MX-TLA': ['tlax', 'tlaxcala'],
  'MX-VER': ['ver', 'veracruz', 'veracruz de ignacio de la llave'],
  'MX-YUC': ['yuc', 'yucatan'],
  'MX-ZAC': ['zac', 'zacatecas'],
};

const NOMBRES_POR_ID = {};
const ALIAS_A_ID = new Map();

(estadosGeoJSON?.features || []).forEach((f) => {
  const { id, nombre } = f.properties || {};
  if (!id || !nombre) return;
  NOMBRES_POR_ID[id] = nombre;
  ALIAS_A_ID.set(normalizarTexto(nombre), id);
  (ALIAS_EXTRA[id] || []).forEach((alias) => ALIAS_A_ID.set(normalizarTexto(alias), id));
});

// Alias de mayor a menor longitud, para que "baja california sur" gane a "baja california"
const ALIAS_ORDENADOS = [...ALIAS_A_ID.keys()].sort((a, b) => b.length - a.length);

export const nombreEstado = (id) => NOMBRES_POR_ID[id] || '';

export const LISTA_ESTADOS = (estadosGeoJSON?.features || [])
  .filter((f) => f.properties?.id && f.properties?.nombre)
  .map((f) => ({
    id: f.properties.id,
    nombre: f.properties.nombre,
  }));

/* ---------- Estado a partir del texto de la ubicación ---------- */

export const estadoDesdeTexto = (texto) => {
  const original = String(texto || '');
  if (!original.trim()) return null;

  // 1) Segmentos separados por coma, punto y coma, guion o salto de línea
  const segmentos = original
    .split(/[,;\n-]+/)
    .map(normalizarTexto)
    .filter(Boolean);

  for (let i = segmentos.length - 1; i >= 0; i -= 1) {
    const seg = segmentos[i];
    if (ALIAS_A_ID.has(seg)) return ALIAS_A_ID.get(seg);

    // A veces viene algo como "guadalajara jalisco" o "mazamitla jal"
    const palabras = seg.split(' ');
    for (let len = Math.min(4, palabras.length); len >= 1; len -= 1) {
      const fraseFinal = palabras.slice(-len).join(' ');
      if (ALIAS_A_ID.has(fraseFinal)) return ALIAS_A_ID.get(fraseFinal);
    }
  }

  // 2) Respaldo: alias como palabra/frase completa dentro del texto.
  //    "mexico" solo no se mapea a Estado de México para no confundirlo con el país.
  const completo = ` ${normalizarTexto(original)} `;
  for (const alias of ALIAS_ORDENADOS) {
    if (alias === 'mexico') continue;
    if (completo.includes(` ${alias} `)) return ALIAS_A_ID.get(alias);
  }

  return null;
};

/* ---------- Estado a partir de coordenadas ---------- */

const poligonosDe = (geometry) => {
  if (!geometry) return [];
  if (geometry.type === 'Polygon') return [geometry.coordinates];
  if (geometry.type === 'MultiPolygon') return geometry.coordinates;
  return [];
};

const ESTADOS_PREPARADOS = (estadosGeoJSON?.features || []).map((f) => {
  const poligonos = poligonosDe(f.geometry);
  let minLng = Infinity;
  let maxLng = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;

  poligonos.forEach((poli) =>
    (poli || []).forEach((anillo) =>
      (anillo || []).forEach(([lng, lat]) => {
        if (lng < minLng) minLng = lng;
        if (lng > maxLng) maxLng = lng;
        if (lat < minLat) minLat = lat;
        if (lat > maxLat) maxLat = lat;
      })
    )
  );

  return {
    id: f.properties?.id,
    poligonos,
    caja: [minLng, minLat, maxLng, maxLat],
  };
});

const puntoEnAnillo = (lng, lat, anillo) => {
  let dentro = false;
  for (let i = 0, j = anillo.length - 1; i < anillo.length; j = i, i += 1) {
    const [xi, yi] = anillo[i];
    const [xj, yj] = anillo[j];
    const cruza =
      (yi > lat) !== (yj > lat) &&
      lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;
    if (cruza) dentro = !dentro;
  }
  return dentro;
};

const puntoEnPoligono = (lng, lat, anillos) => {
  if (!anillos || !anillos.length || !puntoEnAnillo(lng, lat, anillos[0])) {
    return false;
  }
  for (let k = 1; k < anillos.length; k += 1) {
    if (puntoEnAnillo(lng, lat, anillos[k])) return false; // cae en un hueco
  }
  return true;
};

// Distancia (en grados, corrigiendo la longitud por la latitud) de un punto a un segmento
const distanciaASegmento = (px, py, [ax, ay], [bx, by], escala) => {
  const x = px * escala;
  const ax2 = ax * escala;
  const bx2 = bx * escala;
  const dx = bx2 - ax2;
  const dy = by - ay;
  const largo2 = dx * dx + dy * dy;
  let t = largo2 === 0 ? 0 : ((x - ax2) * dx + (py - ay) * dy) / largo2;
  t = Math.max(0, Math.min(1, t));
  const cx = ax2 + t * dx;
  const cy = ay + t * dy;
  return Math.hypot(x - cx, py - cy);
};

// Busca en qué estado cae (lat, lng). Si está fuera o en costa/borde, usa tolerancia.
export const estadoDesdeCoordenadas = (lat, lng, tolerancia = 0.35) => {
  for (const estado of ESTADOS_PREPARADOS) {
    if (!estado.id) continue;
    const [minLng, minLat, maxLng, maxLat] = estado.caja;
    if (lng < minLng || lng > maxLng || lat < minLat || lat > maxLat) continue;
    if (estado.poligonos.some((anillos) => puntoEnPoligono(lng, lat, anillos))) {
      return estado.id;
    }
  }

  const escala = Math.cos((lat * Math.PI) / 180);
  let mejorId = null;
  let mejorDistancia = tolerancia;

  ESTADOS_PREPARADOS.forEach((estado) => {
    if (!estado.id) return;
    const [minLng, minLat, maxLng, maxLat] = estado.caja;
    if (
      lng < minLng - tolerancia * 2 ||
      lng > maxLng + tolerancia * 2 ||
      lat < minLat - tolerancia ||
      lat > maxLat + tolerancia
    ) {
      return;
    }
    estado.poligonos.forEach((anillos) => {
      const anillo = anillos[0];
      if (!anillo) return;
      for (let i = 0; i < anillo.length - 1; i += 1) {
        const d = distanciaASegmento(lng, lat, anillo[i], anillo[i + 1], escala);
        if (d < mejorDistancia) {
          mejorDistancia = d;
          mejorId = estado.id;
        }
      }
    });
  });

  return mejorId;
};

/* ---------- Resolución completa para un servicio ---------- */

const dentroDeLimites = (lat, lng) =>
  lat >= LIMITES_NAVEGACION[0][0] &&
  lat <= LIMITES_NAVEGACION[1][0] &&
  lng >= LIMITES_NAVEGACION[0][1] &&
  lng <= LIMITES_NAVEGACION[1][1];

/**
 * Devuelve { estadoId, coords } para un servicio.
 * - coords es [lat, lng] solo si hay coordenadas reales (se descartan 0,0 y el
 *   punto por defecto de la CDMX cuando el servicio no tiene dirección escrita).
 */
export const resolverUbicacionServicio = (servicio = {}) => {
  const latRaw = numeroValido(servicio.latitud);
  const lngRaw = numeroValido(servicio.longitud);
  const { lat, lng } = corregirLatLng(latRaw, lngRaw);
  const texto = servicio.ubicacionOriginal ?? servicio.ubicacion ?? '';

  const esPuntoPorDefecto =
    lat !== null &&
    lng !== null &&
    Math.abs(lat - CDMX_POR_DEFECTO[0]) < 1e-6 &&
    Math.abs(lng - CDMX_POR_DEFECTO[1]) < 1e-6 &&
    !String(texto).trim();

  const hayCoordenadas =
    lat !== null &&
    lng !== null &&
    !(lat === 0 && lng === 0) &&
    !esPuntoPorDefecto &&
    dentroDeLimites(lat, lng);

  let estadoId = null;

  if (hayCoordenadas) {
    estadoId = estadoDesdeCoordenadas(lat, lng, 0.35);
    if (!estadoId) {
      // Respaldo con mayor tolerancia si el polígono del estado está simplificado
      estadoId = estadoDesdeCoordenadas(lat, lng, 0.75);
    }
  }

  // Si aún no hay estado por coordenadas, intentar por texto
  if (!estadoId) {
    estadoId = estadoDesdeTexto(texto);
  }

  return { estadoId, coords: hayCoordenadas ? [lat, lng] : null };
};