import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/DashboardTurista.css';

const DashboardTurista = () => {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState({ nombre: 'Rodrigo Monroy Pastrana', rol: 'Turista' });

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
    // Servicios de locatarios para conectar con DetalleServicio y Chat
  const serviciosLocatarios = [
    {
      id: 1,
      titulo: 'Recorrido guiado por huertos orgánicos',
      locatarioId: 'Don_Juan_Perez',
      locatarioNombre: 'Don Juan Pérez',
      precio: '$350 MXN',
      categoria: '🌿 Eco-Turismo'
    },
    {
      id: 2,
      titulo: 'Taller vivencial de alfarería y barro',
      locatarioId: 'Dona_Maria',
      locatarioNombre: 'Doña María',
      precio: '$250 MXN',
      categoria: '🏺 Artesanías'
    }
  ];

  const volverAlInicio = () => {
    navigate('/inicio');
  };

  return (
    <div className="turista-dashboard">
      {/* Navbar simplificada */}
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
          <button onClick={volverAlInicio} className="turista-btn-salir">← Volver al Inicio</button>
        </div>
      </nav>

      {/* Contenido Principal */}
      <main className="turista-main">
        {/* Fila 1: Panel Principal de 3 Columnas */}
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

        {/* Fila 2: Sección de Servicios de Locatarios con Acceso a Detalles y Chat Específico */}
        <section className="turista-tarjeta" style={{ marginTop: '25px' }}>
          <h2>Explorar Servicios de Locatarios</h2>
          <p className="subtitulo-tarjeta">Consulta detalles o platica directamente mediante el chatbot con cada locatario.</p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginTop: '15px' }}>
            {serviciosLocatarios.map((serv) => (
              <div 
                key={serv.id} 
                style={{ 
                  padding: '18px', 
                  borderRadius: '10px', 
                  border: '1px solid #e0e0e0', 
                  backgroundColor: '#fafafa',
                  display: 'flex',
                  flexDirection: 'column',
                  justify: 'space-between'
                }}
              >
                <div>
                  <span style={{ fontSize: '12px', color: '#16a085', fontWeight: 'bold' }}>{serv.categoria}</span>
                  <h3 style={{ margin: '8px 0', fontSize: '16px', color: '#2c3e50' }}>{serv.titulo}</h3>
                  <p style={{ margin: '4px 0', fontSize: '13px', color: '#7f8c8d' }}>
                    Ofrecido por: <strong>{serv.locatarioNombre}</strong>
                  </p>
                  <p style={{ margin: '4px 0 12px 0', fontSize: '15px', fontWeight: 'bold', color: '#e67e22' }}>
                    {serv.precio}
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                  <button 
                    onClick={() => navigate(`/servicio/${serv.id}`)}
                    style={{ flex: 1, padding: '9px', backgroundColor: '#16a085', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}
                  >
                    Ver Detalles
                  </button>

                  <button 
                    onClick={() => navigate(`/chat/${serv.locatarioId}`)}
                    style={{ flex: 1, padding: '9px', backgroundColor: '#2980b9', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}
                  >
                    💬 Chat Locatario
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default DashboardTurista;