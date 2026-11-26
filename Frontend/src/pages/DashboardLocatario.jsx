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
    nombre: 'Locatario',
    reputacion: '4.8',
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
            reputacion: datos.reputacion || prev.reputacion,
          }));
        }
      } catch (e) {
        console.error('Error leyendo sesión del locatario:', e);
      }
    }
  }, []);

  useEffect(() => {
    const idLocatario =
      usuario?.id_usuario || usuario?.usuario?.id_usuario || usuario?.id;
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
        const lista = Array.isArray(data) ? data : data.servicios || [];
        setServicios(lista);

        fetch(`/api/chat/locatario/${idLocatario}`)
          .then((r) => (r.ok ? r.json() : []))
          .then((chats) => setConversaciones(Array.isArray(chats) ? chats : []))
          .catch(() => setConversaciones([]));
      } catch (err) {
        console.warn('Error al cargar servicios:', err);
        setErrorServicios(
          'No se pudieron cargar los servicios desde la base de datos.'
        );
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
        body: JSON.stringify({ estado: nuevoEstado }),
      });
      if (!res.ok) return;
      setReservas((prev) =>
        prev.map((r) =>
          r.id_reserva === idReserva ? { ...r, estado: nuevoEstado } : r
        )
      );
    } catch (err) {
      console.error('Error actualizando reserva:', err);
    }
  };

  useEffect(() => {
    const idLoc =
      usuario?.id_usuario || usuario?.usuario?.id_usuario || usuario?.id;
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
    if (
      cat.includes('recorrido') ||
      cat.includes('guia') ||
      cat.includes('aventura')
    )
      return '🌿';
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
    setPrecioEdit(
      srv.precio !== undefined && srv.precio !== null ? String(srv.precio) : ''
    );
    setLimiteCargaEdit(
      srv.limite_carga !== undefined && srv.limite_carga !== null
        ? String(srv.limite_carga)
        : '15'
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
      setErrorEdicion(
        'Selecciona un archivo de imagen válido (JPG, PNG o WEBP).'
      );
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
        normalizarTexto(item.id).includes(q) ||
        normalizarTexto(item.nivel).includes(q) ||
        (item.palabrasClave || []).some((kw) => normalizarTexto(kw).includes(q))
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
      formData.append(
        'limite_carga',
        String(limiteCargaEdit === '' ? 15 : Number(limiteCargaEdit))
      );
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
        throw new Error(
          data.error || 'No se pudieron guardar los cambios del servicio.'
        );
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
      <nav className="dash-navbar">
        <div className="dash-nav-acciones">
          <button
            type="button"
            onClick={volverAlInicio}
            className="dash-btn-salir"
          >
            ← Volver al Inicio
          </button>
          <Link to="/" className="dash-btn-principal">
            🏛️ Página Principal
          </Link>
        </div>

        <div className="dash-perfil">
          <span className="dash-rol">👤 Panel Locatario</span>
          <span className="dash-reputacion">⭐ {usuario.reputacion}/5</span>
        </div>

        <div className="dash-logo">
          <Link to="/inicio">
            <span className="dash-logo-icono">🌿</span>
            <div>
              <strong>Mexico Recomienda</strong>
              <small>Alianza Turismo Komuni</small>
            </div>
          </Link>
        </div>
      </nav>

      <main className="dash-main">
        <div className="dash-saludo">
          <h1>¡Hola, {usuario.nombre}!</h1>
        </div>

        <div className="dash-grid">
          <div className="dash-col-principal">
            <section className="dash-tarjeta">
              <div className="dash-tarjeta-header">
                <h2>Mis Servicios ({servicios.length})</h2>
                <button
                  type="button"
                  className="btn-nuevo-servicio"
                  onClick={() => navigate('/nuevo-servicio')}
                >
                  + Añadir Servicio
                </button>
              </div>

              {cargandoServicios && (
                <p className="dash-texto-muted">
                  Cargando servicios registrados...
                </p>
              )}

              {!cargandoServicios && errorServicios && (
                <p className="dash-texto-error">{errorServicios}</p>
              )}

              {!cargandoServicios && !errorServicios && servicios.length === 0 && (
                <p className="dash-texto-muted">
                  Aún no hay servicios registrados. Usa el botón{' '}
                  <strong>+ Añadir Servicio</strong> para crear el primero.
                </p>
              )}

              {!cargandoServicios && servicios.length > 0 && (
                <div className="lista-servicios">
                  {servicios.map((srv) => {
                    const idKey = srv.id_servicio || srv.id;
                    const limite = srv.limite_carga ?? 15;
                    const estadoActual = srv.estado || 'Activo';
                    const etiquetasActuales = parsearEtiquetasServicio(
                      srv.etiquetas
                    );

                    return (
                      <div key={idKey} className="item-servicio">
                        <div className="item-icono">
                          {obtenerIconoCategoria(srv.categoria)}
                        </div>
                        <div className="item-info">
                          <h3>{srv.nombre}</h3>
                          <p>{srv.descripcion}</p>
                          <p className="item-meta">
                            {srv.categoria} ·{' '}
                            <strong>${Number(srv.precio).toFixed(2)} MXN</strong>{' '}
                            · Cupo máx: {limite} pax
                          </p>
                          {etiquetasActuales.length > 0 && (
                            <div className="item-tags">
                              {etiquetasActuales.map((tag) => (
                                <span key={tag} className="chip-tag-locatario">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="item-acciones-estado">
                          <span
                            className={`etiqueta-estado ${obtenerClaseEstado(
                              estadoActual
                            )}`}
                          >
                            {estadoActual}
                          </span>
                          <button
                            type="button"
                            onClick={() => abrirModalEdicion(srv)}
                            className="btn-editar-servicio"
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
            <section className="dash-tarjeta">
              <h2>Mensajes de Turistas ({conversaciones.length})</h2>
              {conversaciones.length === 0 ? (
                <p className="dash-texto-muted">
                  Aún no tienes mensajes de turistas.
                </p>
              ) : (
                <div className="lista-reservas">
                  {conversaciones.map((conv) => (
                    <div key={conv.id_turista} className="item-reserva">
                      <div className="reserva-header">
                        <span className="reserva-status">Mensaje</span>
                        <span className="reserva-fecha">
                          {conv.fecha
                            ? new Date(conv.fecha).toLocaleDateString('es-MX')
                            : 'Nuevo'}
                        </span>
                      </div>
                      <h3>{conv.nombre_turista}</h3>
                      <p className="reserva-mensaje">“{conv.ultimo_mensaje}”</p>
                      <button
                        type="button"
                        className="btn-chat"
                        onClick={() =>
                          navigate(
                            `/chat/${usuario.id_usuario}?turista=${
                              conv.id_turista
                            }&nombre=${encodeURIComponent(conv.nombre_turista)}`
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
                <p className="dash-texto-muted">Cargando reservas...</p>
              ) : reservas.length === 0 ? (
                <p className="dash-texto-muted">
                  Aún no tienes reservas en tus servicios.
                </p>
              ) : (
                <div className="lista-reservas">
                  {reservas.map((r) => (
                    <div key={r.id_reserva} className="item-reserva">
                      <div className="reserva-header">
                        <span className="reserva-status">{r.estado}</span>
                        <span className="reserva-fecha">
                          {r.fecha_actividad
                            ? new Date(r.fecha_actividad).toLocaleDateString(
                                'es-MX'
                              )
                            : 'Sin fecha'}
                        </span>
                      </div>
                      <h3>{r.nombre_turista}</h3>
                      <p className="reserva-detalle">
                        <strong>{r.servicio_nombre}</strong> · $
                        {Number(r.monto_total || 0).toFixed(2)} MXN
                      </p>
                      <div className="reserva-botones">
                        {r.estado !== 'Confirmada' && (
                          <button
                            type="button"
                            onClick={() =>
                              cambiarEstadoReserva(r.id_reserva, 'Confirmada')
                            }
                            className="btn-confirmar-reserva"
                          >
                            ✓ Confirmar
                          </button>
                        )}
                        {r.estado !== 'Cancelada' && (
                          <button
                            type="button"
                            onClick={() =>
                              cambiarEstadoReserva(r.id_reserva, 'Cancelada')
                            }
                            className="btn-cancelar-reserva"
                          >
                            ✕ Cancelar
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn-chat"
                          onClick={() =>
                            navigate(
                              `/chat/${usuario.id_usuario}?turista=${
                                r.id_usuario
                              }&nombre=${encodeURIComponent(r.nombre_turista)}`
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
        <div className="modal-edicion-overlay">
          <div className="modal-edicion-card">
            <div className="modal-edicion-header">
              <h2>Editar Servicio: {servicioEditando.nombre}</h2>
              <button
                type="button"
                onClick={cerrarModalEdicion}
                className="btn-cerrar-edicion"
              >
                ✕
              </button>
            </div>

            {errorEdicion && (
              <div className="modal-edicion-error">{errorEdicion}</div>
            )}

            <form onSubmit={guardarCambiosServicio} className="modal-edicion-form">
              <div>
                <label>Nombre del Servicio *</label>
                <input
                  type="text"
                  maxLength={150}
                  value={nombreEdit}
                  onChange={(e) => setNombreEdit(e.target.value)}
                  required
                />
              </div>

              <div className="modal-edicion-grid2">
                <div>
                  <label>Categoría *</label>
                  <select
                    value={categoriaEdit}
                    onChange={(e) => setCategoriaEdit(e.target.value)}
                    required
                  >
                    {categoriasDisponiblesModal.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label>Estado del Servicio</label>
                  <select
                    value={estadoEdit}
                    onChange={(e) => setEstadoEdit(e.target.value)}
                  >
                    <option value="Activo">Activo</option>
                    <option value="En mantenimiento">En mantenimiento</option>
                    <option value="Desactivado">Desactivado</option>
                  </select>
                </div>
              </div>

              <div className="modal-edicion-grid2">
                <div>
                  <label>Precio (MXN) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={precioEdit}
                    onChange={(e) => setPrecioEdit(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label>Límite de Carga (Personas)</label>
                  <input
                    type="number"
                    min="1"
                    value={limiteCargaEdit}
                    onChange={(e) => setLimiteCargaEdit(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label>Descripción *</label>
                <textarea
                  rows="3"
                  value={descripcionEdit}
                  onChange={(e) => setDescripcionEdit(e.target.value)}
                  required
                />
              </div>

              <div>
                <label>
                  Etiquetas de Preferencia ({etiquetasEdit.length} seleccionadas)
                </label>
                <input
                  type="text"
                  placeholder="Buscar preferencia para agregar o quitar..."
                  value={busquedaEtiquetaEdit}
                  onChange={(e) => setBusquedaEtiquetaEdit(e.target.value)}
                />

                {etiquetasEdit.length > 0 && (
                  <div className="modal-tags-seleccionadas">
                    {etiquetasEdit.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => quitarEtiquetaEdicion(tag)}
                        className="chip-tag-activa"
                      >
                        {tag} ✕
                      </button>
                    ))}
                  </div>
                )}

                <div className="modal-tags-opciones">
                  {opcionesEtiquetaFiltradas.map((item) => {
                    const valorCompleto = `${item.emoji} ${item.etiqueta}`;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => agregarEtiquetaEdicion(valorCompleto)}
                        className="chip-tag-opcion"
                      >
                        + {valorCompleto}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label>
                  Fotografía del Servicio (opcional: selecciona una nueva para
                  reemplazar)
                </label>
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/webp"
                  onChange={manejarImagenEdicion}
                />
                {previewImagenEdit && (
                  <img
                    src={previewImagenEdit}
                    alt="Vista previa del servicio"
                    className="modal-preview-img"
                  />
                )}
              </div>

              <div className="modal-edicion-footer">
                <button
                  type="button"
                  onClick={cerrarModalEdicion}
                  className="btn-cancelar-modal"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={guardandoEdicion}
                  className="btn-guardar-modal"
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