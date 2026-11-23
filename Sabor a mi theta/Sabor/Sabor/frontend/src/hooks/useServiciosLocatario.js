import { useEffect, useState } from 'react';

// Carga los servicios publicados por un locatario desde el backend
export default function useServiciosLocatario(idLocatario) {
  const [servicios, setServicios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!idLocatario) {
      setCargando(false);
      return undefined;
    }

    let cancelado = false;

    const cargar = async () => {
      setCargando(true);
      setError('');
      try {
        const res = await fetch(`/api/servicios?id_locatario=${idLocatario}`);
        if (!res.ok) throw new Error('Respuesta no válida');
        const data = await res.json();
        if (!cancelado) {
          setServicios(Array.isArray(data) ? data : data.servicios || []);
        }
      } catch (err) {
        console.warn('Error al cargar servicios:', err);
        if (!cancelado) {
          setServicios([]);
          setError('No pudimos cargar tus servicios. Revisa que el backend esté corriendo.');
        }
      } finally {
        if (!cancelado) setCargando(false);
      }
    };

    cargar();
    return () => {
      cancelado = true;
    };
  }, [idLocatario]);

  return { servicios, cargando, error };
}
