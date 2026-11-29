import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/DashboardTurista.css';
import '../styles/BarraNavegacionTurista.css';

export default function BarraNavegacionTurista({ activa = 'panel' }) {
  const navigate = useNavigate();

  // Solo se usa en celular / tablet pequeña (menú deslizable)
  const [abierta, setAbierta] = useState(false);

  const cerrar = () => setAbierta(false);

  /* Mientras la barra esté en pantalla, el <body> lleva la clase
     "con-barra-turista". Con ella el CSS recorre TODO el contenido
     de la página (incluido el pie) a la derecha de la barra. */
  useEffect(() => {
    document.body.classList.add('con-barra-turista');

    return () => {
      document.body.classList.remove('con-barra-turista');
      document.body.classList.remove('barra-turista-abierta');
    };
  }, []);

  /* Bloquea el scroll de la página mientras el menú móvil está abierto
     y permite cerrarlo con la tecla Escape */
  useEffect(() => {
    document.body.classList.toggle('barra-turista-abierta', abierta);

    if (!abierta) return undefined;

    const alPresionar = (e) => {
      if (e.key === 'Escape') setAbierta(false);
    };

    window.addEventListener('keydown', alPresionar);
    return () => window.removeEventListener('keydown', alPresionar);
  }, [abierta]);

  return (
    <>
      {/* BARRA SUPERIOR (solo se ve en celular) */}
      <header className="sidebar-topbar">
        <button
          type="button"
          className="sidebar-hamburguesa"
          aria-label={abierta ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={abierta}
          onClick={() => setAbierta((v) => !v)}
        >
          {abierta ? '✕' : '☰'}
        </button>

        <strong className="sidebar-topbar-titulo">
          🌿 Mexico Recomienda
        </strong>
      </header>

      {/* FONDO OSCURO DETRÁS DEL MENÚ MÓVIL */}
      <div
        className={`sidebar-overlay ${abierta ? 'sidebar-overlay-visible' : ''}`}
        onClick={cerrar}
        aria-hidden="true"
      ></div>

      <aside
        className={`turista-sidebar ${abierta ? 'turista-sidebar-abierta' : ''}`}
      >
        {/* LOGO */}
        <div className="sidebar-logo">
          <Link to="/inicio" onClick={cerrar}>
            <span className="sidebar-logo-icono">🌿</span>

            <div>
              <strong>Mexico Recomienda</strong>
              <small>Turismo comunitario</small>
            </div>
          </Link>
        </div>

        {/* PERFIL */}
        <div className="sidebar-perfil">
          <div className="sidebar-avatar">👤</div>

          <div>
            <span className="sidebar-perfil-label">TU ESPACIO</span>
            <strong>Turista</strong>
          </div>
        </div>

        {/* MENÚ */}
        <nav className="sidebar-menu">
          <span className="sidebar-menu-titulo">NAVEGACIÓN</span>

          <Link
            to="/turista"
            onClick={cerrar}
            className={`sidebar-item ${activa === 'panel' ? 'sidebar-item-activo' : ''}`}
          >
            <span className="sidebar-icono">⌂</span>
            <span>Panel</span>
          </Link>

          <Link
            to="/mis-reservas"
            onClick={cerrar}
            className={`sidebar-item ${activa === 'reservas' ? 'sidebar-item-activo' : ''}`}
          >
            <span className="sidebar-icono">▣</span>
            <span>Mis Reservas</span>
          </Link>

          <Link
            to="/mis-mensajes"
            onClick={cerrar}
            className={`sidebar-item ${activa === 'mensajes' ? 'sidebar-item-activo' : ''}`}
          >
            <span className="sidebar-icono">◌</span>
            <span>Mensajes</span>
          </Link>

          <Link
            to="/favoritos"
            onClick={cerrar}
            className={`sidebar-item ${activa === 'favoritos' ? 'sidebar-item-activo' : ''}`}
          >
            <span className="sidebar-icono">♡</span>
            <span>Favoritos</span>
          </Link>

          <Link
            to="/preferencias"
            onClick={cerrar}
            className={`sidebar-item ${activa === 'preferencias' ? 'sidebar-item-activo' : ''}`}
          >
            <span className="sidebar-icono">⚙</span>
            <span>Mis preferencias</span>
          </Link>

          <a href="#itinerarios" onClick={cerrar} className="sidebar-item">
            <span className="sidebar-icono">⌁</span>
            <span>Itinerarios</span>
          </a>
        </nav>

        {/* PARTE INFERIOR */}
        <div className="sidebar-bottom">
          <div className="sidebar-eco">
            <span className="sidebar-eco-icono">✦</span>

            <div>
              <strong>Viaja consciente</strong>
              <small>Descubre experiencias sustentables</small>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              cerrar();
              navigate('/inicio');
            }}
            className="sidebar-btn-inicio"
          >
            <span>←</span>
            Volver al inicio
          </button>
        </div>
      </aside>
    </>
  );
}