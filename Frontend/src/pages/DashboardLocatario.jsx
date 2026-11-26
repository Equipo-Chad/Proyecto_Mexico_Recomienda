import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/DashboardLocatario.css';
import { ETIQUETAS_TODAS as PREFERENCIAS_DISPONIBLES } from '../utils/etiquetasPreferencias';

const CATEGORIAS_SERVICIO = [
  'Hospedaje',
  'Taller Artesanal',
  'Recorrido Guiado',
  'Gastronomía',
  'Aventura',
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
  const [reservas, setReservas] = useState([]);
  const [cargandoReservas, setCargandoReservas] = useState(true);
  const [servicios, setServicios] = useState([]);
  const [cargandoServicios, setCargandoServicios] = useState(true);
  const [errorServicios, setErrorServicios] = useState('');

  // Estados del modal de edición completa del servicio
  const [servicioEditando, setServicioEditando] = useState(null);
  const [nombreEdit, setNombreEdit] = useState('');
  const [categoriaEdit, setCategoriaEdit] = useState('Hospedaje');
  const [precioEdit, setPrecioEdit] = useState('');
  const [limiteCargaEdit, setLimiteCargaEdit] = useState('15');
  const [descripcionEdit, setDescripcionEdit] = useState('');
  const [estadoEdit, setEstadoEdit] = useState('Activo');
  const [etiquetasEdit, setEtiquetasEdit] = useState([]);
  const [busquedaEtiquetaEdit, setBusquedaEtiquetaEdit] = useState('');
  const [archivoImagenEdit, setArchivoImagenEdit] = useState(null);
  const [previewImagenEdit, setPreviewImagenEdit] = useState('');
  const [guardandoEdicion, setGuardandoEdicion] = useState(false);
  const [errorEdicion, setErrorEdicion] = useState('');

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

  const cambiarEstadoReserva = async (idReserva, nuevoEstado) => {
    try {
      const res = await fetch(`/api/reservas/${idReserva}/estado`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevoEstado })
      });
      if (!res.ok) return;
      setReservas((prev) =>
        prev.map((r) => (r.id_reserva === idReserva ? { ...r, estado: nuevoEstado } : r))
      );
    } catch (err) {
      console.error('Error actualizando reserva:', err);
    }
  };

  useEffect(() => {
    const idLoc = usuario?.id_usuario || usuario?.usuario?.id_usuario || usuario?.id;
    if (!idLoc) return;
    setCargandoReservas(true);
    fetch(`/api/reservas/locatario/${idLoc}`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setReservas(Array.isArray(data) ? data : []))
      .catch(() => setReservas([]))
      .finally(() => setCargandoReservas(false));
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
    setNombreEdit(srv.nombre || srv.titulo || '');
    setCategoriaEdit(srv.categoria || 'Hospedaje');
    setPrecioEdit(srv.precio !== undefined && srv.precio !== null ? String(srv.precio) : '');
    setLimiteCargaEdit(
      srv.limite_carga !== undefined && srv.limite_carga !== null ? String(srv.limite_carga) : '15'
    );
    setDescripcionEdit(srv.descripcion || '');
    const estRaw = String(srv.estado || 'Activo').trim().toLowerCase();
    setEstadoEdit(
      estRaw === 'en mantenimiento' || estRaw === 'mantenimiento'
        ? 'En mantenimiento'
        : estRaw === 'desactivado' || estRaw === 'pausado'
        ? 'Desactivado'
        : 'Activo'
    );
    setEtiquetasEdit(parsearEtiquetasServicio(srv.etiquetas));
    setBusquedaEtiquetaEdit('');
    setArchivoImagenEdit(null);
    setPreviewImagenEdit(srv.imagen || '');
    setErrorEdicion('');
  };

  const cerrarModalEdicion = () => {
    if (previewImagenEdit && previewImagenEdit.startsWith('blob:')) {
      URL.revokeObjectURL(previewImagenEdit);
    }
    setServicioEditando(null);
    setArchivoImagenEdit(null);
    setPreviewImagenEdit('');
    setErrorEdicion('');
  };

  const manejarImagenEdicion = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorEdicion('Selecciona un archivo de imagen válido (JPG, PNG o WEBP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorEdicion('La imagen no debe superar los 5 MB.');
      return;
    }

    if (previewImagenEdit && previewImagenEdit.startsWith('blob:')) {
      URL.revokeObjectURL(previewImagenEdit);
    }

    setErrorEdicion('');
    setArchivoImagenEdit(file);
    setPreviewImagenEdit(URL.createObjectURL(file));
  };

  const opcionesEtiquetaFiltradas = useMemo(() => {
    const q = normalizarTexto(busquedaEtiquetaEdit);
    return PREFERENCIAS_DISPONIBLES.filter((item) => {
      const valorCompleto = `${item.emoji} ${item.etiqueta}`;
      if (etiquetasEdit.includes(valorCompleto)) return false;
      if (!q) return true;
      return (
        normalizarTexto(item.etiqueta).includes(q) ||
        normalizarTexto(item.id).includes(q) || normalizarTexto(item.nivel).includes(q) || (item.palabrasClave || []).some((kw) => normalizarTexto(kw).includes(q))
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
      const formData = new FormData();
      formData.append('nombre', nombreEdit.trim());
      formData.append('categoria', categoriaEdit.trim());
      formData.append('precio', String(Number(precioEdit)));
      formData.append('limite_carga', String(limiteCargaEdit === '' ? 15 : Number(limiteCargaEdit)));
      formData.append('estado', estadoEdit);
      formData.append('descripcion', descripcionEdit.trim());
      formData.append('etiquetas', JSON.stringify(etiquetasEdit));

      if (archivoImagenEdit) {
        formData.append('imagen', archivoImagenEdit);
      }

      const res = await fetch(`/api/servicios/${idSrv}`, {
        method: 'PUT',
        body: formData,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'No se pudieron guardar los cambios del servicio.');
      }

      const actualizado = data.servicio || {
        ...servicioEditando,
        nombre: nombreEdit.trim(),
        categoria: categoriaEdit.trim(),
        precio: Number(precioEdit),
        limite_carga: limiteCargaEdit === '' ? 15 : Number(limiteCargaEdit),
        descripcion: descripcionEdit.trim(),
        estado: estadoEdit,
        etiquetas: etiquetasEdit,
        imagen: previewImagenEdit || servicioEditando.imagen,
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

  const categoriasDisponiblesModal = useMemo(() => {
    if (categoriaEdit && !CATEGORIAS_SERVICIO.includes(categoriaEdit)) {
      return [categoriaEdit, ...CATEGORIAS_SERVICIO];
    }
    return CATEGORIAS_SERVICIO;
  }, [categoriaEdit]);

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
                              width: 'auto',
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
              <h2>Reservas Recibidas ({reservas.length})</h2>
              {cargandoReservas ? (
                <p style={{ color: '#666', fontSize: '0.9rem' }}>Cargando reservas...</p>
              ) : reservas.length === 0 ? (
                <p style={{ color: '#666', fontSize: '0.9rem' }}>
                  Aún no tienes reservas en tus servicios.
                </p>
              ) : (
                <div className="lista-reservas">
                  {reservas.map((r) => (
                    <div key={r.id_reserva} className="item-reserva">
                      <div className="reserva-header">
                        <span className="reserva-status">{r.estado}</span>
                        <span className="reserva-fecha">
                          {r.fecha_actividad ? new Date(r.fecha_actividad).toLocaleDateString('es-MX') : 'Sin fecha'}
                        </span>
                      </div>
                      <h3>{r.nombre_turista}</h3>
                      <p style={{ margin: '4px 0' }}>
                        <strong>{r.servicio_nombre}</strong> · ${Number(r.monto_total || 0).toFixed(2)} MXN
                      </p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
                        {r.estado !== 'Confirmada' && (
                          <button
                            type="button"
                            onClick={() => cambiarEstadoReserva(r.id_reserva, 'Confirmada')}
                            style={{ width: 'auto', padding: '6px 10px', borderRadius: '7px', border: 'none', backgroundColor: '#1F4E3D', color: '#fff', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                          >
                            ✓ Confirmar
                          </button>
                        )}
                        {r.estado !== 'Cancelada' && (
                          <button
                            type="button"
                            onClick={() => cambiarEstadoReserva(r.id_reserva, 'Cancelada')}
                            style={{ width: 'auto', padding: '6px 10px', borderRadius: '7px', border: '1px solid #c62828', backgroundColor: '#fff', color: '#c62828', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                          >
                            ✕ Cancelar
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn-chat"
                          onClick={() =>
                            navigate(
                              `/chat/${usuario.id_usuario}?turista=${r.id_usuario}&nombre=${encodeURIComponent(
                                r.nombre_turista
                              )}`
                            )
                          }
                        >
                          💬 Chat
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      {/* Modal completo para editar todos los campos del servicio */}
      {servicioEditando && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(31, 42, 36, 0.58)',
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
              borderRadius: '18px',
              padding: '26px',
              width: '100%',
              maxWidth: '640px',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 18px 42px rgba(0, 0, 0, 0.24)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h2 style={{ margin: 0, color: '#1F4E3D', fontSize: '1.35rem' }}>
                Editar Servicio: {servicioEditando.nombre}
              </h2>
              <button
                type="button"
                onClick={cerrarModalEdicion}
                style={{
                  width: 'auto',
                  background: 'transparent',
                  border: 'none',
                  fontSize: '1.2rem',
                  cursor: 'pointer',
                  color: '#5C6660',
                  padding: '4px 8px',
                }}
              >
                ✕
              </button>
            </div>

            {errorEdicion && (
              <div
                style={{
                  backgroundColor: '#FDEDEC',
                  color: '#A93226',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  marginBottom: '14px',
                  fontSize: '0.88rem',
                  fontWeight: 600,
                }}
              >
                {errorEdicion}
              </div>
            )}

            <form onSubmit={guardarCambiosServicio} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {/* Nombre del servicio */}
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: '6px', color: '#1F2A24', fontSize: '0.9rem' }}>
                  Nombre del Servicio *
                </label>
                <input
                  type="text"
                  maxLength={150}
                  value={nombreEdit}
                  onChange={(e) => setNombreEdit(e.target.value)}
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

              {/* Categoría y Estado */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, marginBottom: '6px', color: '#1F2A24', fontSize: '0.9rem' }}>
                    Categoría *
                  </label>
                  <select
                    value={categoriaEdit}
                    onChange={(e) => setCategoriaEdit(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      border: '1px solid #D5CCC0',
                      backgroundColor: '#FFFFFF',
                      boxSizing: 'border-box',
                    }}
                  >
                    {categoriasDisponiblesModal.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontWeight: 600, marginBottom: '6px', color: '#1F2A24', fontSize: '0.9rem' }}>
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
                      boxSizing: 'border-box',
                    }}
                  >
                    <option value="Activo">Activo</option>
                    <option value="En mantenimiento">En mantenimiento</option>
                    <option value="Desactivado">Desactivado</option>
                  </select>
                </div>
              </div>

              {/* Precio y Límite de carga */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, marginBottom: '6px', color: '#1F2A24', fontSize: '0.9rem' }}>
                    Precio (MXN) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={precioEdit}
                    onChange={(e) => setPrecioEdit(e.target.value)}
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
                  <label style={{ display: 'block', fontWeight: 600, marginBottom: '6px', color: '#1F2A24', fontSize: '0.9rem' }}>
                    Límite de Carga (Personas)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={limiteCargaEdit}
                    onChange={(e) => setLimiteCargaEdit(e.target.value)}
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
              </div>

              {/* Descripción */}
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: '6px', color: '#1F2A24', fontSize: '0.9rem' }}>
                  Descripción *
                </label>
                <textarea
                  rows="3"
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

              {/* Etiquetas de Preferencias */}
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: '6px', color: '#1F2A24', fontSize: '0.9rem' }}>
                  Etiquetas de Preferencia ({etiquetasEdit.length} seleccionadas)
                </label>
                <input
                  type="text"
                  placeholder="Buscar preferencia para agregar o quitar..."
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
                          width: 'auto',
                          backgroundColor: '#1F4E3D',
                          color: '#FAF7F2',
                          border: 'none',
                          borderRadius: '20px',
                          padding: '5px 12px',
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
                          width: 'auto',
                          backgroundColor: '#FFFFFF',
                          color: '#1F2A24',
                          border: '1px solid #D5CCC0',
                          borderRadius: '20px',
                          padding: '5px 12px',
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

              {/* Fotografía del servicio */}
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: '6px', color: '#1F2A24', fontSize: '0.9rem' }}>
                  Fotografía del Servicio (opcional: selecciona una nueva para reemplazar)
                </label>
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/webp"
                  onChange={manejarImagenEdicion}
                  style={{ width: '100%' }}
                />
                {previewImagenEdit && (
                  <img
                    src={previewImagenEdit}
                    alt="Vista previa del servicio"
                    style={{
                      width: '100%',
                      maxHeight: '190px',
                      objectFit: 'cover',
                      borderRadius: '10px',
                      marginTop: '10px',
                      border: '1px solid #DDD4C4',
                    }}
                  />
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                <button
                  type="button"
                  onClick={cerrarModalEdicion}
                  style={{
                    width: 'auto',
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
                    width: 'auto',
                    padding: '10px 20px',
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