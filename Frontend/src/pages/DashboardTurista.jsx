import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import BarraNavegacionTurista from './BarraNavegacionTurista';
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
          intereses: Array.isArray(datos.intereses)
            ? datos.intereses
            : [],
        });
      }
    } catch (e) {
      console.error('Error leyendo sesión del turista:', e);
    }
  }, []);

  return (
    <div className="turista-dashboard">

      {/* BARRA LATERAL */}
      <BarraNavegacionTurista activa="panel" />

      {/* CONTENIDO PRINCIPAL */}
      <main className="turista-main">

        {/* =====================================================
            ENCABEZADO TURÍSTICO
            ===================================================== */}
        <section className="dashboard-header">

          <div className="dashboard-header-overlay"></div>

          {/* Decoración animada */}
          <div className="header-floating-leaf header-leaf-1">🌿</div>
          <div className="header-floating-leaf header-leaf-2">🍃</div>

          <div className="header-flight-path">
            <span className="header-airplane">✈</span>
            <span className="header-location">●</span>
          </div>

          <div className="dashboard-header-content">

            <span className="dashboard-eyebrow">
              TU EXPERIENCIA DE VIAJE
            </span>

            <h1>
              ¡Hola, {usuario.nombre}!
            </h1>

            <p>
              Descubre lugares, experiencias y rutas pensadas para ti.
            </p>

          </div>

          <div className="header-destination-badge">
            <span className="destination-mini-icon">🇲🇽</span>

            <div>
              <small>DESTINO DESTACADO</small>
              <strong>México</strong>
            </div>
          </div>

        </section>

        {/* =====================================================
            HERO
            ===================================================== */}
        <section className="dashboard-hero">

          <div className="hero-content">

            <span className="hero-tag">
              ✦ MÉXICO · TURISMO SUSTENTABLE
            </span>

            <h2>
              Tu próxima aventura
              <br />
              comienza aquí.
            </h2>

            <p>
              Explora experiencias auténticas, conoce comunidades
              locales y descubre destinos que conectan contigo.
            </p>

            <button
              type="button"
              className="hero-button"
              onClick={() => navigate('/inicio')}
            >
              Explorar experiencias
              <span>→</span>
            </button>

          </div>

          <div className="hero-visual">

            <div className="hero-circle hero-circle-1"></div>
            <div className="hero-circle hero-circle-2"></div>

            <div className="hero-card-float">

              <span>🌿</span>

              <div>
                <strong>Viaje consciente</strong>
                <small>Experiencias locales</small>
              </div>

            </div>

            <div className="hero-destination">

              <span className="destination-icon">
                🇲🇽
              </span>

              <div>
                <small>DESTINO DESTACADO</small>
                <strong>México</strong>
              </div>

            </div>

          </div>

        </section>

        {/* =====================================================
            ESTADÍSTICAS
            ===================================================== */}
        <section className="dashboard-stats">

          <div
            className="stat-card stat-card-clickable"
            onClick={() => navigate('/favoritos')}
          >
            <div className="stat-icon stat-icon-green">
              ♡
            </div>

            <div>
              <span>Favoritos</span>
              <strong>Explora los tuyos</strong>
            </div>
          </div>

          <div
            className="stat-card stat-card-clickable"
            onClick={() => navigate('/mis-reservas')}
          >
            <div className="stat-icon stat-icon-blue">
              ▣
            </div>

            <div>
              <span>Reservas</span>
              <strong>Organiza tus viajes</strong>
            </div>
          </div>

          <div
            className="stat-card stat-card-clickable"
            onClick={() => navigate('/preferencias')}
          >
            <div className="stat-icon stat-icon-neon">
              ✦
            </div>

            <div>
              <span>Preferencias</span>

              <strong>
                {usuario.intereses?.length || 0} intereses activos
              </strong>
            </div>
          </div>

        </section>

        {/* =====================================================
            PREFERENCIAS + CATEGORÍAS
            ===================================================== */}
        <div className="dashboard-layout">

          {/* PREFERENCIAS */}
          <section className="dashboard-panel preferencias-panel">

            <div className="panel-heading">

              <div>
                <span className="panel-kicker">
                  PERSONALIZACIÓN
                </span>

                <h2>
                  Mis preferencias
                </h2>
              </div>

              <button
                type="button"
                className="panel-link"
                onClick={() => navigate('/preferencias')}
              >
                Editar →
              </button>

            </div>

            <p className="panel-description">
              Estos intereses ayudan a personalizar las experiencias
              que encuentras en México Recomienda.
            </p>

            <div className="intereses-container">

              {Array.isArray(usuario.intereses) &&
              usuario.intereses.length > 0 ? (

                usuario.intereses.map((tag) => (
                  <span
                    key={tag}
                    className="interes-chip"
                  >
                    <span>✦</span>
                    {tag}
                  </span>
                ))

              ) : (

                <div className="sin-preferencias">

                  <span>✦</span>

                  <div>
                    <strong>
                      Aún no tienes intereses configurados
                    </strong>

                    <p>
                      Agrega tus gustos para recibir
                      recomendaciones más personalizadas.
                    </p>
                  </div>

                </div>

              )}

            </div>

            <button
              type="button"
              className="preferencias-button"
              onClick={() => navigate('/preferencias')}
            >
              ✎ Actualizar mis preferencias
            </button>

          </section>

          {/* CATEGORÍAS */}
          <section className="dashboard-panel categorias-panel">

            <div className="panel-heading">

              <div>
                <span className="panel-kicker">
                  DESCUBRE
                </span>

                <h2>
                  Explora por categoría
                </h2>
              </div>

            </div>

            <div className="categorias-grid">

              <button
                type="button"
                className="categoria-card categoria-green"
                onClick={() => navigate('/inicio')}
              >
                <span className="categoria-icon">
                  🌿
                </span>

                <strong>Naturaleza</strong>

                <small>
                  Rutas y ecosistemas
                </small>

                <span className="categoria-arrow">
                  →
                </span>
              </button>

              <button
                type="button"
                className="categoria-card categoria-mint"
                onClick={() => navigate('/inicio')}
              >
                <span className="categoria-icon">
                  🍲
                </span>

                <strong>Gastronomía</strong>

                <small>
                  Sabores tradicionales
                </small>

                <span className="categoria-arrow">
                  →
                </span>
              </button>

              <button
                type="button"
                className="categoria-card categoria-dark"
                onClick={() => navigate('/inicio')}
              >
                <span className="categoria-icon">
                  🏺
                </span>

                <strong>Artesanías</strong>

                <small>
                  Tradición local
                </small>

                <span className="categoria-arrow">
                  →
                </span>
              </button>

              <button
                type="button"
                className="categoria-card categoria-aqua"
                onClick={() => navigate('/inicio')}
              >
                <span className="categoria-icon">
                  🏕️
                </span>

                <strong>Aventura</strong>

                <small>
                  Experiencias únicas
                </small>

                <span className="categoria-arrow">
                  →
                </span>
              </button>

            </div>

          </section>

        </div>

        {/* =====================================================
            ITINERARIOS
            ===================================================== */}
        <section
          className="dashboard-panel itinerarios-panel"
          id="itinerarios"
        >

          <div className="panel-heading itinerarios-heading">

            <div>

              <span className="panel-kicker">
                RECOMENDACIONES PARA TI
              </span>

              <h2>
                Historial e itinerarios
              </h2>

              <p className="panel-description">
                Explora rutas seleccionadas de acuerdo con tus intereses.
              </p>

            </div>

            <button
              type="button"
              className="panel-link"
              onClick={() => navigate('/inicio')}
            >
              Ver más →
            </button>

          </div>

          <div className="itinerarios-grid">

            {/* ITINERARIO 1 */}
            <article className="itinerario-card">

              <div className="itinerario-image itinerario-cdmx">

                <span className="itinerario-image-icon">
                  🌮
                </span>

                <span className="eco-badge">
                  ✦ 92.5% Eco
                </span>

              </div>

              <div className="itinerario-content">

                <div className="itinerario-category">
                  CULTURA · GASTRONOMÍA
                </div>

                <h3>
                  Exploración Cultural y Gastronómica
                </h3>

                <p>
                  CDMX - Puebla. Tours gastronómicos con cocineras
                  tradicionales y senderismo regulado.
                </p>

                <div className="itinerario-info">

                  <span>
                    ⏳ 3 días
                  </span>

                  <strong>
                    $3,800 MXN
                  </strong>

                </div>

                <button
                  type="button"
                  className="itinerario-button"
                  onClick={() => navigate('/inicio')}
                >
                  Explorar ruta
                  <span>→</span>
                </button>

              </div>

            </article>

            {/* ITINERARIO 2 */}
            <article className="itinerario-card">

              <div className="itinerario-image itinerario-valle">

                <span className="itinerario-image-icon">
                  🏞️
                </span>

                <span className="eco-badge">
                  ✦ 95% Eco
                </span>

              </div>

              <div className="itinerario-content">

                <div className="itinerario-category">
                  NATURALEZA · ARTESANÍAS
                </div>

                <h3>
                  Aventura Natural y Artesanal
                </h3>

                <p>
                  Valle de Bravo. Hospedaje ecológico en cooperativa
                  local y talleres de alfarería.
                </p>

                <div className="itinerario-info">

                  <span>
                    ⏳ 2 días
                  </span>

                  <strong>
                    $2,900 MXN
                  </strong>

                </div>

                <button
                  type="button"
                  className="itinerario-button"
                  onClick={() => navigate('/inicio')}
                >
                  Explorar ruta
                  <span>→</span>
                </button>

              </div>

            </article>

          </div>

        </section>

        {/* =====================================================
            FOOTER
            ===================================================== */}
        <footer className="dashboard-footer">

          <span>
            🌿 México Recomienda
          </span>

          <span>
            Turismo comunitario · Viaja consciente
          </span>

        </footer>

      </main>

    </div>
  );
};

export default DashboardTurista;