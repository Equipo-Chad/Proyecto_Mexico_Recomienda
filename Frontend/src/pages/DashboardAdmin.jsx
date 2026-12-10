import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  MapPinned,
  Flag,
  Send,
  MessageCircle,
  PauseCircle,
  Trash2,
  CheckCircle2,
  Search,
  RefreshCw,
  X,
  Compass,
  Leaf,
  Menu,
  AlertTriangle,
} from 'lucide-react';
import '../styles/DashboardLocatario.css';
import '../styles/HeaderTurista.css';

const FILTROS_ESTADO = ['Todos', 'Activo', 'Suspendido', 'Eliminado'];

const claseBadgeEstado = (estado = 'Activo') => {
  const est = String(estado).toLowerCase();
  if (est === 'suspendido' || est === 'en mantenimiento') return 'loc-pill--alerta';
  if (est === 'eliminado' || est === 'desactivado') return 'loc-pill--off';
  return 'loc-pill--ok';
};

const claseBadgeReporte = (estado = 'Pendiente') => {
  const est = String(estado).toLowerCase();
  if (est === 'atendido' || est === 'resuelto') return 'loc-pill--ok';
  if (est === 'en revisión' || est === 'en revision') return 'loc-pill--alerta';
  return 'loc-pill--off';
};

