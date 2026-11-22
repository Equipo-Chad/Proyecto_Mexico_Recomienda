import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/DashboardLocatario.css';

const DashboardLocatario = () => {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState({ nombre: 'pinino', reputacion: '4.8' });

  useEffect(() => {
    const sesionGuardada = localStorage.getItem('usuario');
    if (sesionGuardada) {
      setUsuario(JSON.parse(sesionGuardada));
    } else {
      // Si entraste directo por URL sin loguearte, guardamos esta sesión por defecto
      // para que al volver a Inicio sí aparezca iniciada
      const usuarioDefault = { id_usuario: 1, nombre: 'Rodrigo Monroy Pastrana', rol: 'Turista' };
      localStorage.setItem('usuario', JSON.stringify(usuarioDefault));
      setUsuario(usuarioDefault);
    }
  }, []);
  // Simulamos cerrar sesión
  const volverAlInicio = () => {
    
    navigate('/');
  };

  return (
    <div className="dashboard-locatario">
      {/* Navbar simplificada */}
      <nav className="dash-navbar">
        <div className="dash-logo">
          <Link to="/">🌿 Turismo Sustentable</Link>
        </div>
        <div className="dash-perfil">
          <span className="dash-rol">Panel de Locatario</span>
          <div className="dash-usuario-info">
            <span className="dash-icono">👤</span>
            <div>
              <p className="dash-nombre">{usuario.nombre}</p>
              <p className="dash-reputacion">⭐ {usuario.reputacion}/5</p>
            </div>
          </div>
          <button onClick={volverAlInicio} className="dash-btn-salir">← Volver al Inicio</button>
        </div>
      </nav>

      {/* Contenido Principal */}
      <main className="dash-main">
        
        {/* Alerta del Asistente IA (Ahora es un banner sutil, no una caja gigante) */}
        <div className="dash-banner-ia">
          <span className="ia-icono">✨ Asistente IA:</span>
          <p>¡Prepárate! La temporada alta de invierno se acerca. Te sugerimos habilitar más cupos.</p>
        </div>

        <div className="dash-grid">
          
          {/* COLUMNA IZQUIERDA: Servicios y Formulario */}
          <div className="dash-col-principal">
            
            <section className="dash-tarjeta">
              <div className="dash-tarjeta-header">
                <h2>Mis Servicios Activos</h2>
                <button className="btn-nuevo-servicio">+ Añadir Servicio</button>
              </div>
              
              <div className="lista-servicios">
                <div className="item-servicio">
                  <div className="item-icono">🏺</div>
                  <div className="item-info">
                    <h3>Taller de Alfarería</h3>
                    <p>Taller vivencial tradicional con barro petatillo.</p>
                  </div>
                  <span className="etiqueta-estado estado-alerta">Alta Demanda</span>
                </div>

                <div className="item-servicio">
                  <div className="item-icono">🏡</div>
                  <div className="item-info">
                    <h3>Cabaña Ecoturística</h3>
                    <p>Hospedaje sustentable con paneles solares.</p>
                  </div>
                  <span className="etiqueta-estado estado-ok">Cupo Disponible</span>
                </div>
              </div>
            </section>

            <section className="dash-tarjeta">
              <h2>Configuración de Oferta</h2>
              <form className="dash-formulario">
                <div className="dash-campo">
                  <label>Título del Servicio</label>
                  <input type="text" placeholder="Ej. Taller de Barro Petatillo" />
                </div>
                
                <div className="dash-campo">
                  <label>Ubicación y Límite de Carga (CONANP)</label>
                  <input type="text" placeholder="Michoacán, México (Radio de carga: 15 pax)" />
                </div>

                <div className="dash-fila-form">
                  <div className="dash-campo">
                    <label>Precio (MXN)</label>
                    <input type="number" placeholder="600" />
                  </div>
                  <div className="dash-campo">
                    <label>Categoría</label>
                    <select>
                      <option>Hospedaje</option>
                      <option>Taller Artesanal</option>
                      <option>Recorrido Guiado</option>
                    </select>
                  </div>
                </div>

                <button type="submit" className="btn-guardar">Publicar Servicio</button>
              </form>
            </section>

          </div>

          {/* COLUMNA DERECHA: Reservas */}
          <div className="dash-col-secundaria">
            <section className="dash-tarjeta">
              <h2>Próximas Reservas</h2>
              
              <div className="lista-reservas">
                <div className="item-reserva">
                  <div className="reserva-header">
                    <span className="reserva-status">Confirmada</span>
                    <span className="reserva-fecha">En 2 días</span>
                  </div>
                  <h3>4 Turistas</h3>
                  <p>Cabaña Ecoturística</p>
                  <button className="btn-chat">💬 Abrir Chat Directo</button>
                </div>
                
                {/* Puedes duplicar <div className="item-reserva"> para ver más */}
              </div>
            </section>
          </div>

        </div>
      </main>
    </div>
  );
};

export default DashboardLocatario;
