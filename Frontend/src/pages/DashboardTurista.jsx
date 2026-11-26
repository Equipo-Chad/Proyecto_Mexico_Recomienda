import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/DashboardTurista.css';

const DashboardTurista = () => {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState({ id_usuario: 1, nombre: 'Turista', rol: 'Turista', intereses: [] });
  const [conversaciones, setConversaciones] = useState([]);
  const [cargandoChats, setCargandoChats] = useState(true);

  useEffect(() => {
    const sesionGuardada = localStorage.getItem('usuario');
    let usuarioActivo = { id_usuario: 1, nombre: 'Turista', rol: 'Turista' };

    if (sesionGuardada) {
      try {
        const parsed = JSON.parse(sesionGuardada);
        const datos = parsed?.usuario || parsed;
        if (datos && datos.nombre) {
          usuarioActivo = {
            ...datos,
            id_usuario: datos.id_usuario || datos.id || 1,
          };
          setUsuario(usuarioActivo);
        }
      } catch (e) {
        console.error('Error leyendo sesión del turista:', e);
      }
    }

    fetch(`/api/chat/turista/${usuarioActivo.id_usuario}`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setConversaciones(Array.isArray(data) ? data : []))
      .catch(() => setConversaciones([]))
      .finally(() => setCargandoChats(false));
  }, []);

  const [reservas, setReservas] = useState([]);
  const [cargandoReservas, setCargandoReservas] = useState(true);

  useEffect(() => {
    const idAct = usuario?.id_usuario || usuario?.id || 1;
    setCargandoReservas(true);
    fetch(`/api/reservas/turista/${idAct}`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setReservas(Array.isArray(data) ? data : []))
      .catch(() => setReservas([]))
      .finally(() => setCargandoReservas(false));
  }, [usuario?.id_usuario, usuario?.id]);

  const volverAlInicio = () => {
    navigate('/inicio');
  };

  return (
    <div className="turista-dashboard">
      {/* Barra superior unificada con la Página Principal */}
      <nav className="turista-navbar">
        <div className="turista-logo">
          <Link to="/inicio">
            <span className="turista-logo-icono">🌿</span>
            <div>
              <strong>Mexico Recomienda</strong>
              <small>Alianza Turismo Komuni</small>
            </div>
          </Link>
        </div>

        <div className="turista-perfil">
          <span className="turista-rol">Panel de Turista</span>

          <div className="turista-usuario-info">
            <span className="turista-icono">👤</span>
            <div>
              <p className="turista-nombre">{usuario.nombre}</p>
              <p className="turista-estado">🟢 Sesión Activa</p>
            </div>
          </div>

          <div className="turista-nav-acciones">
            <Link to="/" className="turista-btn-principal">
              🏛️ Página Principal
            </Link>
            <button type="button" onClick={volverAlInicio} className="turista-btn-salir">
              ← Volver al Inicio
            </button>
          </div>
        </div>
      </nav>

      {/* Contenido Principal */}
      <main className="turista-main">
        {/* Fila 1: Panel Principal de 3 Columnas */}
        <div className="turista-grid">
          {/* COLUMNA 1: Mis Preferencias */}
          <section className="turista-tarjeta">
            <h2>Mis Preferencias</h2>
            <p className="subtitulo-tarjeta">Gustos activos usados para personalizar tus recomendaciones:</p>

            {Array.isArray(usuario.intereses) && usuario.intereses.length > 0 ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
                {usuario.intereses.map((tag) => (
                  <span
                    key={tag}
                    style={{
                      backgroundColor: '#e8f5e9',
                      color: '#1b5e20',
                      border: '1px solid #a5d6a7',
                      padding: '6px 12px',
                      borderRadius: '20px',
                      fontSize: '0.84rem',
                      fontWeight: 600,
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => navigate('/preferencias')}
              style={{
                width: '100%',
                padding: '9px 14px',
                marginBottom: '14px',
                borderRadius: '10px',
                border: '1px solid #1F4E3D',
                backgroundColor: '#F4FAF7',
                color: '#1F4E3D',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              ✏️ Actualizar mis preferencias
            </button>

            <div className="lista-preferencias">
              <div className="item-preferencia">
                <div className="pref-header">
                  <span className="pref-icono">🍲</span>
                  <h3>Gastronomía Tradicional</h3>
                </div>
                <span className="badge-prioridad badge-alta">Prioridad: Alta</span>
                <p>Cocinas tradicionales, mole y mercados locales.</p>
              </div>

              <div className="item-preferencia">
                <div className="pref-header">
                  <span className="pref-icono">🏕️</span>
                  <h3>Senderismo y Naturaleza</h3>
                </div>
                <span className="badge-prioridad badge-media">Prioridad: Media</span>
                <p>Rutas eco-amigables con guías comunitarios.</p>
              </div>

              <div className="item-preferencia">
                <div className="pref-header">
                  <span className="pref-icono">🏺</span>
                  <h3>Artesanías Locales</h3>
                </div>
                <span className="badge-prioridad badge-alta">Prioridad: Alta</span>
                <p>Talleres vivenciales de alfarería y textiles.</p>
              </div>
            </div>
          </section>

          {/* COLUMNA 2: Configuración de Viaje */}
          <section className="turista-tarjeta tarjeta-central">
            <h2>Configuración de Viaje</h2>

            <form className="form-viaje">
              <div className="form-grupo">
                <label>📍 Destino y Ubicación</label>
                <input type="text" defaultValue="Ciudad de México y alrededores" />
              </div>

              <div className="form-fila">
                <div className="form-grupo">
                  <label>📅 Fecha Inicio</label>
                  <input type="date" defaultValue="2026-11-10" />
                </div>
                <div className="form-grupo">
                  <label>📅 Fecha Fin</label>
                  <input type="date" defaultValue="2026-11-12" />
                </div>
              </div>

              <div className="form-grupo grupo-presupuesto">
                <label>💲 Presupuesto Máximo:</label>
                <h3 className="monto-destacado">$4,500 MXN</h3>
                <input type="range" min="1000" max="10000" step="500" defaultValue="4500" className="slider-presupuesto" />
              </div>

              <button type="button" className="btn-generar-ia">
                ✨ GENERAR ITINERARIOS
              </button>
            </form>
          </section>

          {/* COLUMNA 3: Itinerarios Sugeridos */}
          <section className="turista-tarjeta">
            <h2>Itinerarios Sugeridos (IA)</h2>

            <div className="lista-itinerarios">
              <div className="item-itinerario">
                <div className="iti-header">
                  <h3>EXPLORACIÓN CULTURAL Y GASTRONÓMICA: CDMX - PUEBLA</h3>
                  <span className="badge-eco">🌿 92.5% Eco</span>
                </div>
                <p>Tours gastronómicos directos con cocineras tradicionales y senderismo regulado.</p>
                <div className="iti-footer">
                  <div className="iti-datos">
                    <span className="iti-duracion">⏳ 3 Días</span>
                    <span className="iti-precio">$3,800 MXN</span>
                  </div>
                  <button type="button" className="btn-reservar">✔ Reservar</button>
                </div>
              </div>

              <div className="item-itinerario">
                <div className="iti-header">
                  <h3>AVENTURA NATURAL Y ARTESANAL: VALLE DE BRAVO</h3>
                  <span className="badge-eco">🌿 95% Eco</span>
                </div>
                <p>Hospedaje ecológico en cooperativa local y talleres de alfarería.</p>
                <div className="iti-footer">
                  <div className="iti-datos">
                    <span className="iti-duracion">⏳ 2 Días</span>
                    <span className="iti-precio">$2,900 MXN</span>
                  </div>
                  <button type="button" className="btn-reservar">✔ Reservar</button>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Fila 2: Mis Reservas reales */}
        <section className="turista-tarjeta" style={{ marginTop: '25px' }}>
          <h2>📅 Mis Reservas ({reservas.length})</h2>
          <p className="subtitulo-tarjeta">
            Aquí puedes consultar tus reservaciones confirmadas o pendientes y el detalle del servicio.
          </p>

          {cargandoReservas ? (
            <p style={{ color: '#666', fontSize: '0.9rem' }}>Cargando tus reservas...</p>
          ) : reservas.length === 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', padding: '14px', backgroundColor: '#fafafa', borderRadius: '10px', border: '1px solid #eaeaea' }}>
              <p style={{ margin: 0, color: '#666', fontSize: '0.92rem' }}>
                Aún no tienes reservas registradas.
              </p>
              <button
                type="button"
                onClick={() => navigate('/inicio')}
                style={{ width: 'auto', padding: '9px 16px', backgroundColor: '#1F4E3D', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '0.88rem' }}
              >
                Buscar experiencias
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px', marginTop: '12px' }}>
              {reservas.map((resv) => (
                <div
                  key={resv.id_reserva}
                  style={{
                    padding: '16px',
                    borderRadius: '12px',
                    border: '1px solid #e0e0e0',
                    backgroundColor: '#fafafa',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '10px'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                      <span
                        style={{
                          fontSize: '12px',
                          fontWeight: 'bold',
                          padding: '3px 9px',
                          borderRadius: '12px',
                          backgroundColor: resv.estado === 'Cancelada' ? '#fdecea' : resv.estado === 'Pendiente' ? '#fff8e1' : '#e8f5e9',
                          color: resv.estado === 'Cancelada' ? '#b71c1c' : resv.estado === 'Pendiente' ? '#8d6e00' : '#1b5e20'
                        }}
                      >
                        {resv.estado}
                      </span>
                      <span style={{ fontSize: '12px', color: '#666' }}>
                        {resv.fecha_actividad ? new Date(resv.fecha_actividad).toLocaleDateString('es-MX') : 'Fecha por confirmar'}
                      </span>
                    </div>

                    <h3 style={{ margin: '10px 0 4px 0', fontSize: '16px', color: '#1F2A24' }}>
                      {resv.servicio_nombre}
                    </h3>
                    <p style={{ margin: '0 0 4px 0', fontSize: '13px', color: '#5C6660' }}>
                      Locatario: <strong>{resv.nombre_locatario}</strong> · {resv.categoria}
                    </p>
                    <p style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#1F4E3D' }}>
                      Total: ${Number(resv.monto_total || 0).toFixed(2)} MXN
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    {resv.id_servicio && (
                      <button
                        type="button"
                        onClick={() => navigate(`/servicio/${resv.id_servicio}`)}
                        style={{ flex: 1, width: 'auto', padding: '8px 12px', backgroundColor: '#1F4E3D', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '12.5px' }}
                      >
                        Ver Servicio
                      </button>
                    )}
                    {resv.id_locatario && (
                      <button
                        type="button"
                        onClick={() => navigate(`/chat/${resv.id_locatario}?locatarioNombre=${encodeURIComponent(resv.nombre_locatario)}${resv.id_servicio ? `&servicioId=${encodeURIComponent(resv.id_servicio)}` : ''}&servicioNombre=${encodeURIComponent(resv.servicio_nombre)}`)}
                        style={{ flex: 1, width: 'auto', padding: '8px 12px', backgroundColor: '#2980b9', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '12.5px' }}
                      >
                        💬 Chat
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Fila 2: Conversaciones guardadas con el servicio donde se iniciaron */}
        <section className="turista-tarjeta" style={{ marginTop: '25px' }}>
          <h2>💬 Mis Conversaciones con Locatarios ({conversaciones.length})</h2>
          <p className="subtitulo-tarjeta">
            Aquí se guardan los servicios donde has iniciado una conversación para que puedas continuarla en cualquier momento.
          </p>

          {cargandoChats ? (
            <p style={{ color: '#666', fontSize: '0.9rem' }}>Cargando tus conversaciones...</p>
          ) : conversaciones.length === 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', padding: '14px', backgroundColor: '#fafafa', borderRadius: '10px', border: '1px solid #eaeaea' }}>
              <p style={{ margin: 0, color: '#666', fontSize: '0.92rem' }}>
                Aún no has iniciado conversaciones desde ningún servicio.
              </p>
              <button
                type="button"
                onClick={() => navigate('/inicio')}
                style={{ width: 'auto', padding: '9px 16px', backgroundColor: '#1F4E3D', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '0.88rem' }}
              >
                Explorar experiencias
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: '18px', marginTop: '12px' }}>
              {conversaciones.map((conv) => (
                <div
                  key={`${conv.id_locatario}-${conv.id_servicio || 'chat'}`}
                  style={{
                    padding: '18px',
                    borderRadius: '12px',
                    border: '1px solid #e0e0e0',
                    backgroundColor: '#fafafa',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '12px'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '12px', color: '#1F4E3D', fontWeight: 'bold', backgroundColor: '#e8f5e9', padding: '3px 9px', borderRadius: '12px' }}>
                        🌿 Servicio consultado
                      </span>
                      {conv.fecha && (
                        <span style={{ fontSize: '11px', color: '#7f8c8d' }}>
                          {new Date(conv.fecha).toLocaleDateString('es-MX')}
                        </span>
                      )}
                    </div>

                    <h3 style={{ margin: '10px 0 4px 0', fontSize: '16px', color: '#1F2A24' }}>
                      {conv.servicio_nombre}
                    </h3>
                    <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: '#5C6660' }}>
                      Locatario: <strong>{conv.nombre_locatario}</strong>
                    </p>
                    <p style={{ margin: 0, fontSize: '13px', color: '#333', backgroundColor: '#ffffff', padding: '8px 10px', borderRadius: '8px', border: '1px solid #ececec' }}>
                      “{conv.ultimo_mensaje}”
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    {conv.id_servicio && (
                      <button
                        type="button"
                        onClick={() => navigate(`/servicio/${conv.id_servicio}`)}
                        style={{ flex: 1, width: 'auto', padding: '9px 12px', backgroundColor: '#1F4E3D', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}
                      >
                        Ver Servicio
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          `/chat/${conv.id_locatario}?locatarioNombre=${encodeURIComponent(
                            conv.nombre_locatario
                          )}${conv.id_servicio ? `&servicioId=${encodeURIComponent(conv.id_servicio)}` : ''
                          }&servicioNombre=${encodeURIComponent(conv.servicio_nombre)}`
                        )
                      }
                      style={{ flex: 1, width: 'auto', padding: '9px 12px', backgroundColor: '#2980b9', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}
                    >
                      💬 Continuar Chat
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default DashboardTurista;