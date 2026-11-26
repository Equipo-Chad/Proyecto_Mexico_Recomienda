import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/DashboardTurista.css';

export default function MisMensajes() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState({ id_usuario: 1, nombre: 'Turista' });
  const [conversaciones, setConversaciones] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let idAct = 1;
    const sesionGuardada = localStorage.getItem('usuario');
    if (sesionGuardada) {
      try {
        const parsed = JSON.parse(sesionGuardada);
        const datos = parsed?.usuario || parsed;
        if (datos && datos.nombre) {
          idAct = datos.id_usuario || datos.id || 1;
          setUsuario({ ...datos, id_usuario: idAct });
        }
      } catch (e) {
        console.error('Error leyendo sesión:', e);
      }
    }

    setCargando(true);
    fetch(`/api/chat/turista/${idAct}`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setConversaciones(Array.isArray(data) ? data : []))
      .catch(() => setConversaciones([]))
      .finally(() => setCargando(false));
  }, []);

  return (
    <div className="turista-dashboard">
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
          <span className="turista-rol">{usuario.nombre}</span>
          <div className="turista-nav-acciones">
            <Link to="/turista" className="turista-btn-principal">
              Mi Panel
            </Link>
            <button
              type="button"
              onClick={() => navigate('/inicio')}
              className="turista-btn-salir"
            >
              ← Volver al Inicio
            </button>
          </div>
        </div>
      </nav>

      <main className="turista-main">
        <section className="turista-tarjeta">
          <h2>💬 Mis Conversaciones con Locatarios ({conversaciones.length})</h2>
          <p className="subtitulo-tarjeta">
            Aquí se guardan los servicios donde has iniciado una conversación para que puedas continuarla en cualquier momento.
          </p>

          {cargando ? (
            <p style={{ color: '#666', fontSize: '0.9rem' }}>Cargando tus conversaciones...</p>
          ) : conversaciones.length === 0 ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
                padding: '16px',
                backgroundColor: '#fafafa',
                borderRadius: '10px',
                border: '1px solid #eaeaea',
              }}
            >
              <p style={{ margin: 0, color: '#666', fontSize: '0.92rem' }}>
                Aún no has iniciado conversaciones desde ningún servicio.
              </p>
              <button
                type="button"
                onClick={() => navigate('/inicio')}
                style={{
                  width: 'auto',
                  padding: '9px 16px',
                  backgroundColor: '#1F4E3D',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '0.88rem',
                }}
              >
                Explorar experiencias
              </button>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
                gap: '18px',
                marginTop: '14px',
              }}
            >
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
                    gap: '12px',
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '12px',
                          color: '#1F4E3D',
                          fontWeight: 'bold',
                          backgroundColor: '#e8f5e9',
                          padding: '3px 9px',
                          borderRadius: '12px',
                        }}
                      >
                        🌿 Servicio consultado
                      </span>
                      {conv.fecha && (
                        <span style={{ fontSize: '11px', color: '#7f8c8d' }}>
                          {new Date(conv.fecha).toLocaleDateString('es-MX')}
                        </span>
                      )}
                    </div>

                    <h3
                      style={{
                        margin: '10px 0 4px 0',
                        fontSize: '16px',
                        color: '#1F2A24',
                      }}
                    >
                      {conv.servicio_nombre}
                    </h3>
                    <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: '#5C6660' }}>
                      Locatario: <strong>{conv.nombre_locatario}</strong>
                    </p>
                    <p
                      style={{
                        margin: 0,
                        fontSize: '13px',
                        color: '#333',
                        backgroundColor: '#ffffff',
                        padding: '8px 10px',
                        borderRadius: '8px',
                        border: '1px solid #ececec',
                      }}
                    >
                      “{conv.ultimo_mensaje}”
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    {conv.id_servicio && (
                      <button
                        type="button"
                        onClick={() => navigate(`/servicio/${conv.id_servicio}`)}
                        style={{
                          flex: 1,
                          width: 'auto',
                          padding: '9px 12px',
                          backgroundColor: '#1F4E3D',
                          color: 'white',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontWeight: 'bold',
                          fontSize: '13px',
                        }}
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
                          )}${
                            conv.id_servicio
                              ? `&servicioId=${encodeURIComponent(conv.id_servicio)}`
                              : ''
                          }&servicioNombre=${encodeURIComponent(conv.servicio_nombre)}`
                        )
                      }
                      style={{
                        flex: 1,
                        width: 'auto',
                        padding: '9px 12px',
                        backgroundColor: '#2980b9',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        fontSize: '13px',
                      }}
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
}