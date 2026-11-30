/* =========================================================
   MEXICO RECOMIENDA
   Áreas del panel del turista y agrupación de servicios
   Archivo: src/utils/serviciosTurista.js

   Cada servicio de la BD trae una "categoria" libre (Hospedaje,
   Aventura, Gastronomía, Taller Artesanal, Recorrido Guiado,
   Ecoturismo...) y una lista de "etiquetas". Aquí se decide a cuál
   de las 4 áreas del panel pertenece cada servicio.

   >>> Para mover una categoría de área, solo edita las listas
       "categorias" y "etiquetas" de abajo. Son palabras (sin acentos
       y en minúsculas) con las que debe EMPEZAR alguna palabra del texto.
   ========================================================= */

export const IMAGEN_FALLBACK =
  'https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=500&q=80';

export const AREAS = [
  {
    id: 'naturaleza',
    titulo: 'Naturaleza',
    descripcion: 'Rutas y ecosistemas',
    icono: '🌿',
    clase: 'categoria-green',
    categorias: [
      'ecoturismo',
      'naturaleza',
      'recorrido',
      'hospedaje',
      'senderismo',
      'camping',
    ],
    etiquetas: [
      'naturaleza',
      'ecosistema',
      'fauna',
      'avistamiento',
      'camping',
      'glamping',
      'senderismo',
      'hospedaje',
    ],
  },
  {
    id: 'gastronomia',
    titulo: 'Gastronomía',
    descripcion: 'Sabores tradicionales',
    icono: '🍲',
    clase: 'categoria-mint',
    categorias: ['gastronom', 'comida', 'cocina', 'cafe'],
    etiquetas: ['comida', 'gastronom', 'cocina', 'cafe', 'cerveza', 'mezcal'],
  },
  {
    id: 'artesanias',
    titulo: 'Artesanías',
    descripcion: 'Tradición local',
    icono: '🏺',
    clase: 'categoria-dark',
    categorias: ['artesan', 'taller', 'alfareria', 'textil'],
    etiquetas: ['artesan', 'pintura', 'alfareria', 'textil', 'bordado'],
  },
  {
    id: 'aventura',
    titulo: 'Aventura',
    descripcion: 'Experiencias únicas',
    icono: '🏕️',
    clase: 'categoria-aqua',
    categorias: ['aventura', 'deporte', 'extremo'],
    etiquetas: [
      'kayak',
      'buceo',
      'snorkel',
      'moto',
      'atv',
      'cenote',
      'rio',
      'cascada',
      'escalada',
      'rapel',
    ],
  },
];

export const normalizarTexto = (texto = '') =>
  String(texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

/* ¿Alguna palabra del texto empieza con alguna de las claves? */
const coincide = (texto, claves) =>
  claves.some((clave) => new RegExp(`(^|[^a-z0-9])${clave}`).test(texto));

/* Devuelve el id del área ('naturaleza', 'gastronomia', ...) o null.
   Primero manda la categoría; las etiquetas solo se usan si la
   categoría no encaja en ninguna área. Así cada servicio aparece
   en una sola área. */
export const areaDeServicio = (servicio) => {
  const categoria = normalizarTexto(servicio?.categoria);

  for (const area of AREAS) {
    if (coincide(categoria, area.categorias)) return area.id;
  }

  const etiquetas = (servicio?.etiquetas || []).map(normalizarTexto);

  for (const area of AREAS) {
    if (etiquetas.some((tag) => coincide(tag, area.etiquetas))) return area.id;
  }

  return null;
};

export const parsearListaJSON = (raw) => {
  if (Array.isArray(raw)) return raw;
  if (!raw) return [];
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return raw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return [];
};

/* Mismo formato que usa Inicio.jsx, para que las tarjetas
   y el filtro de preferencias funcionen igual. */
export const normalizarServicioBD = (item, index) => {
  const categoria = item.categoria || 'Experiencia';

  const descripcion =
    item.descripcion && String(item.descripcion).trim() !== ''
      ? String(item.descripcion).trim()
      : `Experiencia sustentable de ${categoria.toLowerCase()} guiada por anfitriones locales.`;

  return {
    id: item.id_servicio ?? item.id ?? `bd-${index}`,
    titulo: item.nombre || item.titulo || 'Experiencia comunitaria',
    ubicacion: item.ubicacion || categoria,
    latitud: item.latitud ?? null,
    longitud: item.longitud ?? null,
    categoria,
    descripcion,
    precio: Number(item.precio ?? 0),
    limiteCarga: item.limite_carga ?? 15,
    etiquetas: parsearListaJSON(item.etiquetas),
    imagen:
      item.imagen && String(item.imagen).trim() !== ''
        ? item.imagen
        : IMAGEN_FALLBACK,
    rating: Number(item.calificacion_promedio ?? item.rating ?? 4.9).toFixed(1),
  };
};