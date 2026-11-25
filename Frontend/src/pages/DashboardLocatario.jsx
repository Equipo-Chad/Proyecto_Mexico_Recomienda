import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/DashboardLocatario.css';

const PREFERENCIAS_DISPONIBLES = [
  { id: 'naturaleza', etiqueta: 'Naturaleza & Ecosistemas', emoji: '🌿' },
  { id: 'alpinismo', etiqueta: 'Alpinismo & Senderismo', emoji: '🏔️' },
  { id: 'natacion', etiqueta: 'Natación & Ríos', emoji: '🏊' },
  { id: 'buceo', etiqueta: 'Buceo & Snorkel', emoji: '🤿' },
  { id: 'extremo', etiqueta: 'Deportes Extremos', emoji: '🚵' },
  { id: 'rapel', etiqueta: 'Rapel & Escalada', emoji: '🧗' },
  { id: 'animales', etiqueta: 'Fauna & Avistamiento', emoji: '🐾' },
  { id: 'arte', etiqueta: 'Arte & Exposiciones', emoji: '🎨' },
  { id: 'pintura', etiqueta: 'Pintura & Artesanías', emoji: '🖌️' },
  { id: 'motocicletas', etiqueta: 'Rutas en Moto / ATV', emoji: '🏍️' },
  { id: 'gastronomia', etiqueta: 'Comida Tradicional', emoji: '☕' },
  { id: 'camping', etiqueta: 'Camping & Glamping', emoji: '⛺' },
  { id: 'historia', etiqueta: 'Sitios Históricos', emoji: '🏛️' },
  { id: 'wellness', etiqueta: 'Yoga & Relajación', emoji: '🧘' },
];

const normalizarTexto = (txt = '') =>
  String(txt)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

