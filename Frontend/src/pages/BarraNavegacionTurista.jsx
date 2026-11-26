import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/DashboardTurista.css';

export default function BarraNavegacionTurista({ activa = 'panel' }) {
  const navigate = useNavigate();

  const estiloPestana = (esActiva) =>
    esActiva
      ? {
          backgroundColor: '#FFFFFF',
          color: '#1F4E3D',
          border: '1.5px solid #FFFFFF',
          fontWeight: 700,
          padding: '8px 15px',
          borderRadius: '10px',
          textDecoration: 'none',
          fontSize: '0.88rem',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          whiteSpace: 'nowrap',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.12)',
        }
      : {
          backgroundColor: '#E87A24',
          color: '#FFFFFF',
          border: '1.5px solid #F29344',
          fontWeight: 600,
          padding: '8px 15px',
          borderRadius: '10px',
          textDecoration: 'none',
          fontSize: '0.88rem',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          whiteSpace: 'nowrap',
          boxShadow: '0 2px 6px rgba(232, 122, 36, 0.28)',
        };

  return (
    <nav className="turista-navbar">
      <div className="turista-nav-acciones">
        <button
          type="button"
          onClick={() => navigate('/inicio')}
          className="turista-btn-salir"
        >
          ← Volver al Inicio
        </button>
      </div>

      <div
        className="turista-nav-tabs"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          flexWrap: 'wrap',
          justifyContent: 'center',
        }}
      >
        <Link to="/turista" style={estiloPestana(activa === 'panel')}>
          👤 Panel
        </Link>
        <Link to="/mis-reservas" style={estiloPestana(activa === 'reservas')}>
          📅 Mis Reservas
        </Link>
        <Link to="/mis-mensajes" style={estiloPestana(activa === 'mensajes')}>
          💬 Mensajes
        </Link>
        <Link to="/favoritos" style={estiloPestana(activa === 'favoritos')}>
          ❤️ Favoritos
        </Link>
      </div>

      <div className="turista-logo">
        <Link to="/inicio">
          <span className="turista-logo-icono">🌿</span>
          <div>
            <strong>Mexico Recomienda</strong>
            <small>Alianza Turismo Komuni</small>
          </div>
        </Link>
      </div>
    </nav>
  );
}