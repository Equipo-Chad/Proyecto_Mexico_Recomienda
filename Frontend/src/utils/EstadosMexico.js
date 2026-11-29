// Geometría simplificada de referencia y catálogo de las 32 entidades de México.
// Si ya tienes un archivo estadosMexico.js con un GeoJSON más detallado,
// conserva tu ESTADOS_GEOJSON y asegúrate de exportar estas mismas constantes y funciones.

export const LIMITES_MEXICO = [
  [14.5, -118.4],
  [32.7, -86.7],
];

export const LIMITES_NAVEGACION = [
  [12.0, -122.0],
  [35.0, -82.0],
];

export const LISTA_ESTADOS = [
  { id: 'AGS', nombre: 'Aguascalientes', coords: [21.8853, -102.2916] },
  { id: 'BC', nombre: 'Baja California', coords: [30.8406, -115.2838] },
  { id: 'BCS', nombre: 'Baja California Sur', coords: [26.0444, -111.6661] },
  { id: 'CAMP', nombre: 'Campeche', coords: [19.8301, -90.5349] },
  { id: 'CHIS', nombre: 'Chiapas', coords: [16.7569, -93.1292] },
  { id: 'CHIH', nombre: 'Chihuahua', coords: [28.6353, -106.0889] },
  { id: 'CDMX', nombre: 'Ciudad de México', coords: [19.4326, -99.1332] },
  { id: 'COAH', nombre: 'Coahuila', coords: [27.0587, -101.7068] },
  { id: 'COL', nombre: 'Colima', coords: [19.2452, -103.7241] },
  { id: 'DGO', nombre: 'Durango', coords: [24.0277, -104.6532] },
  { id: 'MEX', nombre: 'Estado de México', coords: [19.2826, -99.6557] },
  { id: 'GTO', nombre: 'Guanajuato', coords: [21.019, -101.2574] },
  { id: 'GRO', nombre: 'Guerrero', coords: [17.5739, -99.5051] },
  { id: 'HGO', nombre: 'Hidalgo', coords: [20.0911, -98.7624] },
  { id: 'JAL', nombre: 'Jalisco', coords: [20.6597, -103.3496] },
  { id: 'MICH', nombre: 'Michoacán', coords: [19.5665, -101.7068] },
  { id: 'MOR', nombre: 'Morelos', coords: [18.6813, -99.1013] },
  { id: 'NAY', nombre: 'Nayarit', coords: [21.7514, -104.8455] },
  { id: 'NL', nombre: 'Nuevo León', coords: [25.5922, -99.9962] },
  { id: 'OAX', nombre: 'Oaxaca', coords: [17.0732, -96.7266] },
  { id: 'PUE', nombre: 'Puebla', coords: [19.0414, -98.2063] },
  { id: 'QRO', nombre: 'Querétaro', coords: [20.5888, -100.3899] },
  { id: 'QROO', nombre: 'Quintana Roo', coords: [19.1817, -88.4791] },
  { id: 'SLP', nombre: 'San Luis Potosí', coords: [22.1565, -100.9855] },
  { id: 'SIN', nombre: 'Sinaloa', coords: [24.8091, -107.394] },
  { id: 'SON', nombre: 'Sonora', coords: [29.2972, -110.3309] },
  { id: 'TAB', nombre: 'Tabasco', coords: [17.8409, -92.6189] },
  { id: 'TAMPS', nombre: 'Tamaulipas', coords: [24.2669, -98.8363] },
  { id: 'TLAX', nombre: 'Tlaxcala', coords: [19.3139, -98.2404] },
  { id: 'VER', nombre: 'Veracruz', coords: [19.1738, -96.1342] },
  { id: 'YUC', nombre: 'Yucatán', coords: [20.7099, -89.0943] },
  { id: 'ZAC', nombre: 'Zacatecas', coords: [22.7709, -102.5832] },
];

