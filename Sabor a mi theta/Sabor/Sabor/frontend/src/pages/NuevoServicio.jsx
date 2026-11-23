import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/NuevoServicio.css';

export default function NuevoServicio() {
  const navigate = useNavigate();

  const [idLocatario, setIdLocatario] = useState(null);
  const [nombre, setNombre] = useState('');
  const [categoria, setCategoria] = useState('Hospedaje');
  const [precio, setPrecio] = useState('');
  const [limiteCarga, setLimiteCarga] = useState(15);
  const [descripcion, setDescripcion] = useState('');

  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const sesionGuardada = localStorage.getItem('usuario');
    if (sesionGuardada) {
      try {
        const parsed = JSON.parse(sesionGuardada);
        const user = parsed.usuario || parsed;
        const idDetectado = user.id_usuario || user.id || null;
        setIdLocatario(idDetectado);
      } catch (e) {
        console.error('Error leyendo usuario en sesión:', e);
      }
    }
  }, []);

  const handleSubmit = async (e) => {
    if (!idLocatario) {
      setError('No se detectó tu sesión de locatario. Vuelve a iniciar sesión.');
      return;
    }
    e.preventDefault();
    setError('');
    setEnviando(true);

    const nuevoServicio = {
      id_locatario: Number(idLocatario),
      nombre: nombre.trim(),
      categoria: categoria.trim(),
      precio: Number(precio),
      limite_carga: limiteCarga === '' ? 15 : Number(limiteCarga),
      descripcion: descripcion.trim()
    };

    try {
      const res = await fetch('/api/servicios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nuevoServicio)
      });

      const data = await res.json();

      if (res.ok) {
        navigate('/locatario');
      } else {
        setError(data.error || 'No se pudo guardar el servicio en el servidor.');
      }
    } catch (err) {
      console.warn('Error al conectar con /api/servicios:', err);
      setError('No hubo conexión con el backend. Verifica que el servidor esté corriendo.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="nuevo-servicio-page">
      <nav className="nuevo-servicio-nav">
        <Link to="/" className="nuevo-servicio-logo">🌿 Turismo Sustentable</Link>
        <button
          type="button"
          onClick={() => navigate('/dashboard-locatario')}
          className="nuevo-servicio-btn-volver"
        >
          ← Volver al Panel
        </button>
      </nav>

      <main className="nuevo-servicio-main">
        <div className="nuevo-servicio-card">
          <h1>Publicar Nuevo Servicio</h1>
          <p className="nuevo-servicio-sub">
            Completa los datos de tu experiencia o alojamiento sustentable para registrarlo en el sistema.
          </p>

          {error && <div className="nuevo-servicio-error">{error}</div>}

          <form onSubmit={handleSubmit} className="nuevo-servicio-form">
            <div className="nuevo-servicio-campo">
              <label htmlFor="nombre">Nombre del Servicio *</label>
              <input
                id="nombre"
                type="text"
                maxLength={150}
                placeholder="Ej. Taller de Barro Petatillo o Cabaña en el Bosque"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
              />
            </div>

            <div className="nuevo-servicio-fila">
              <div className="nuevo-servicio-campo">
                <label htmlFor="categoria">Categoría *</label>
                <select
                  id="categoria"
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                  required
                >
                  <option value="Hospedaje">Hospedaje</option>
                  <option value="Taller Artesanal">Taller Artesanal</option>
                  <option value="Recorrido Guiado">Recorrido Guiado</option>
                  <option value="Gastronomía">Gastronomía</option>
                  <option value="Aventura">Aventura</option>
                </select>
              </div>

              <div className="nuevo-servicio-campo">
                <label htmlFor="precio">Precio (MXN) *</label>
                <input
                  id="precio"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="Ej. 600.00"
                  value={precio}
                  onChange={(e) => setPrecio(e.target.value)}
                  required
                />
              </div>

              <div className="nuevo-servicio-campo">
                <label htmlFor="limite_carga">Límite de Carga (Personas)</label>
                <input
                  id="limite_carga"
                  type="number"
                  min="1"
                  placeholder="15"
                  value={limiteCarga}
                  onChange={(e) => setLimiteCarga(e.target.value)}
                />
              </div>
            </div>

            <div className="nuevo-servicio-campo">
              <label htmlFor="descripcion">Descripción *</label>
              <textarea
                id="descripcion"
                rows="4"
                placeholder="Describe en qué consiste la actividad, prácticas sustentables, qué incluye y recomendaciones..."
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                required
              />
            </div>

            <div className="nuevo-servicio-acciones">
              <button
                type="button"
                onClick={() => navigate('/locatario')}
                className="btn-cancelar-servicio"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={enviando}
                className="btn-publicar-servicio"
              >
                {enviando ? 'Guardando...' : 'Publicar Servicio'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}