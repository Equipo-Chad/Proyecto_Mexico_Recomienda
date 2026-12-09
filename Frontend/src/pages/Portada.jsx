import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/Portada.css';

const IMAGEN_RESPALDO_GENERAL =
  'https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=1600&q=80';

const ESCENAS_PORTADA = [
  {
    tipo: 'video',
    videoSrc: '/videos/flamencos-peninsula.mp4',
    imagenFallback: 'https://images.unsplash.com/photo-1518105779142-d975f22f1b0a?w=1600&q=80',
    titulo: 'MÉXICO COMO NUNCA LO HABÍAS VIVIDO',
    subtitulo: 'Rutas comunitarias, naturaleza viva y comercio justo en cada destino',
  },
  {
    tipo: 'video',
    videoSrc: '/videos/selva-cenotes.mp4',
    imagenFallback: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1600&q=80',
    titulo: 'CONECTA CON COMUNIDADES ANFITRIONAS',
    subtitulo: 'Experiencias auténticas guiadas por quienes protegen su territorio',
  },
  {
    tipo: 'video',
    videoSrc: '/videos/montanas-cultura.mp4',
    imagenFallback: 'https://images.unsplash.com/photo-1526392060635-9d6019884377?w=1600&q=80',
    titulo: 'TURISMO CON IMPACTO REAL',
    subtitulo: 'Cada reservación apoya directamente a familias y cooperativas locales',
  },
];