const parsearEtiquetasServicio = (rawEtiquetas) => {
  if (Array.isArray(rawEtiquetas)) return rawEtiquetas;
  if (!rawEtiquetas) return [];
  if (typeof rawEtiquetas === 'string') {
    try {
      const parsed = JSON.parse(rawEtiquetas);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return rawEtiquetas
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return [];
};

const DashboardLocatario = () => {
  const navigate = useNavigate();

  const [usuario, setUsuario] = useState({
    id_usuario: 1,
    nombre: 'pinino',
    reputacion: '4.8'
  });

  const [conversaciones, setConversaciones] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [cargandoServicios, setCargandoServicios] = useState(true);
  const [errorServicios, setErrorServicios] = useState('');

  // Estados del modal de edición de servicio
  const [servicioEditando, setServicioEditando] = useState(null);
  const [descripcionEdit, setDescripcionEdit] = useState('');
  const [estadoEdit, setEstadoEdit] = useState('Activo');
  const [etiquetasEdit, setEtiquetasEdit] = useState([]);
  const [busquedaEtiquetaEdit, setBusquedaEtiquetaEdit] = useState('');
  const [guardandoEdicion, setGuardandoEdicion] = useState(false);
  const [errorEdicion, setErrorEdicion] = useState('');

  // Cargar sesión desde localStorage
  useEffect(() => {
    const sesionGuardada = localStorage.getItem('usuario');
    if (sesionGuardada) {
      try {
        const parsed = JSON.parse(sesionGuardada);
        const datos = parsed?.usuario || parsed;
        if (datos && datos.nombre) {
          setUsuario((prev) => ({
            ...prev,
            ...datos,
            id_usuario: datos.id_usuario || datos.id || prev.id_usuario,
            reputacion: datos.reputacion || prev.reputacion
          }));
        }
      } catch (e) {
        console.error('Error leyendo sesión del locatario:', e);
      }
    }
  }, []);

  // Consultar servicios y mensajes desde el backend
  useEffect(() => {
    const idLocatario = usuario?.id_usuario || usuario?.usuario?.id_usuario || usuario?.id;
    if (!idLocatario) return;

    const cargarServicios = async () => {
      setCargandoServicios(true);
      setErrorServicios('');

      try {
        const res = await fetch(`/api/servicios?id_locatario=${idLocatario}`);
        if (!res.ok) {
          throw new Error('No se pudieron cargar los servicios.');
        }
        const data = await res.json();
        const lista = Array.isArray(data) ? data : (data.servicios || []);
        setServicios(lista);

        fetch(`/api/chat/locatario/${idLocatario}`)
          .then((r) => (r.ok ? r.json() : []))
          .then((chats) => setConversaciones(Array.isArray(chats) ? chats : []))
          .catch(() => setConversaciones([]));
      } catch (err) {
        console.warn('Error al cargar servicios:', err);
        setErrorServicios('No se pudieron cargar los servicios desde la base de datos.');
        setServicios([]);
      } finally {
        setCargandoServicios(false);
      }
    };

    cargarServicios();
  }, [usuario]);

  const volverAlInicio = () => {
    navigate('/inicio');
  };

  const obtenerIconoCategoria = (categoria = '') => {
    const cat = categoria.toLowerCase();
    if (cat.includes('hospedaje') || cat.includes('cabaña')) return '🏡';
    if (cat.includes('taller') || cat.includes('artesan')) return '🏺';
    if (cat.includes('recorrido') || cat.includes('guia') || cat.includes('aventura')) return '🌿';
    if (cat.includes('gastronom')) return '🍲';
    return '✨';
  };

  const obtenerClaseEstado = (estado = 'Activo') => {
    if (estado === 'En mantenimiento') return 'estado-alerta';
    if (estado === 'Desactivado') return 'estado-desactivado';
    return 'estado-ok';
  };

  const abrirModalEdicion = (srv) => {
    setServicioEditando(srv);
    setDescripcionEdit(srv.descripcion || '');
    setEstadoEdit(srv.estado || 'Activo');
    setEtiquetasEdit(parsearEtiquetasServicio(srv.etiquetas));
    setBusquedaEtiquetaEdit('');
    setErrorEdicion('');
  };

  const cerrarModalEdicion = () => {
    setServicioEditando(null);
    setErrorEdicion('');
  };

  const opcionesEtiquetaFiltradas = useMemo(() => {
    const q = normalizarTexto(busquedaEtiquetaEdit);
    return PREFERENCIAS_DISPONIBLES.filter((item) => {
      const valorCompleto = `${item.emoji} ${item.etiqueta}`;
      if (etiquetasEdit.includes(valorCompleto)) return false;
      if (!q) return true;
      return (
        normalizarTexto(item.etiqueta).includes(q) ||
        normalizarTexto(item.id).includes(q)
      );
    });
  }, [busquedaEtiquetaEdit, etiquetasEdit]);

  const agregarEtiquetaEdicion = (valorCompleto) => {
    if (!etiquetasEdit.includes(valorCompleto)) {
      setEtiquetasEdit((prev) => [...prev, valorCompleto]);
    }
    setBusquedaEtiquetaEdit('');
  };

  const quitarEtiquetaEdicion = (valorCompleto) => {
    setEtiquetasEdit((prev) => prev.filter((tag) => tag !== valorCompleto));
  };

  const guardarCambiosServicio = async (e) => {
    e.preventDefault();
    if (!servicioEditando) return;

    const idSrv = servicioEditando.id_servicio || servicioEditando.id;
    setGuardandoEdicion(true);
    setErrorEdicion('');

    try {
      const res = await fetch(`/api/servicios/${idSrv}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          descripcion: descripcionEdit.trim(),
          estado: estadoEdit,
          etiquetas: etiquetasEdit,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'No se pudieron guardar los cambios del servicio.');
      }

      const actualizado = data.servicio || {
        ...servicioEditando,
        descripcion: descripcionEdit.trim(),
        estado: estadoEdit,
        etiquetas: etiquetasEdit,
      };

      setServicios((prev) =>
        prev.map((s) => ((s.id_servicio || s.id) === idSrv ? actualizado : s))
      );
      cerrarModalEdicion();
    } catch (err) {
      setErrorEdicion(err.message || 'Error al actualizar el servicio.');
    } finally {
      setGuardandoEdicion(false);
    }
  };

  return (
    <div className="dashboard-locatario">
      {/* Barra superior unificada con la Página Principal */}
      <nav className="dash-navbar">
        <div className="dash-logo">
          <Link to="/inicio">
            <span className="dash-logo-icono">🌿</span>
            <div>
              <strong>Mexico Recomienda</strong>
              <small>Alianza Turismo Komuni</small>
            </div>
          </Link>
        </div>

        <div className="dash-perfil">
          <span className="dash-rol">Panel de Locatario</span>

          <div className="dash-usuario-info">
            <span className="dash-icono">👤</span>
            <div>
              <p className="dash-nombre">{usuario.nombre}</p>
              <p className="dash-reputacion">⭐ {usuario.reputacion}/5</p>
            </div>
          </div>

          <div className="dash-nav-acciones">
            <Link to="/" className="dash-btn-principal">
              🏛️ Página Principal
            </Link>
            <button type="button" onClick={volverAlInicio} className="dash-btn-salir">
              ← Volver al Inicio
            </button>
          </div>
        </div>
      </nav>

      <main className="dash-main">
        <div className="dash-banner-ia">
          <span className="ia-icono">✨ Asistente IA:</span>
          <p>¡Prepárate! La temporada alta de invierno se acerca. Te sugerimos habilitar más cupos.</p>
        </div>

        <div className="dash-grid">
          <div className="dash-col-principal">
            <section className="dash-tarjeta">
              <div className="dash-tarjeta-header">
                <h2>Mis Servicios</h2>
                <button
                  type="button"
                  className="btn-nuevo-servicio"
                  onClick={() => navigate('/nuevo-servicio')}
                >
                  + Añadir Servicio
                </button>
              </div>

              {cargandoServicios && (
                <p style={{ color: '#666' }}>Cargando servicios registrados...</p>
              )}

              {!cargandoServicios && errorServicios && (
                <p style={{ color: '#c62828' }}>{errorServicios}</p>
              )}

              {!cargandoServicios && !errorServicios && servicios.length === 0 && (
                <p style={{ color: '#666' }}>
                  Aún no hay servicios registrados. Usa el botón <strong>+ Añadir Servicio</strong> para crear el primero.
                </p>
              )}

              {!cargandoServicios && servicios.length > 0 && (
                <div className="lista-servicios">
                  {servicios.map((srv) => {
                    const idKey = srv.id_servicio || srv.id;
                    const limite = srv.limite_carga ?? 15;
                    const estadoActual = srv.estado || 'Activo';
                    const etiquetasActuales = parsearEtiquetasServicio(srv.etiquetas);

                    return (
                      <div key={idKey} className="item-servicio">
                        <div className="item-icono">{obtenerIconoCategoria(srv.categoria)}</div>
                        <div className="item-info">
                          <h3>{srv.nombre}</h3>
                          <p>{srv.descripcion}</p>
                          <p style={{ marginTop: '6px', color: '#444', fontWeight: 500 }}>
                            {srv.categoria} · <strong>${Number(srv.precio).toFixed(2)} MXN</strong> · Cupo máx: {limite} pax
                          </p>
                          {etiquetasActuales.length > 0 && (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
                              {etiquetasActuales.map((tag) => (
                                <span
                                  key={tag}
                                  style={{
                                    fontSize: '0.78rem',
                                    backgroundColor: '#F2ECE1',
                                    color: '#1F4E3D',
                                    padding: '3px 9px',
                                    borderRadius: '14px',
                                    fontWeight: 600,
                                  }}
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                          <span className={`etiqueta-estado ${obtenerClaseEstado(estadoActual)}`}>
                            {estadoActual}
                          </span>
                          <button
                            type="button"
                            onClick={() => abrirModalEdicion(srv)}
                            style={{
                              padding: '6px 12px',
                              borderRadius: '8px',
                              border: '1px solid #1F4E3D',
                              backgroundColor: '#FFFFFF',
                              color: '#1F4E3D',
                              fontWeight: 600,
                              fontSize: '0.82rem',
                              cursor: 'pointer',
                            }}
                          >
                            ✏️ Editar
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          <div className="dash-col-secundaria">
            <section className="dash-tarjeta" style={{ marginBottom: '20px' }}>
              <h2>Mensajes de Turistas ({conversaciones.length})</h2>
              {conversaciones.length === 0 ? (
                <p style={{ color: '#666', fontSize: '0.9rem' }}>
                  Aún no tienes mensajes de turistas.
                </p>
              ) : (
                <div className="lista-reservas">
                  {conversaciones.map((conv) => (
                    <div key={conv.id_turista} className="item-reserva">
                      <div className="reserva-header">
                        <span className="reserva-status">Mensaje</span>
                        <span className="reserva-fecha">
                          {conv.fecha ? new Date(conv.fecha).toLocaleDateString('es-MX') : 'Nuevo'}
                        </span>
                      </div>
                      <h3>{conv.nombre_turista}</h3>
                      <p>“{conv.ultimo_mensaje}”</p>
                      <button
                        type="button"
                        className="btn-chat"
                        onClick={() =>
                          navigate(
                            `/chat/${usuario.id_usuario}?turista=${conv.id_turista}&nombre=${encodeURIComponent(
                              conv.nombre_turista
                            )}`
                          )
                        }
                      >
                        💬 Abrir Chat Directo
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="dash-tarjeta">
              <h2>Próximas Reservas</h2>

              <div className="lista-reservas">
                <div className="item-reserva">
                  <div className="reserva-header">
                    <span className="reserva-status">Confirmada</span>
                    <span className="reserva-fecha">En 2 días</span>
                  </div>
                  <h3>4 Turistas</h3>
                  <p>Cabaña Ecoturística</p>
                  <button
                    type="button"
                    className="btn-chat"
                    onClick={() => navigate(`/chat/${usuario.id_usuario}`)}
                  >
                    💬 Abrir Chat Directo
                  </button>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* Modal para editar descripción, estado y etiquetas */}
      {servicioEditando && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(31, 42, 36, 0.55)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000,
            padding: '16px',
          }}
        >
          <div
            style={{
              backgroundColor: '#FAF7F2',
              border: '1px solid #E6DFD3',
              borderRadius: '16px',
              padding: '24px',
              width: '100%',
              maxWidth: '520px',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 16px 36px rgba(0, 0, 0, 0.2)',
            }}
          >
            <h2 style={{ marginTop: 0, color: '#1F4E3D' }}>
              Editar: {servicioEditando.nombre}
            </h2>

            {errorEdicion && (
              <div
                style={{
                  backgroundColor: '#FDEDEC',
                  color: '#A93226',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  marginBottom: '12px',
                  fontSize: '0.88rem',
                  fontWeight: 600,
                }}
              >
                {errorEdicion}
              </div>
            )}

            <form onSubmit={guardarCambiosServicio} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: '6px', color: '#1F2A24' }}>
                  Estado del Servicio
                </label>
                <select
                  value={estadoEdit}
                  onChange={(e) => setEstadoEdit(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #D5CCC0',
                    backgroundColor: '#FFFFFF',
                  }}
                >
                  <option value="Activo">Activo</option>
                  <option value="En mantenimiento">En mantenimiento</option>
                  <option value="Desactivado">Desactivado</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: '6px', color: '#1F2A24' }}>
                  Descripción
                </label>
                <textarea
                  rows="4"
                  value={descripcionEdit}
                  onChange={(e) => setDescripcionEdit(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #D5CCC0',
                    backgroundColor: '#FFFFFF',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: '6px', color: '#1F2A24' }}>
                  Etiquetas de Preferencias (buscar, agregar o quitar)
                </label>
                <input
                  type="text"
                  placeholder="Buscar preferencia..."
                  value={busquedaEtiquetaEdit}
                  onChange={(e) => setBusquedaEtiquetaEdit(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1px solid #D5CCC0',
                    backgroundColor: '#FFFFFF',
                    boxSizing: 'border-box',
                  }}
                />

                {etiquetasEdit.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
                    {etiquetasEdit.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => quitarEtiquetaEdicion(tag)}
                        style={{
                          backgroundColor: '#1F4E3D',
                          color: '#FAF7F2',
                          border: 'none',
                          borderRadius: '20px',
                          padding: '5px 11px',
                          fontSize: '0.82rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        {tag} ✕
                      </button>
                    ))}
                  </div>
                )}

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
                  {opcionesEtiquetaFiltradas.map((item) => {
                    const valorCompleto = `${item.emoji} ${item.etiqueta}`;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => agregarEtiquetaEdicion(valorCompleto)}
                        style={{
                          backgroundColor: '#FFFFFF',
                          color: '#1F2A24',
                          border: '1px solid #D5CCC0',
                          borderRadius: '20px',
                          padding: '5px 11px',
                          fontSize: '0.82rem',
                          cursor: 'pointer',
                        }}
                      >
                        + {valorCompleto}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                <button
                  type="button"
                  onClick={cerrarModalEdicion}
                  style={{
                    padding: '10px 16px',
                    borderRadius: '8px',
                    border: '1px solid #D5CCC0',
                    backgroundColor: '#FFFFFF',
                    color: '#1F2A24',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={guardandoEdicion}
                  style={{
                    padding: '10px 18px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: '#1F4E3D',
                    color: '#FAF7F2',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {guardandoEdicion ? 'Guardando...' : 'Guardar Cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardLocatario;