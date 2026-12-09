import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/NuevoServicio.css';

import SelectorMapa from "./SelectorMapa";
import { ETIQUETAS_TODAS as LISTA_PREFERENCIAS } from "../utils/etiquetasPreferencias";

const normalizarTexto = (str = '') =>
  String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

export default function NuevoServicio() {
  const navigate = useNavigate();

  const [idLocatario, setIdLocatario] = useState(null);
  const [nombre, setNombre] = useState('');
  const [categoria, setCategoria] = useState('Hospedaje');
  const [precio, setPrecio] = useState('');
  const [limiteCarga, setLimiteCarga] = useState(15);
  const [estado, setEstado] = useState('Activo');
  const [descripcion, setDescripcion] = useState('');
  const [ubicacion, setUbicacion] = useState('');
  const [latitud, setLatitud] = useState(19.4326);
  const [longitud, setLongitud] = useState(-99.1332);

  // Imagen del servicio
  const [archivoImagen, setArchivoImagen] = useState(null);
  const [previewImagen, setPreviewImagen] = useState(null);

  // Buscador y selección de etiquetas basadas en preferencias
  const [filtroEtiqueta, setFiltroEtiqueta] = useState('');
  const [etiquetasSeleccionadas, setEtiquetasSeleccionadas] = useState([]);

  const [enviando, setEnviando] = useState(false);
  const [horarioDias, setHorarioDias] = useState('Lun-Dom · 08:00-19:00');
  const [permiteNinos, setPermiteNinos] = useState(true);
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

  useEffect(() => {
    return () => {
      if (previewImagen) {
        URL.revokeObjectURL(previewImagen);
      }
    };
  }, [previewImagen]);

  const manejarCambioImagen = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Selecciona un archivo de imagen válido (JPG, PNG o WEBP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('La imagen no debe superar los 5 MB.');
      return;
    }

    setError('');
    setArchivoImagen(file);
    setPreviewImagen(URL.createObjectURL(file));
  };

  const opcionesFiltradas = useMemo(() => {
    const q = normalizarTexto(filtroEtiqueta);
    return LISTA_PREFERENCIAS.filter((item) => {
      const etiquetaCompleta = `${item.emoji} ${item.etiqueta}`;
      if (!q) return true;
      return (
        normalizarTexto(etiquetaCompleta).includes(q) ||
        normalizarTexto(item.id).includes(q) || normalizarTexto(item.nivel).includes(q) || (item.palabrasClave || []).some((kw) => normalizarTexto(kw).includes(q))
      );
    });
  }, [filtroEtiqueta]);

  const toggleEtiqueta = (etiquetaCompleta) => {
    setEtiquetasSeleccionadas((prev) =>
      prev.includes(etiquetaCompleta)
        ? prev.filter((item) => item !== etiquetaCompleta)
        : [...prev, etiquetaCompleta]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!idLocatario) {
      setError('No se detectó tu sesión de locatario. Vuelve a iniciar sesión.');
      return;
    }

    setError('');
    setEnviando(true);

    const formData = new FormData();
    formData.append('id_locatario', String(Number(idLocatario)));
    formData.append('nombre', nombre.trim());
    formData.append('categoria', categoria.trim());
    formData.append('precio', String(Number(precio)));
    formData.append('limite_carga', String(limiteCarga === '' ? 15 : Number(limiteCarga)));
    formData.append('estado', estado);
    formData.append('etiquetas', JSON.stringify(etiquetasSeleccionadas));
    formData.append('descripcion', descripcion.trim());
    formData.append('ubicacion', ubicacion);
    formData.append('latitud', latitud);
    formData.append('longitud', longitud);
      formData.append('horario_dias', horarioDias.trim() || 'Lun-Dom · 08:00-19:00');
      formData.append('permite_ninos', String(permiteNinos));

    if (archivoImagen) {
      formData.append('imagen', archivoImagen);
    }

    try {
      const res = await fetch('/api/servicios', {
        method: 'POST',
        body: formData,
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
          onClick={() => navigate('/locatario')}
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

              <div className="nuevo-servicio-campo">
                <label htmlFor="estado">Estado del Servicio</label>
                <select
                  id="estado"
                  value={estado}
                  onChange={(e) => setEstado(e.target.value)}
                >
                  <option value="Activo">Activo</option>
                  <option value="En mantenimiento">En mantenimiento</option>
                  <option value="Desactivado">Desactivado</option>
                </select>
              </div>
            </div>

            {/* Buscador y selección de etiquetas ligadas a preferencias */}
            <div className="nuevo-servicio-campo">
              <label htmlFor="buscador-etiquetas">
                Etiquetas de Preferencia ({etiquetasSeleccionadas.length} seleccionadas)
              </label>
              <input
                id="buscador-etiquetas"
                type="text"
                placeholder="Buscar preferencia (ej. Naturaleza, Senderismo, Comida, Yoga...)"
                value={filtroEtiqueta}
                onChange={(e) => setFiltroEtiqueta(e.target.value)}
              />

              {etiquetasSeleccionadas.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
                  {etiquetasSeleccionadas.map((etq) => (
                    <button
                      key={etq}
                      type="button"
                      onClick={() => toggleEtiqueta(etq)}
                      style={{
                        padding: '5px 10px',
                        borderRadius: '16px',
                        border: '1px solid #1F4E3D',
                        backgroundColor: '#1F4E3D',
                        color: '#FAF7F2',
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                      }}
                      title="Quitar etiqueta"
                    >
                      {etq} ✕
                    </button>
                  ))}
                </div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
                {opcionesFiltradas.map((item) => {
                  const valor = `${item.emoji} ${item.etiqueta}`;
                  const activa = etiquetasSeleccionadas.includes(valor);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleEtiqueta(valor)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '18px',
                        border: activa ? '1.5px solid #1F4E3D' : '1px solid #D5CCC0',
                        backgroundColor: activa ? '#E6F0EC' : '#FFFFFF',
                        color: '#1F2A24',
                        fontSize: '0.85rem',
                        fontWeight: activa ? '600' : '400',
                        cursor: 'pointer',
                      }}
                    >
                      {valor}
                    </button>
                  );
                })}
                {opcionesFiltradas.length === 0 && (
                  <span style={{ fontSize: '0.85rem', color: '#5C6660' }}>
                    No hay preferencias que coincidan con “{filtroEtiqueta}”.
                  </span>
                )}
              </div>
            </div>
            <SelectorMapa
              editable={true}
              direccion={ubicacion}
              latitud={latitud}
              longitud={longitud}
              tituloLugar={nombre || 'Nuevo servicio'}
              onCambioUbicacion={({ ubicacion: nuevaDir, latitud: nuevaLat, longitud: nuevaLng }) => {
                setUbicacion(nuevaDir);
                setLatitud(nuevaLat);
                setLongitud(nuevaLng);
              }}
            />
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

            {/* Carga de imagen del servicio */}
            <div className="nuevo-servicio-campo">
              <label htmlFor="imagen-servicio">Fotografía del Servicio</label>
              <input
                id="imagen-servicio"
                type="file"
                accept="image/png, image/jpeg, image/webp"
                onChange={manejarCambioImagen}
              />
              {previewImagen && (
                <img
                  src={previewImagen}
                  alt="Vista previa del servicio"
                  style={{
                    width: '100%',
                    maxHeight: '220px',
                    objectFit: 'cover',
                    borderRadius: '10px',
                    marginTop: '10px',
                  }}
                />
              )}
            </div>

            <div className="nuevo-servicio-fila">
              <div className="nuevo-servicio-campo">
                <label htmlFor="horario_dias">Horario y días de atención</label>
                <input
                  id="horario_dias"
                  type="text"
                  maxLength={150}
                  placeholder="Ej. Lun-Dom · 08:00-19:00 o Vie-Dom · 09:00-17:00"
                  value={horarioDias}
                  onChange={(e) => setHorarioDias(e.target.value)}
                />
              </div>
              <div className="nuevo-servicio-campo">
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginTop: '24px' }}>
                  <input
                    type="checkbox"
                    checked={permiteNinos}
                    onChange={(e) => setPermiteNinos(e.target.checked)}
                  />
                  Permite niños
                </label>
              </div>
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
