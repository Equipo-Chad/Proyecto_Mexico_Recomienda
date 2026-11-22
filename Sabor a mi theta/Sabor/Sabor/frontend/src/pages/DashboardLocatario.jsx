import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/DashboardLocatario.css';

const DashboardLocatario = () => {
  const navigate = useNavigate();

  const [usuario, setUsuario] = useState({
    id_usuario: 1,
    nombre: 'pinino',
    reputacion: '4.8'
  });

  const [servicios, setServicios] = useState([]);
  const [cargandoServicios, setCargandoServicios] = useState(true);
  const [errorServicios, setErrorServicios] = useState('');

  // Cargar sesión desde localStorage
  useEffect(() => {
    const sesionGuardada = localStorage.getItem('usuario');
    if (sesionGuardada) {
      try {
        const datos = JSON.parse(sesionGuardada);
        if (datos && datos.nombre) {
          setUsuario((prev) => ({
            ...prev,
            ...datos,
            id_usuario: datos.id_usuario || datos.id || prev.id_usuario,
            reputacion: datos.reputacion || prev.reputacion
          }));
        }
      } catch (e) {
        console.error('Error leyendo sesión del locatario:', e);
      }
    }
  }, []);

  // Consultar servicios desde el backend
  useEffect(() => {
    const cargarServicios = async () => {
      setCargandoServicios(true);
      setErrorServicios('');

      try {
        // Si quieres ver SOLO los del locatario actual, usa: `/api/servicios?id_locatario=${usuario.id_usuario}`
        // Si quieres ver TODOS los registrados en BD, usa: `/api/servicios`
        const res = await fetch('/api/servicios');
        if (!res.ok) {
          throw new Error('No se pudieron cargar los servicios.');
        }
        const data = await res.json();
        const lista = Array.isArray(data) ? data : (data.servicios || []);
        setServicios(lista);
      } catch (err) {
        console.warn('Error al cargar servicios:', err);
        setErrorServicios('No se pudieron cargar los servicios desde la base de datos.');
        setServicios([]);
      } finally {
        setCargandoServicios(false);
      }
    };

    cargarServicios();
  }, [usuario.id_usuario]);

  // Regresar al inicio manteniendo la sesión activa
  const volverAlInicio = () => {
    navigate('/');
  };

  const obtenerIconoCategoria = (categoria = '') => {
    const cat = categoria.toLowerCase();
    if (cat.includes('hospedaje') || cat.includes('cabaña')) return '🏡';
    if (cat.includes('taller') || cat.includes('artesan')) return '🏺';
    if (cat.includes('recorrido') || cat.includes('guia') || cat.includes('aventura')) return '🌿';
    if (cat.includes('gastronom')) return '🍲';
    return '✨';
  };

  return (
    <div className="dashboard-locatario">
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
          <button type="button" onClick={volverAlInicio} className="dash-btn-salir">
            ← Volver al Inicio
          </button>
        </div>
      </nav>

      <main className="dash-main">
        <div className="dash-banner-ia">
          <span className="ia-icono">✨ Asistente IA:</span>
          <p>¡Prepárate! La temporada alta de invierno se acerca. Te sugerimos habilitar más cupos.</p>
        </div>

        <div className="dash-grid">
          <div className="dash-col-principal">
            <section className="dash-tarjeta">
              <div className="dash-tarjeta-header">
                <h2>Mis Servicios Activos</h2>
                <button
                  type="button"
                  className="btn-nuevo-servicio"
                  onClick={() => navigate('/nuevo-servicio')}
                >
                  + Añadir Servicio
                </button>
              </div>

              {cargandoServicios && (
                <p style={{ color: '#666' }}>Cargando servicios registrados...</p>
              )}

              {!cargandoServicios && errorServicios && (
                <p style={{ color: '#c62828' }}>{errorServicios}</p>
              )}

              {!cargandoServicios && !errorServicios && servicios.length === 0 && (
                <p style={{ color: '#666' }}>
                  Aún no hay servicios registrados. Usa el botón <strong>+ Añadir Servicio</strong> para crear el primero.
                </p>
              )}

              {!cargandoServicios && servicios.length > 0 && (
                <div className="lista-servicios">
                  {servicios.map((srv) => {
                    const idKey = srv.id_servicio || srv.id;
                    const limite = srv.limite_carga ?? 15;
                    const altaDemanda = Number(limite) <= 8;

                    return (
                      <div key={idKey} className="item-servicio">
                        <div className="item-icono">{obtenerIconoCategoria(srv.categoria)}</div>
                        <div className="item-info">
                          <h3>{srv.nombre}</h3>
                          <p>{srv.descripcion}</p>
                          <p style={{ marginTop: '6px', color: '#444', fontWeight: 500 }}>
                            {srv.categoria} · <strong>${Number(srv.precio).toFixed(2)} MXN</strong> · Cupo máx: {limite} pax
                          </p>
                        </div>
                        <span
                          className={`etiqueta-estado ${altaDemanda ? 'estado-alerta' : 'estado-ok'}`}
                        >
                          {altaDemanda ? 'Cupo Limitado' : 'Cupo Disponible'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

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
                  <button type="button" className="btn-chat">💬 Abrir Chat Directo</button>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DashboardLocatario;