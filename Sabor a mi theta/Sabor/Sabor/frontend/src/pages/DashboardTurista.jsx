import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/DashboardTurista.css';

const DashboardTurista = () => {
  const navigate = useNavigate();
  // Usamos tu nombre y datos como en la captura
  const [usuario, setUsuario] = useState({ nombre: 'Rodrigo Monroy Pastrana' });

  const cerrarSesion = () => {
    localStorage.removeItem('usuario');
    navigate('/');
  };

  return (
    <div className="turista-dashboard">
      {/* Navbar simplificada y coherente con el locatario */}
      <nav className="turista-navbar">
        <div className="turista-logo">
          <Link to="/">🌿 Turismo Sustentable</Link>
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
          <button onClick={cerrarSesion} className="turista-btn-salir">Salir</button>
        </div>
      </nav>

      {/* Contenido Principal a 3 Columnas */}
      <main className="turista-main">
        <div className="turista-grid">
          
          {/* COLUMNA 1: Mis Preferencias */}
          <section className="turista-tarjeta">
            <h2>Mis Preferencias</h2>
            <p className="subtitulo-tarjeta">Ajusta tus gustos para mejorar las sugerencias de la IA.</p>
            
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
              {/* Itinerario 1 */}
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
                  <button className="btn-reservar">✔ Reservar</button>
                </div>
              </div>

              {/* Itinerario 2 */}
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
                  <button className="btn-reservar">✔ Reservar</button>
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
