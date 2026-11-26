import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/DashboardTurista.css';

const DashboardTurista = () => {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState({
    id_usuario: 1,
    nombre: 'Turista',
    rol: 'Turista',
    intereses: [],
  });

  useEffect(() => {
    const sesionGuardada = localStorage.getItem('usuario');
    if (!sesionGuardada) return;

    try {
      const parsed = JSON.parse(sesionGuardada);
      const datos = parsed?.usuario || parsed;
      if (datos && datos.nombre) {
        setUsuario({
          ...datos,
          id_usuario: datos.id_usuario || datos.id || 1,
          intereses: Array.isArray(datos.intereses) ? datos.intereses : [],
        });
      }
    } catch (e) {
      console.error('Error leyendo sesión del turista:', e);
    }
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
          <span className="turista-rol">Panel de Turista</span>

          <div className="turista-usuario-info">
            <span className="turista-icono">👤</span>
            <div>
              <p className="turista-nombre">{usuario.nombre}</p>
              <p className="turista-estado">🟢 Sesión Activa</p>
            </div>
          </div>

          <div className="turista-nav-acciones">
            <Link to="/mis-reservas" className="turista-btn-principal">
              📅 Mis Reservas
            </Link>
            <Link to="/mis-mensajes" className="turista-btn-principal">
              💬 Mensajes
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
        <div className="turista-grid">
          {/* COLUMNA 1: Mis Preferencias */}
          <section className="turista-tarjeta">
            <h2>Mis Preferencias</h2>
            <p className="subtitulo-tarjeta">
              Gustos activos usados para personalizar tus recomendaciones:
            </p>

            {Array.isArray(usuario.intereses) && usuario.intereses.length > 0 ? (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '8px',
                  marginBottom: '14px',
                }}
              >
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

          {/* COLUMNA 2: Historial e Itinerarios */}
          <section className="turista-tarjeta" style={{ gridColumn: 'span 2' }}>
            <h2>🗺️ Historial e Itinerarios</h2>
            <p className="subtitulo-tarjeta">
              Consulta tus rutas e itinerarios guardados o explora nuevas experiencias.
            </p>

            <div className="lista-itinerarios">
              <div className="item-itinerario">
                <div className="iti-header">
                  <h3>EXPLORACIÓN CULTURAL Y GASTRONÓMICA: CDMX - PUEBLA</h3>
                  <span className="badge-eco">🌿 92.5% Eco</span>
                </div>
                <p>
                  Tours gastronómicos directos con cocineras tradicionales y senderismo regulado.
                </p>
                <div className="iti-footer">
                  <div className="iti-datos">
                    <span className="iti-duracion">⏳ 3 Días</span>
                    <span className="iti-precio">$3,800 MXN</span>
                  </div>
                  <button
                    type="button"
                    className="btn-reservar"
                    onClick={() => navigate('/inicio')}
                  >
                    Explorar ruta
                  </button>
                </div>
              </div>

              <div className="item-itinerario">
                <div className="iti-header">
                  <h3>AVENTURA NATURAL Y ARTESANAL: VALLE DE BRAVO</h3>
                  <span className="badge-eco">🌿 95% Eco</span>
                </div>
                <p>
                  Hospedaje ecológico en cooperativa local y talleres de alfarería.
                </p>
                <div className="iti-footer">
                  <div className="iti-datos">
                    <span className="iti-duracion">⏳ 2 Días</span>
                    <span className="iti-precio">$2,900 MXN</span>
                  </div>
                  <button
                    type="button"
                    className="btn-reservar"
                    onClick={() => navigate('/inicio')}
                  >
                    Explorar ruta
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default DashboardTurista;