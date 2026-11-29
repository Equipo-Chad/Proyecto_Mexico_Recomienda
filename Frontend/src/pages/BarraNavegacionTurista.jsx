import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/DashboardTurista.css';
import '../styles/BarraNavegacionTurista.css';

export default function BarraNavegacionTurista({ activa = 'panel' }) {
  const navigate = useNavigate();

  return (
    <aside className="turista-sidebar">
      {/* LOGO */}
      <div className="sidebar-logo">
        <Link to="/inicio">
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
          className={`sidebar-item ${activa === 'panel' ? 'sidebar-item-activo' : ''}`}
        >
          <span className="sidebar-icono">⌂</span>
          <span>Panel</span>
        </Link>

        <Link
          to="/mis-reservas"
          className={`sidebar-item ${activa === 'reservas' ? 'sidebar-item-activo' : ''}`}
        >
          <span className="sidebar-icono">▣</span>
          <span>Mis Reservas</span>
        </Link>

        <Link
          to="/mis-mensajes"
          className={`sidebar-item ${activa === 'mensajes' ? 'sidebar-item-activo' : ''}`}
        >
          <span className="sidebar-icono">◌</span>
          <span>Mensajes</span>
        </Link>

        <Link
          to="/favoritos"
          className={`sidebar-item ${activa === 'favoritos' ? 'sidebar-item-activo' : ''}`}
        >
          <span className="sidebar-icono">♡</span>
          <span>Favoritos</span>
        </Link>

        <Link
          to="/preferencias"
          className={`sidebar-item ${activa === 'preferencias' ? 'sidebar-item-activo' : ''}`}
        >
          <span className="sidebar-icono">⚙</span>
          <span>Mis preferencias</span>
        </Link>

        <a href="#itinerarios" className="sidebar-item">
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
          onClick={() => navigate('/inicio')}
          className="sidebar-btn-inicio"
        >
          <span>←</span>
          Volver al inicio
        </button>
      </div>
    </aside>
  );
}