const formatearMonto = (n) =>
  Number(n || 0).toLocaleString('es-MX', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const DashboardAdmin = () => {
  const navigate = useNavigate();

  const [pestana, setPestana] = useState('servicios'); // 'servicios' | 'reportes'
  const [filtroEstado, setFiltroEstado] = useState('Todos');
  const [busqueda, setBusqueda] = useState('');
  const [menuAbierto, setMenuAbierto] = useState(false);

  // ID del usuario admin en tabla `usuario` (se intenta detectar de sesión o default 1)
  const [idAdmin, setIdAdmin] = useState(1);

  const [servicios, setServicios] = useState([]);
  const [cargandoServicios, setCargandoServicios] = useState(true);
  const [errorServicios, setErrorServicios] = useState('');

  const [reportes, setReportes] = useState([]);
  const [cargandoReportes, setCargandoReportes] = useState(true);
  const [errorReportes, setErrorReportes] = useState('');

  const [avisoToast, setAvisoToast] = useState('');

  // Modal de acción de servicio (Suspender / Eliminar / Reactivar + Mensaje al locatario)
  const [modalAccion, setModalAccion] = useState(null); // { servicio, nuevoEstado }
  const [diasSuspension, setDiasSuspension] = useState(7);
  const [motivoAccion, setMotivoAccion] = useState('');
  const [enviarAvisoChat, setEnviarAvisoChat] = useState(true);
  const [procesandoAccion, setProcesandoAccion] = useState(false);
  const [errorModalAccion, setErrorModalAccion] = useState('');

  // Modal de mensaje directo a locatario
  const [modalMensajeLocatario, setModalMensajeLocatario] = useState(null); // servicio
  const [textoMensajeLocatario, setTextoMensajeLocatario] = useState('');
  const [enviandoMensaje, setEnviandoMensaje] = useState(false);

  // Responder reporte (envía mensaje por /api/chat/enviar y marca como Atendido)
  const [respuestasPorReporte, setRespuestasPorReporte] = useState({});
  const [enviandoReporteId, setEnviandoReporteId] = useState(null);

  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem('usuario') || 'null');
      const datos = raw?.usuario || raw;
      if (datos && String(datos.rol || '').toLowerCase() === 'admin') {
        const idDetectado = Number(datos.id_usuario || datos.id);
        if (idDetectado) setIdAdmin(idDetectado);
      }
    } catch {
      // mantiene idAdmin por defecto
    }
  }, []);

  useEffect(() => {
    document.body.classList.add('con-barra-locatario');
    return () => {
      document.body.classList.remove('con-barra-locatario');
      document.body.classList.remove('barra-locatario-abierta');
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle('barra-locatario-abierta', menuAbierto);
  }, [menuAbierto]);

  const mostrarAviso = (msg) => {
    setAvisoToast(msg);
    setTimeout(() => {
      setAvisoToast((prev) => (prev === msg ? '' : prev));
    }, 4000);
  };

  const cargarServicios = useCallback(async (estadoActual = filtroEstado) => {
    setCargandoServicios(true);
    setErrorServicios('');
    try {
      const query = encodeURIComponent(estadoActual || 'Todos');
      const res = await fetch(`/api/admin/servicios?estado=${query}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setServicios(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error cargando servicios admin:', err);
      setErrorServicios('No se pudieron cargar los servicios desde el servidor.');
      setServicios([]);
    } finally {
      setCargandoServicios(false);
    }
  }, [filtroEstado]);

  const cargarReportes = useCallback(async () => {
    setCargandoReportes(true);
    setErrorReportes('');
    try {
      const res = await fetch('/api/admin/reportes');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setReportes(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error cargando reportes admin:', err);
      setErrorReportes('No se pudieron cargar los reportes.');
      setReportes([]);
    } finally {
      setCargandoReportes(false);
    }
  }, []);

  useEffect(() => {
    cargarServicios(filtroEstado);
  }, [filtroEstado, cargarServicios]);

  useEffect(() => {
    cargarReportes();
  }, [cargarReportes]);

  const serviciosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return servicios;
    return servicios.filter((s) =>
      [s.nombre, s.categoria, s.ubicacion, s.nombre_locatario, String(s.id_servicio)]
        .filter(Boolean)
        .some((campo) => String(campo).toLowerCase().includes(q))
    );
  }, [servicios, busqueda]);

  const abrirModalEstado = (servicio, nuevoEstado) => {
    setModalAccion({ servicio, nuevoEstado });
    setDiasSuspension(7);
    setMotivoAccion('');
    setEnviarAvisoChat(true);
    setErrorModalAccion('');
  };

  const enviarMensajeChat = async ({
    idTurista,
    idLocatario,
    idServicio,
    servicioNombre,
    contenido,
  }) => {
    const res = await fetch('/api/chat/enviar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id_turista: Number(idTurista || idAdmin || 1),
        id_locatario: String(idLocatario),
        id_servicio: idServicio ? Number(idServicio) : null,
        servicio_nombre: servicioNombre || null,
        remitente_rol: 'Admin',
        remitente_nombre: 'Administrador General',
        contenido: String(contenido).trim(),
      }),
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'No se pudo enviar el mensaje al chat.');
    }
  };

  const confirmarCambioEstado = async (e) => {
    e.preventDefault();
    if (!modalAccion || procesandoAccion) return;

    const { servicio, nuevoEstado } = modalAccion;
    const idSrv = servicio.id_servicio;
    const motivoLimpio =
      motivoAccion.trim() ||
      (nuevoEstado === 'Suspendido'
        ? `Revisión administrativa temporal por ${diasSuspension} día(s).`
        : nuevoEstado === 'Eliminado'
        ? 'Baja administrativa por incumplimiento de normas o reporte.'
        : 'Servicio reactivado por administración.');

    setProcesandoAccion(true);
    setErrorModalAccion('');

    try {
      const res = await fetch(`/api/admin/servicios/${idSrv}/estado`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          estado: nuevoEstado,
          dias_suspension: nuevoEstado === 'Suspendido' ? Number(diasSuspension) : null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo actualizar el estado del servicio.');
      }

      if (enviarAvisoChat && servicio.id_locatario) {
        const detalleEstado =
          nuevoEstado === 'Suspendido'
            ? `SUSPENDIDO temporalmente por ${diasSuspension} día(s)`
            : nuevoEstado === 'Eliminado'
            ? 'DADO DE BAJA (Eliminado)'
            : 'REACTIVADO (Activo)';

        await enviarMensajeChat({
          idTurista: idAdmin,
          idLocatario: servicio.id_locatario,
          idServicio: idSrv,
          servicioNombre: servicio.nombre,
          contenido: `[Aviso de Administración] Tu servicio "${servicio.nombre}" ahora está ${detalleEstado}. Motivo: ${motivoLimpio}`,
        });
      }

      setModalAccion(null);
      mostrarAviso(
        `Servicio "${servicio.nombre}" marcado como ${nuevoEstado}${
          enviarAvisoChat ? ' y locatario notificado por chat.' : '.'
        }`
      );
      await cargarServicios(filtroEstado);
    } catch (err) {
      setErrorModalAccion(err.message || 'Ocurrió un error al aplicar la acción.');
    } finally {
      setProcesandoAccion(false);
    }
  };

  const abrirModalMensajeLocatario = (servicio) => {
    setModalMensajeLocatario(servicio);
    setTextoMensajeLocatario(
      `Hola ${servicio.nombre_locatario || 'locatario'}, te escribimos desde administración respecto a tu servicio "${servicio.nombre}": `
    );
  };

  const enviarMensajeDirectoLocatario = async (e) => {
    e.preventDefault();
    if (!modalMensajeLocatario || !textoMensajeLocatario.trim() || enviandoMensaje) return;

    setEnviandoMensaje(true);
    try {
      await enviarMensajeChat({
        idTurista: idAdmin,
        idLocatario: modalMensajeLocatario.id_locatario,
        idServicio: modalMensajeLocatario.id_servicio,
        servicioNombre: modalMensajeLocatario.nombre,
        contenido: textoMensajeLocatario.trim(),
      });
      setModalMensajeLocatario(null);
      setTextoMensajeLocatario('');
      mostrarAviso('Mensaje enviado al locatario a través del chat.');
    } catch (err) {
      mostrarAviso(err.message || 'Error al enviar el mensaje.');
    } finally {
      setEnviandoMensaje(false);
    }
  };

  const responderReportePorChat = async (rep) => {
    const texto = String(respuestasPorReporte[rep.id_reporte] || '').trim();
    if (!texto || enviandoReporteId) return;

    setEnviandoReporteId(rep.id_reporte);
    try {
      await enviarMensajeChat({
        idTurista: rep.id_usuario,
        idLocatario: rep.id_locatario || `admin-${idAdmin}`,
        idServicio: rep.id_servicio,
        servicioNombre: rep.servicio_nombre || 'Reporte de plataforma',
        contenido: `[Respuesta a reporte #${rep.id_reporte} - ${rep.motivo}]: ${texto}`,
      });

      await fetch(`/api/admin/reportes/${rep.id_reporte}/estado`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: 'Atendido' }),
      });

      setRespuestasPorReporte((prev) => ({ ...prev, [rep.id_reporte]: '' }));
      mostrarAviso(`Respuesta enviada a ${rep.nombre_usuario || 'usuario'} y reporte marcado como Atendido.`);
      await cargarReportes();
    } catch (err) {
      mostrarAviso(err.message || 'No se pudo responder el reporte.');
    } finally {
      setEnviandoReporteId(null);
    }
  };

  const cambiarEstadoReporte = async (idReporte, nuevoEstado) => {
    try {
      await fetch(`/api/admin/reportes/${idReporte}/estado`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevoEstado }),
      });
      await cargarReportes();
    } catch (err) {
      console.error('Error actualizando estado de reporte:', err);
    }
  };

  const reportesPendientes = useMemo(
    () => reportes.filter((r) => String(r.estado).toLowerCase() === 'pendiente').length,
    [reportes]
  );

  return (
    <div className="loc-shell">
      <header className="loc-topbar">
        <button
          type="button"
          className="loc-hamburguesa"
          aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => setMenuAbierto((v) => !v)}
        >
          {menuAbierto ? <X size={20} /> : <Menu size={20} />}
        </button>
        <strong className="loc-topbar-titulo">
          {'🛡️ Mexico Recomienda · Superusuario'}
        </strong>
      </header>

      <div
        className={`loc-overlay ${menuAbierto ? 'loc-overlay--visible' : ''}`}
        onClick={() => setMenuAbierto(false)}
        aria-hidden="true"
      />

      <aside className={`loc-sidebar ${menuAbierto ? 'loc-sidebar--abierta' : ''}`}>
        <div className="loc-marca">
          <span className="loc-marca-icono" aria-hidden="true">
            <Leaf size={24} />
          </span>
          <div>
            <strong>Mexico Recomienda</strong>
            <small>Panel de superusuario</small>
          </div>
        </div>

        <div className="loc-perfil-card">
          <span className="loc-avatar" aria-hidden="true">
            A
          </span>
          <div className="loc-perfil-datos">
            <span className="loc-perfil-label">ROL · ADMIN</span>
            <strong>Moderación y avisos</strong>
          </div>
        </div>

        <nav className="loc-nav" aria-label="Secciones de administración">
          <span className="loc-nav-titulo">GESTIÓN</span>
          <button
            type="button"
            className={`loc-nav-item ${pestana === 'servicios' ? 'loc-nav-item--activa' : ''}`}
            onClick={() => {
              setPestana('servicios');
              setMenuAbierto(false);
            }}
          >
            <span className="loc-nav-icono" aria-hidden="true">
              <MapPinned size={16} />
            </span>
            <span>Servicios</span>
          </button>

          <button
            type="button"
            className={`loc-nav-item ${pestana === 'reportes' ? 'loc-nav-item--activa' : ''}`}
            onClick={() => {
              setPestana('reportes');
              setMenuAbierto(false);
            }}
          >
            <span className="loc-nav-icono" aria-hidden="true">
              <Flag size={16} />
            </span>
            <span>Reportes</span>
            {reportesPendientes > 0 && (
              <span className="loc-nav-cuenta">{reportesPendientes}</span>
            )}
          </button>
        </nav>

        <div className="loc-pie-sidebar">
          <button
            type="button"
            className="loc-btn-turistas"
            onClick={() => navigate('/inicio')}
          >
            <Compass size={16} aria-hidden="true" />
            Ver catálogo público
          </button>
        </div>
      </aside>

      <main className="loc-main">
        <section className="viaje-header">
          <div className="viaje-header-bg" aria-hidden="true"></div>
          <div className="viaje-header-degradado" aria-hidden="true"></div>
          <div className="viaje-header-grid" aria-hidden="true"></div>
          <div className="viaje-header-aro" aria-hidden="true"></div>
          <div className="viaje-header-brillo" aria-hidden="true"></div>

          <div className="viaje-contenido">
            <span className="viaje-eyebrow">CONTROL DE PLATAFORMA · SUPERUSUARIO</span>
            <h1 className="viaje-titulo">Panel de Administración</h1>
            <p className="viaje-subtitulo">
              Revisa servicios, suspende temporalmente o da de baja, notifica a locatarios y atiende reportes por chat.
            </p>
          </div>

          <div className="viaje-badge">
            <div className="viaje-badge-fila">
              <ShieldCheck size={28} aria-hidden="true" />
              <div>
                <small>MODO SUPERUSUARIO</small>
                <strong>Admin #{idAdmin}</strong>
              </div>
            </div>
          </div>
        </section>

        {avisoToast && (
          <div
            style={{
              marginBottom: '16px',
              padding: '12px 16px',
              borderRadius: '12px',
              background: '#ecfdf5',
              border: '1px solid #10b981',
              color: '#065f46',
              fontWeight: 600,
            }}
          >
            {avisoToast}
          </div>
        )}

        {pestana === 'servicios' && (
          <section className="loc-panel">
            <div className="loc-panel-cabecera" style={{ flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <span className="loc-panel-kicker">CATÁLOGO GENERAL</span>
                <h2>Todos los servicios ({serviciosFiltrados.length})</h2>
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                {FILTROS_ESTADO.map((est) => {
                  const activo = filtroEstado === est;
                  return (
                    <button
                      key={est}
                      type="button"
                      className={`loc-btn loc-btn--chico ${
                        activo ? 'loc-btn--primario' : 'loc-btn--contorno'
                      }`}
                      onClick={() => setFiltroEstado(est)}
                    >
                      {est}
                    </button>
                  );
                })}

                <button
                  type="button"
                  className="loc-btn loc-btn--suave loc-btn--chico"
                  onClick={() => cargarServicios(filtroEstado)}
                  title="Actualizar lista"
                >
                  <RefreshCw size={14} aria-hidden="true" /> Actualizar
                </button>
              </div>
            </div>

            <div style={{ marginBottom: '18px', position: 'relative' }}>
              <input
                type="text"
                placeholder="Buscar por nombre del servicio, locatario, categoría o ID..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px 10px 36px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                }}
              />
              <Search
                size={16}
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#64748b',
                }}
              />
            </div>

            {cargandoServicios && <p className="loc-muted">Cargando servicios...</p>}
            {!cargandoServicios && errorServicios && (
              <p className="loc-error">{errorServicios}</p>
            )}

            {!cargandoServicios && !errorServicios && serviciosFiltrados.length === 0 && (
              <p className="loc-muted">
                No hay servicios para el filtro "{filtroEstado}".
              </p>
            )}

            {!cargandoServicios && serviciosFiltrados.length > 0 && (
              <div className="loc-grid-servicios">
                {serviciosFiltrados.map((srv) => {
                  const estadoSrv = srv.estado || 'Activo';
                  return (
                    <article key={srv.id_servicio} className="loc-card">
                      <div className="loc-card-cuerpo">
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '8px',
                            marginBottom: '8px',
                          }}
                        >
                          <span className="loc-card-categoria">
                            #{srv.id_servicio} · {srv.categoria}
                          </span>
                          <span className={`loc-pill ${claseBadgeEstado(estadoSrv)}`}>
                            {estadoSrv}
                          </span>
                        </div>

                        <h3>{srv.nombre}</h3>
                        <p className="loc-card-descripcion">{srv.descripcion}</p>
                        <p className="loc-card-texto" style={{ marginTop: '8px', fontSize: '0.88rem' }}>
                          <strong>Locatario:</strong> {srv.nombre_locatario} (ID {srv.id_locatario})
                        </p>
                        <p className="loc-card-precio" style={{ marginTop: '6px' }}>
                          ${formatearMonto(srv.precio)} MXN
                        </p>
                      </div>

                      <div
                        className="loc-card-pie"
                        style={{ flexDirection: 'column', alignItems: 'stretch', gap: '8px' }}
                      >
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {estadoSrv !== 'Suspendido' && (
                            <button
                              type="button"
                              className="loc-btn loc-btn--contorno loc-btn--chico"
                              onClick={() => abrirModalEstado(srv, 'Suspendido')}
                            >
                              <PauseCircle size={14} aria-hidden="true" /> Suspender
                            </button>
                          )}

                          {estadoSrv !== 'Activo' && (
                            <button
                              type="button"
                              className="loc-btn loc-btn--primario loc-btn--chico"
                              onClick={() => abrirModalEstado(srv, 'Activo')}
                            >
                              <CheckCircle2 size={14} aria-hidden="true" /> Dar de alta
                            </button>
                          )}

                          {estadoSrv !== 'Eliminado' && (
                            <button
                              type="button"
                              className="loc-btn loc-btn--peligro loc-btn--chico"
                              onClick={() => abrirModalEstado(srv, 'Eliminado')}
                            >
                              <Trash2 size={14} aria-hidden="true" /> Dar de baja
                            </button>
                          )}
                        </div>

                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="loc-btn loc-btn--suave loc-btn--chico"
                            onClick={() => abrirModalMensajeLocatario(srv)}
                          >
                            <Send size={14} aria-hidden="true" /> Avisar por chat
                          </button>

                          <button
                            type="button"
                            className="loc-btn loc-btn--contorno loc-btn--chico"
                            onClick={() =>
                              navigate(
                                `/chat/${srv.id_locatario}?turista=${idAdmin}&nombre=${encodeURIComponent(
                                  srv.nombre_locatario || 'Locatario'
                                )}`
                              )
                            }
                          >
                            <MessageCircle size={14} aria-hidden="true" /> Abrir chat
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {pestana === 'reportes' && (
          <section className="loc-panel">
            <div className="loc-panel-cabecera">
              <div>
                <span className="loc-panel-kicker">INCIDENCIAS DE USUARIOS</span>
                <h2>Reportes recibidos ({reportes.length})</h2>
              </div>
              <button
                type="button"
                className="loc-btn loc-btn--suave loc-btn--chico"
                onClick={cargarReportes}
              >
                <RefreshCw size={14} aria-hidden="true" /> Actualizar
              </button>
            </div>

            {cargandoReportes && <p className="loc-muted">Cargando reportes...</p>}
            {!cargandoReportes && errorReportes && (
              <p className="loc-error">{errorReportes}</p>
            )}
            {!cargandoReportes && !errorReportes && reportes.length === 0 && (
              <p className="loc-muted">No hay reportes registrados por el momento.</p>
            )}

            {!cargandoReportes && reportes.length > 0 && (
              <div className="loc-lista">
                {reportes.map((rep) => (
                  <article key={rep.id_reporte} className="loc-item">
                    <div className="loc-item-cabecera">
                      <span className={`loc-pill ${claseBadgeReporte(rep.estado)}`}>
                        {rep.estado || 'Pendiente'}
                      </span>
                      <span className="loc-item-fecha">
                        Reporte #{rep.id_reporte} ·{' '}
                        {rep.createdAt
                          ? new Date(rep.createdAt).toLocaleDateString('es-MX')
                          : ''}
                      </span>
                    </div>

                    <h3>{rep.motivo}</h3>
                    <p className="loc-item-texto">{rep.descripcion}</p>
                    <p className="loc-item-texto" style={{ fontSize: '0.88rem' }}>
                      <strong>Usuario:</strong> {rep.nombre_usuario || `ID #${rep.id_usuario}`} ·{' '}
                      <strong>Servicio:</strong> {rep.servicio_nombre || `ID #${rep.id_servicio}`} (
                      {rep.estado_servicio || 'N/D'})
                    </p>

                    <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <textarea
                        rows="2"
                        placeholder="Escribe una respuesta para el usuario (se enviará por chat)..."
                        value={respuestasPorReporte[rep.id_reporte] || ''}
                        onChange={(e) =>
                          setRespuestasPorReporte((prev) => ({
                            ...prev,
                            [rep.id_reporte]: e.target.value,
                          }))
                        }
                        style={{
                          width: '100%',
                          padding: '8px 10px',
                          borderRadius: '8px',
                          border: '1px solid #cbd5e1',
                        }}
                      />

                      <div className="loc-item-acciones">
                        <button
                          type="button"
                          className="loc-btn loc-btn--primario loc-btn--chico"
                          disabled={enviandoReporteId === rep.id_reporte}
                          onClick={() => responderReportePorChat(rep)}
                        >
                          <Send size={14} aria-hidden="true" />
                          {enviandoReporteId === rep.id_reporte
                            ? 'Enviando...'
                            : 'Responder por chat y atender'}
                        </button>

                        {rep.estado !== 'Atendido' && (
                          <button
                            type="button"
                            className="loc-btn loc-btn--suave loc-btn--chico"
                            onClick={() => cambiarEstadoReporte(rep.id_reporte, 'Atendido')}
                          >
                            Marcar atendido
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        <footer className="loc-dashboard-footer">
          <span>{'🌿 México Recomienda'}</span>
          <span>Panel de superusuario · Moderación de servicios y reportes</span>
        </footer>
      </main>

      {/* Modal para Suspender / Dar de alta / Dar de baja + aviso al locatario */}
      {modalAccion &&
        createPortal(
          <div
            className="modal-edicion-backdrop"
            onClick={() => !procesandoAccion && setModalAccion(null)}
          >
            <div
              className="modal-edicion-card"
              role="dialog"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-edicion-header">
                <h2>
                  {modalAccion.nuevoEstado === 'Suspendido' && 'Suspender servicio temporalmente'}
                  {modalAccion.nuevoEstado === 'Eliminado' && 'Dar de baja servicio'}
                  {modalAccion.nuevoEstado === 'Activo' && 'Dar de alta servicio'}
                </h2>
                <button
                  type="button"
                  className="btn-cerrar-edicion"
                  onClick={() => !procesandoAccion && setModalAccion(null)}
                >
                  <X size={20} aria-hidden="true" />
                </button>
              </div>

              {errorModalAccion && (
                <div className="modal-edicion-error">{errorModalAccion}</div>
              )}

              <form onSubmit={confirmarCambioEstado} className="modal-edicion-form">
                <p style={{ margin: 0, fontSize: '0.92rem' }}>
                  <strong>Servicio:</strong> {modalAccion.servicio.nombre} (Locatario:{' '}
                  {modalAccion.servicio.nombre_locatario})
                </p>

                {modalAccion.nuevoEstado === 'Suspendido' && (
                  <div>
                    <label>Duración de la suspensión (días)</label>
                    <input
                      type="number"
                      min="1"
                      max="365"
                      value={diasSuspension}
                      onChange={(e) => setDiasSuspension(e.target.value)}
                      required
                    />
                  </div>
                )}

                <div>
                  <label>Motivo o explicación para el locatario</label>
                  <textarea
                    rows="3"
                    placeholder="Explica el motivo de la suspensión, baja o reactivación..."
                    value={motivoAccion}
                    onChange={(e) => setMotivoAccion(e.target.value)}
                  />
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={enviarAvisoChat}
                    onChange={(e) => setEnviarAvisoChat(e.target.checked)}
                  />
                  Enviar este aviso al locatario por el chat del sistema
                </label>

                <div className="modal-edicion-footer">
                  <button
                    type="button"
                    className="btn-cancelar-modal"
                    disabled={procesandoAccion}
                    onClick={() => setModalAccion(null)}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="btn-guardar-modal"
                    disabled={procesandoAccion}
                  >
                    {procesandoAccion ? 'Aplicando...' : 'Confirmar acción'}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

      {/* Modal para enviar mensaje directo al locatario */}
      {modalMensajeLocatario &&
        createPortal(
          <div
            className="modal-edicion-backdrop"
            onClick={() => !enviandoMensaje && setModalMensajeLocatario(null)}
          >
            <div
              className="modal-edicion-card"
              role="dialog"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-edicion-header">
                <h2>Mensaje a {modalMensajeLocatario.nombre_locatario}</h2>
                <button
                  type="button"
                  className="btn-cerrar-edicion"
                  onClick={() => !enviandoMensaje && setModalMensajeLocatario(null)}
                >
                  <X size={20} aria-hidden="true" />
                </button>
              </div>

              <form onSubmit={enviarMensajeDirectoLocatario} className="modal-edicion-form">
                <div>
                  <label>Servicio relacionado: {modalMensajeLocatario.nombre}</label>
                  <textarea
                    rows="4"
                    value={textoMensajeLocatario}
                    onChange={(e) => setTextoMensajeLocatario(e.target.value)}
                    required
                  />
                </div>

                <div className="modal-edicion-footer">
                  <button
                    type="button"
                    className="btn-cancelar-modal"
                    disabled={enviandoMensaje}
                    onClick={() => setModalMensajeLocatario(null)}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="btn-guardar-modal"
                    disabled={enviandoMensaje}
                  >
                    {enviandoMensaje ? 'Enviando...' : 'Enviar mensaje'}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default DashboardAdmin;