export default function Portada() {
  const navigate = useNavigate();
  const [indiceEscena, setIndiceEscena] = useState(0);
  const [menuMasAbierto, setMenuMasAbierto] = useState(false);
  const [enviado, setEnviado] = useState(false);

  useEffect(() => {
    const intervalo = setInterval(() => {
      setIndiceEscena((prev) => (prev + 1) % ESCENAS_PORTADA.length);
    }, 6000);
    return () => clearInterval(intervalo);
  }, []);

  const escenaActual = ESCENAS_PORTADA[indiceEscena];

  const entrarAPlataforma = () => {
    setMenuMasAbierto(false);
    const sesionGuardada = localStorage.getItem('usuario');
    if (sesionGuardada) {
      try {
        const parsed = JSON.parse(sesionGuardada);
        const datos = parsed?.usuario || parsed;
        if (datos && datos.nombre && (datos.id_usuario || datos.id || datos.correo)) {
          navigate('/inicio');
          return;
        }
      } catch {
        localStorage.removeItem('usuario');
      }
    }
    navigate('/login');
  };

  const manejarContacto = (e) => {
    e.preventDefault();
    setEnviado(true);
    e.target.reset();
  };

  return (
    <div className="portada-wrapper">
      {/* BARRA SUPERIOR VERDE */}
      <header className="portada-navbar">
        <Link to="/inicio" className="portada-marca" style={{ textDecoration: 'none', color: 'inherit' }}>
          <span className="marca-logo-komuni" aria-label="Komuni">
            <span className="marca-logo-komuni-texto">komuni</span>
            <span className="marca-logo-komuni-punto" />
          </span>
          <div>
            <strong>Alianza Turismo Komuni</strong>
            <small>México Recomienda</small>
          </div>
        </Link>

        <nav className="portada-nav-links">
          <a href="#inicio-portada">INICIO</a>
          <a href="#aventura">NOSOTROS</a>
          <a href="#contacto">CONTÁCTANOS</a>

          {/* Menú desplegable "Más" */}
          <div className="portada-dropdown">
            <button
              type="button"
              className="btn-mas-dropdown"
              onClick={() => setMenuMasAbierto(!menuMasAbierto)}
            >
              Más ▾
            </button>

            {menuMasAbierto && (
              <div className="portada-dropdown-menu">
                <button
                  type="button"
                  className="dropdown-opcion"
                  onClick={entrarAPlataforma}
                >
                  MÉXICO RECOMIENDA
                </button>
                <a
                  href="#aventura"
                  className="dropdown-opcion"
                  onClick={() => setMenuMasAbierto(false)}
                >
                  RUTAS Y DESTINOS
                </a>
                <a
                  href="#contacto"
                  className="dropdown-opcion"
                  onClick={() => setMenuMasAbierto(false)}
                >
                  CONTACTO
                </a>
              </div>
            )}
          </div>

          <button
            type="button"
            className="btn-entrar-plataforma"
            onClick={entrarAPlataforma}
          >
            Entrar a México Recomienda →
          </button>
        </nav>
      </header>

      {/* HERO A PANTALLA COMPLETA */}
      <section id="inicio-portada" className="portada-hero">
        <img
          src={escenaActual.imagenFallback}
          alt={escenaActual.titulo}
          className="portada-video-fondo"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = IMAGEN_RESPALDO_GENERAL;
          }}
        />
        <video
          key={escenaActual.videoSrc}
          className="portada-video-fondo"
          src={escenaActual.videoSrc}
          poster={escenaActual.imagenFallback}
          autoPlay
          muted
          loop
          playsInline
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        <div className="portada-hero-overlay" />

        <div className="portada-hero-centro">
          <h1>{escenaActual.titulo}</h1>
          <p>{escenaActual.subtitulo}</p>

          <div className="portada-hero-botones">
            <button
              type="button"
              className="btn-hero-naranja"
              onClick={entrarAPlataforma}
            >
              Explorar México Recomienda
            </button>
            <a href="#contacto" className="btn-hero-borde">
              Contáctanos
            </a>
          </div>
        </div>

        <div className="portada-indicadores">
          {ESCENAS_PORTADA.map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Escena ${idx + 1}`}
              className={`indicador-punto ${idx === indiceEscena ? 'activo' : ''}`}
              onClick={() => setIndiceEscena(idx)}
            />
          ))}
        </div>
      </section>

      {/* SECCIÓN 2: AQUÍ COMIENZA LA AVENTURA */}
      <section id="aventura" className="portada-seccion-aventura">
        <div className="aventura-contenedor">
          <div className="aventura-texto">
            <span className="aventura-subtitulo">COMUNIDADES DE TODO MÉXICO</span>
            <h2>AQUÍ COMIENZA LA AVENTURA</h2>
            <p>
              Ven a descubrir la diversidad de ecosistemas de México donde podrás nadar
              en cenotes cristalinos, recorrer manglares en kayak, aprender alfarería
              tradicional con maestros artesanos, caminar por bosques de niebla y
              disfrutar de la gastronomía local conectándote directamente con sus
              comunidades y cultura viva.
            </p>
            <button
              type="button"
              className="btn-aventura-explorar"
              onClick={entrarAPlataforma}
            >
              Ver experiencias disponibles
            </button>
          </div>

          <div className="aventura-ilustracion">
            <img
              src="https://images.unsplash.com/photo-1518638150340-f706e86654de?w=900&q=80"
              alt="Turismo comunitario y naturaleza en México"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = IMAGEN_RESPALDO_GENERAL;
              }}
            />
          </div>
        </div>

        <div className="frase-cierre-comunitario">
          <h2>
            VIVE EL TURISMO
            <span>COMUNITARIO</span>
          </h2>
        </div>
      </section>

      {/* SECCIÓN 3: CONTÁCTANOS */}
      <section id="contacto" className="portada-seccion-contacto">
        <div className="contacto-grid">
          <div className="contacto-info">
            <span className="aventura-subtitulo">ESTEMOS EN CONTACTO</span>
            <h2>Contáctanos</h2>
            <p>
              ¿Eres una cooperativa comunitaria, guía local o viajero interesado en
              nuestras rutas sustentables? Escríbenos y nuestro equipo te responderá a la
              brevedad.
            </p>

            <ul className="lista-contacto">
              <li>📍 Ciudad de México y redes comunitarias en todo el país</li>
              <li>✉️ contacto@mexicorecomienda.mx</li>
              <li>🌿 Comercio justo · 100% impacto local</li>
            </ul>
          </div>

          <form className="contacto-formulario" onSubmit={manejarContacto}>
            <input type="text" placeholder="Tu nombre completo" required />
            <input type="email" placeholder="Correo electrónico" required />
            <select defaultValue="viajero">
              <option value="viajero">Soy viajero / turista</option>
              <option value="comunidad">Represento una comunidad o proyecto local</option>
              <option value="alianza">Alianza institucional o académica</option>
            </select>
            <textarea rows="4" placeholder="Cuéntanos cómo podemos ayudarte..." required />
            <button type="submit" className="btn-enviar-contacto">
              Enviar mensaje
            </button>

            {enviado && (
              <p className="mensaje-exito-contacto">
                ✅ ¡Gracias por escribirnos! Nos pondremos en contacto contigo pronto.
              </p>
            )}
          </form>
        </div>
      </section>

      <footer className="portada-footer">
        <p>© 2026 México Recomienda · Plataforma de Turismo Sustentable y Comunitario</p>
      </footer>
    </div>
  );
}