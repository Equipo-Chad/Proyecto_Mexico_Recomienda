import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import BarraNavegacionTurista from './BarraNavegacionTurista';
import ServiciosTurista from './ServiciosTurista';
import { AREAS, normalizarServicioBD } from '../utils/serviciosTurista';
import '../styles/DashboardTurista.css';
import '../styles/HeaderTurista.css';

/* Bandera de México en SVG.
   Los emojis de bandera (🇲🇽) no se ven en Windows: salen como "MX". */
const BanderaMX = ({ ancho = 32 }) => (
  <svg
    width={ancho}
    height={Math.round(ancho * 0.7)}
    viewBox="0 0 30 21"
    role="img"
    aria-label="México"
    style={{
      display: 'block',
      borderRadius: 4,
      boxShadow: '0 2px 6px rgba(0,0,0,0.22)',
    }}
  >
    <rect width="10" height="21" fill="#006847" />
    <rect x="10" width="10" height="21" fill="#ffffff" />
    <rect x="20" width="10" height="21" fill="#ce1126" />
    <circle cx="15" cy="10.5" r="2.6" fill="#a97c2f" opacity="0.85" />
  </svg>
);

/* Partículas luminosas que suben por el encabezado */
const PARTICULAS = [
  { x: '6%',  s: '3px', t: '9s',  d: '0s' },
  { x: '17%', s: '2px', t: '12s', d: '2s' },
  { x: '31%', s: '4px', t: '10s', d: '4s' },
  { x: '47%', s: '2px', t: '13s', d: '1s' },
  { x: '60%', s: '3px', t: '9s',  d: '5s' },
  { x: '72%', s: '4px', t: '11s', d: '3s' },
  { x: '84%', s: '2px', t: '12s', d: '6s' },
  { x: '93%', s: '3px', t: '10s', d: '2.5s' },
];

/* Ruta del avión (coordenadas del viewBox 0 0 1200 300) */
const RUTA_AVION = 'M -40 70 C 200 -10, 440 10, 620 80 S 830 165, 920 150';

