// Categorías disponibles al publicar un servicio
export const CATEGORIAS = [
  'Hospedaje',
  'Taller Artesanal',
  'Recorrido Guiado',
  'Gastronomía',
  'Aventura'
];

// Con este cupo o menos, el servicio se marca como "Cupo limitado"
export const CUPO_LIMITADO = 8;

export function iconoCategoria(categoria = '') {
  const cat = categoria.toLowerCase();
  if (cat.includes('hospedaje') || cat.includes('cabaña')) return '🏡';
  if (cat.includes('taller') || cat.includes('artesan')) return '🏺';
  if (cat.includes('recorrido') || cat.includes('guia') || cat.includes('aventura')) return '🌿';
  if (cat.includes('gastronom')) return '🍲';
  return '✨';
}
