const API_URL =
  process.env.REACT_APP_API_URL ||
  process.env.VITE_API_URL ||
  '/api';

const parseResponse = async (res) => {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || data.detail || 'Error en la solicitud al servidor');
  }
  return data;
};

export const getProfile = (id) =>
  fetch(`${API_URL}/usuarios/${id}`).then(parseResponse);

export const saveIngredients = (id, ingredientes) =>
  fetch(`${API_URL}/ingredientes/${id}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ingredientes })
  }).then(parseResponse);

export const generarItinerarioIA = (preferencias) =>
  fetch(`${API_URL}/ia/generar-itinerario`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(preferencias)
  }).then(parseResponse);