// Polígonos aproximados de referencia para que el mapa compile y responda al clic
// si aún no tienes un GeoJSON externo. Recomendado sustituir por el GeoJSON oficial de estados.
export const ESTADOS_GEOJSON = {
  type: 'FeatureCollection',
  features: LISTA_ESTADOS.map((estado) => {
    const [lat, lng] = estado.coords;
    const dLat = 0.85;
    const dLng = 0.95;
    return {
      type: 'Feature',
      properties: {
        id: estado.id,
        nombre: estado.nombre,
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [lng - dLng, lat - dLat],
            [lng + dLng, lat - dLat],
            [lng + dLng, lat + dLat],
            [lng - dLng, lat + dLat],
            [lng - dLng, lat - dLat],
          ],
        ],
      },
    };
  }),
};

const ALIAS_ESTADOS = {
  aguascalientes: 'AGS',
  'baja california': 'BC',
  'baja california norte': 'BC',
  bc: 'BC',
  'baja california sur': 'BCS',
  bcs: 'BCS',
  campeche: 'CAMP',
  chiapas: 'CHIS',
  chihuahua: 'CHIH',
  'ciudad de mexico': 'CDMX',
  cdmx: 'CDMX',
  'df': 'CDMX',
  'distrito federal': 'CDMX',
  coahuila: 'COAH',
  colima: 'COL',
  durango: 'DGO',
  'estado de mexico': 'MEX',
  'edomex': 'MEX',
  'mexico': 'MEX',
  guanajuato: 'GTO',
  guerrero: 'GRO',
  hidalgo: 'HGO',
  jalisco: 'JAL',
  michoacan: 'MICH',
  'michoacan de ocampo': 'MICH',
  morelos: 'MOR',
  nayarit: 'NAY',
  'nuevo leon': 'NL',
  oaxaca: 'OAX',
  puebla: 'PUE',
  queretaro: 'QRO',
  'quintana roo': 'QROO',
  'san luis potosi': 'SLP',
  sinaloa: 'SIN',
  sonora: 'SON',
  tabasco: 'TAB',
  tamaulipas: 'TAMPS',
  tlaxcala: 'TLAX',
  veracruz: 'VER',
  'veracruz de ignacio de la llave': 'VER',
  yucatan: 'YUC',
  zacatecas: 'ZAC',
};

const normalizar = (str = '') =>
  String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

const MAPA_ESTADOS_POR_ID = Object.fromEntries(
  LISTA_ESTADOS.map((e) => [e.id, e])
);

export const nombreEstado = (id) => MAPA_ESTADOS_POR_ID[id]?.nombre || id || '';

export const detectarEstadoId = (texto = '') => {
  const limpio = normalizar(texto);
  if (!limpio) return null;

  if (ALIAS_ESTADOS[limpio]) return ALIAS_ESTADOS[limpio];

  const partes = limpio.split(',').map((p) => p.trim());
  for (let i = partes.length - 1; i >= 0; i--) {
    if (ALIAS_ESTADOS[partes[i]]) return ALIAS_ESTADOS[partes[i]];
  }

  for (const [alias, id] of Object.entries(ALIAS_ESTADOS)) {
    if (alias.length >= 4 && limpio.includes(alias)) {
      return id;
    }
  }
  return null;
};

export const resolverUbicacionServicio = (servicio = {}) => {
  const estadoId =
    servicio.estadoId ||
    servicio.estado_id ||
    detectarEstadoId(servicio.ubicacionOriginal || servicio.ubicacion || '');

  const lat = Number(servicio.latitud);
  const lng = Number(servicio.longitud);
  const tieneCoordsValidas =
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= 14 &&
    lat <= 33 &&
    lng >= -119 &&
    lng <= -86;

  let coords = null;
  if (tieneCoordsValidas) {
    coords = [lat, lng];
  } else if (estadoId && MAPA_ESTADOS_POR_ID[estadoId]?.coords) {
    coords = MAPA_ESTADOS_POR_ID[estadoId].coords;
  }

  return {
    estadoId: estadoId || null,
    coords,
  };
};