const DashboardTurista = () => {
  const navigate = useNavigate();

  const [usuario, setUsuario] = useState({
    id_usuario: 1,
    nombre: 'Turista',
    rol: 'Turista',
    intereses: [],
  });

  /* Servicios y categoría elegida en "Explora por categoría" */
  const [servicios, setServicios] = useState([]);
  const [cargandoServicios, setCargandoServicios] = useState(true);
  const [areaActiva, setAreaActiva] = useState(null);

  useEffect(() => {
    let activo = true;

    const cargarServicios = async () => {
      try {
        const res = await fetch('/api/servicios');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const data = await res.json();
        const lista = Array.isArray(data) ? data : data.servicios || [];

        if (activo) setServicios(lista.map(normalizarServicioBD));
      } catch (err) {
        console.warn('No se pudieron cargar los servicios:', err);
        if (activo) setServicios([]);
      } finally {
        if (activo) setCargandoServicios(false);
      }
    };

    cargarServicios();

    return () => {
      activo = false;
    };
  }, []);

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
            ENCABEZADO CON IMAGEN, DEGRADADO Y ANIMACIONES
            ===================================================== */}
        <section className="viaje-header">

          {/* Capas de fondo */}
          <div className="viaje-header-bg" aria-hidden="true"></div>
          <div className="viaje-header-degradado" aria-hidden="true"></div>
          <div className="viaje-header-grid" aria-hidden="true"></div>
          <div className="viaje-header-aro" aria-hidden="true"></div>
          <div className="viaje-header-brillo" aria-hidden="true"></div>

          {/* Partículas */}
          {PARTICULAS.map((p, i) => (
            <span
              key={i}
              className="viaje-particula"
              aria-hidden="true"
              style={{
                '--x': p.x,
                '--s': p.s,
                '--t': p.t,
                '--d': p.d,
              }}
            ></span>
          ))}

          {/* Hojas flotantes */}
          <span className="viaje-hoja viaje-hoja-1" aria-hidden="true">🌿</span>
          <span className="viaje-hoja viaje-hoja-2" aria-hidden="true">🍃</span>

          {/* Ruta + avión */}
          <svg
            className="viaje-ruta"
            viewBox="0 0 1200 300"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id="viajeGradRuta"
                gradientUnits="userSpaceOnUse"
                x1="0"
                y1="0"
                x2="920"
                y2="0"
              >
                <stop offset="0" stopColor="#53e6c0" stopOpacity="0" />
                <stop offset="0.5" stopColor="#53e6c0" stopOpacity="0.9" />
                <stop offset="1" stopColor="#00df86" />
              </linearGradient>
            </defs>

            {/* Línea punteada de toda la ruta */}
            <path className="viaje-ruta-base" d={RUTA_AVION} />

            {/* Trazo luminoso que se va dibujando */}
            <path
              className="viaje-ruta-trazo"
              d={RUTA_AVION}
              pathLength="1"
            />

            {/* Punto de destino */}
            <circle className="viaje-destino-pulso" cx="920" cy="150" r="6" />
            <circle className="viaje-destino-punto" cx="920" cy="150" r="4" />

            {/* Avión blanco que recorre la ruta */}
            <g className="viaje-avion" opacity="0">
              <g transform="scale(1.6)">
                <path
                  className="viaje-avion-forma"
                  d="M14 0 L4 -3 L-2 -12 L-6 -12 L-3 -2 L-10 -2 L-13 -6 L-16 -6 L-14 0 L-16 6 L-13 6 L-10 2 L-3 2 L-6 12 L-2 12 L4 3 Z"
                />
              </g>

              <animateMotion
                dur="9s"
                repeatCount="indefinite"
                rotate="auto"
                calcMode="linear"
                keyPoints="0;1;1"
                keyTimes="0;0.88;1"
                path={RUTA_AVION}
              />

              <animate
                attributeName="opacity"
                dur="9s"
                repeatCount="indefinite"
                values="0;1;1;0;0"
                keyTimes="0;0.04;0.86;0.92;1"
              />
            </g>
          </svg>

          {/* Texto */}
          <div className="viaje-contenido">

            <span className="viaje-eyebrow">
              TU EXPERIENCIA DE VIAJE
            </span>

            <h1 className="viaje-titulo">
              ¡Hola, {usuario.nombre}!
            </h1>

            <p className="viaje-subtitulo">
              Descubre lugares, experiencias y rutas pensadas para ti.
            </p>

          </div>

          {/* Un solo globo: destino + viaje consciente */}
          <div className="viaje-badge">
            <div className="viaje-badge-fila">
              <BanderaMX ancho={34} />

              <div>
                <small>DESTINO DESTACADO</small>
                <strong>México</strong>
              </div>
            </div>

            <div className="viaje-badge-eco">
              <span>🌿</span>
              Viaje consciente · Experiencias locales
            </div>
          </div>

        </section>

        {/* =====================================================
            HERO (compacto)
            ===================================================== */}
        <section className="viaje-hero">

          <div className="viaje-hero-aro viaje-hero-aro-1" aria-hidden="true"></div>
          <div className="viaje-hero-aro viaje-hero-aro-2" aria-hidden="true"></div>

          <div className="viaje-hero-contenido">

            <span className="viaje-hero-tag">
              ✦ MÉXICO · TURISMO SUSTENTABLE
            </span>

            <h2 className="viaje-hero-titulo">
              Tu próxima aventura
              <br />
              comienza aquí.
            </h2>

            <p className="viaje-hero-texto">
              Explora experiencias auténticas, conoce comunidades
              locales y descubre destinos que conectan contigo.
            </p>

            <button
              type="button"
              className="viaje-hero-boton"
              onClick={() => navigate('/inicio')}
            >
              Explorar experiencias
              <span>→</span>
            </button>

          </div>

          {/* Indicación en el área derecha del hero */}
          <div className="viaje-hero-pista" aria-hidden="true">
            <p className="viaje-hero-pista-texto">
              Sigue bajando para configurar
            </p>
            <div className="viaje-hero-pista-flecha">↓</div>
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

              {AREAS.map((area) => {
                const seleccionada = areaActiva === area.id;

                return (
                  <button
                    key={area.id}
                    type="button"
                    className={`categoria-card ${area.clase} ${
                      seleccionada ? 'categoria-activa' : ''
                    }`}
                    aria-pressed={seleccionada}
                    onClick={() =>
                      setAreaActiva(seleccionada ? null : area.id)
                    }
                  >
                    <span className="categoria-icon">
                      {area.icono}
                    </span>

                    <strong>{area.titulo}</strong>

                    <small>
                      {area.descripcion}
                    </small>

                    <span className="categoria-arrow">
                      {seleccionada ? '✓' : '→'}
                    </span>
                  </button>
                );
              })}

            </div>

          </section>

        </div>

        {/* =====================================================
            SERVICIOS POR CATEGORÍA + CARRUSEL
            ===================================================== */}
        <ServiciosTurista
          servicios={servicios}
          cargando={cargandoServicios}
          areaActiva={areaActiva}
          alLimpiarArea={() => setAreaActiva(null)}
          intereses={
            Array.isArray(usuario.intereses) ? usuario.intereses : []
          }
        />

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