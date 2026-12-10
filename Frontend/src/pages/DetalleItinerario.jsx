import React, { useMemo, useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import BarraNavegacionTurista from './BarraNavegacionTurista';
import {
  obtenerItinerarioPorId,
  obtenerTodosLosItinerarios,
  eliminarItinerarioGuardado,
} from '../utils/itinerariosStorage';
import '../styles/DashboardTurista.css';
import '../styles/HeaderTurista.css';

const formatearMXN = (valor) =>
  Number(valor || 0).toLocaleString('es-MX', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

const DetalleItinerario = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [idUsuario, setIdUsuario] = useState(1);

  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem('usuario') || 'null');
      const datos = raw?.usuario || raw;
      if (datos && (datos.id_usuario || datos.id)) {
        setIdUsuario(datos.id_usuario || datos.id);
      }
    } catch {
      // mantiene respaldo
    }
  }, []);

  const itinerario = useMemo(() => {
    if (location.state?.itinerario) return location.state.itinerario;
    if (id) return obtenerItinerarioPorId(id, idUsuario);
    const todos = obtenerTodosLosItinerarios(idUsuario);
    return todos[0] || null;
  }, [id, idUsuario, location.state]);

  const manejarEliminar = () => {
    if (!itinerario || itinerario.esSugerido) return;
    eliminarItinerarioGuardado(itinerario.id, idUsuario);
    navigate('/turista#itinerarios');
  };

  if (!itinerario) {
    return (
      <div className="turista-dashboard">
        <BarraNavegacionTurista activa="panel" />
        <main className="turista-main">
          <section className="dashboard-panel" style={{ textAlign: 'center', padding: '48px 24px' }}>
            <span className="panel-kicker">ITINERARIOS</span>
            <h2>No encontramos este itinerario</h2>
            <p className="panel-description" style={{ maxWidth: 480, margin: '8px auto 20px' }}>
              Es posible que haya sido eliminado o que aún no hayas generado un plan personalizado.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="viaje-hero-boton"
                onClick={() => navigate('/inicio')}
              >
                Crear itinerario con IA →
              </button>
              <button
                type="button"
                className="preferencias-button"
                style={{ width: 'auto', marginTop: 0 }}
                onClick={() => navigate('/turista#itinerarios')}
              >
                ← Volver al panel
              </button>
            </div>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="turista-dashboard">
      <BarraNavegacionTurista activa="panel" />

      <main className="turista-main">
        {/* ENCABEZADO ESTILO DASHBOARD TURISTA */}
        <section className="viaje-header">
          <div className="viaje-header-bg" aria-hidden="true"></div>
          <div className="viaje-header-degradado" aria-hidden="true"></div>
          <div className="viaje-header-grid" aria-hidden="true"></div>
          <div className="viaje-header-aro" aria-hidden="true"></div>
          <div className="viaje-header-brillo" aria-hidden="true"></div>

          <span className="viaje-hoja viaje-hoja-1" aria-hidden="true">🌿</span>
          <span className="viaje-hoja viaje-hoja-2" aria-hidden="true">🍃</span>

          <div className="viaje-contenido">
            <span className="viaje-eyebrow">
              {itinerario.esSugerido
                ? 'RUTA RECOMENDADA · TURISMO SUSTENTABLE'
                : 'ITINERARIO GENERADO CON INTELIGENCIA ARTIFICIAL'}
            </span>

            <h1 className="viaje-titulo">{itinerario.titulo}</h1>

            <p className="viaje-subtitulo">
              Destino: {itinerario.destino} · {itinerario.duracion_dias}{' '}
              {itinerario.duracion_dias === 1 ? 'día' : 'días'} de experiencias locales
            </p>
          </div>

          <div className="viaje-badge">
            <div className="viaje-badge-fila">
              <span style={{ fontSize: '1.8rem' }} aria-hidden="true">
                {itinerario.icono || '🧭'}
              </span>
              <div>
                <small>PRESUPUESTO ESTIMADO</small>
                <strong>${formatearMXN(itinerario.presupuesto_estimado)} MXN</strong>
              </div>
            </div>

            <div className="viaje-badge-eco">
              <span>✦</span>
              {itinerario.ecoScore || 'Turismo comunitario certificado'}
            </div>
          </div>
        </section>

        {/* BARRA DE ACCIONES RÁPIDAS */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
            marginBottom: '20px',
          }}
        >
          <button
            type="button"
            className="panel-link"
            onClick={() => navigate('/turista#itinerarios')}
          >
            ← Volver a Mis itinerarios
          </button>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {!itinerario.esSugerido && (
              <button
                type="button"
                onClick={manejarEliminar}
                style={{
                  padding: '10px 16px',
                  borderRadius: '12px',
                  border: '1px solid #f2c6c2',
                  background: '#fff5f5',
                  color: '#b42318',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Eliminar itinerario
              </button>
            )}
            <button
              type="button"
              className="viaje-hero-boton"
              style={{ padding: '10px 18px', fontSize: '0.92rem' }}
              onClick={() => navigate('/inicio')}
            >
              Generar nuevo plan con IA →
            </button>
          </div>
        </div>

        {/* TARJETAS DE RESUMEN DEL VIAJE */}
        <section className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon stat-icon-green">📍</div>
            <div>
              <span>Destino</span>
              <strong>{itinerario.destino}</strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon stat-icon-blue">⏳</div>
            <div>
              <span>Duración</span>
              <strong>
                {itinerario.duracion_dias}{' '}
                {itinerario.duracion_dias === 1 ? 'día' : 'días'}
              </strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon stat-icon-neon">✦</div>
            <div>
              <span>Inversión estimada</span>
              <strong>${formatearMXN(itinerario.presupuesto_estimado)} MXN</strong>
            </div>
          </div>
        </section>

        {/* PLAN DÍA POR DÍA */}
        <section className="dashboard-panel" style={{ marginBottom: '24px' }}>
          <div className="panel-heading">
            <div>
              <span className="panel-kicker">AGENDA DETALLADA</span>
              <h2>Plan día por día</h2>
            </div>
            {itinerario.personas && (
              <span className="interes-chip">
                <span>👥</span>
                {itinerario.personas}{' '}
                {itinerario.personas === 1 ? 'persona' : 'personas'}
                {itinerario.viajan_ninos ? ' · Con niños' : ''}
              </span>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', marginTop: '14px' }}>
            {Array.isArray(itinerario.dias) && itinerario.dias.length > 0 ? (
              itinerario.dias.map((diaObj, idxDia) => (
                <article
                  key={diaObj.dia || idxDia}
                  style={{
                    border: '1px solid #dceae3',
                    borderRadius: '18px',
                    padding: '20px',
                    background: '#f9fcfa',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '14px',
                      paddingBottom: '10px',
                      borderBottom: '1px solid #e4efe9',
                    }}
                  >
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '6px 14px',
                        borderRadius: '999px',
                        background: 'linear-gradient(135deg, #065f46, #10b981)',
                        color: '#ffffff',
                        fontWeight: 700,
                        fontSize: '0.9rem',
                      }}
                    >
                      🌿 Día {diaObj.dia || idxDia + 1}
                    </span>

                    <span style={{ fontSize: '0.88rem', color: '#476358', fontWeight: 600 }}>
                      {(diaObj.actividades || []).length}{' '}
                      {(diaObj.actividades || []).length === 1 ? 'actividad' : 'actividades'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {(diaObj.actividades || []).map((act, idxAct) => (
                      <div
                        key={idxAct}
                        style={{
                          background: '#ffffff',
                          border: '1px solid #e1ede7',
                          borderRadius: '14px',
                          padding: '16px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          gap: '16px',
                          flexWrap: 'wrap',
                        }}
                      >
                        <div style={{ flex: '1 1 280px' }}>
                          <h3 style={{ margin: '0 0 6px', color: '#053b32', fontSize: '1.05rem' }}>
                            {act.nombre}
                          </h3>
                          <p style={{ margin: 0, color: '#4b6359', lineHeight: 1.5, fontSize: '0.93rem' }}>
                            {act.descripcion}
                          </p>
                        </div>

                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-end',
                            gap: '8px',
                          }}
                        >
                          <strong style={{ color: '#046c4e', fontSize: '1.02rem' }}>
                            ${formatearMXN(act.costo_estimado)} MXN
                          </strong>

                          {act.servicio_id && (
                            <button
                              type="button"
                              className="itinerario-button"
                              style={{ padding: '8px 14px', fontSize: '0.85rem', width: 'auto' }}
                              onClick={() => navigate(`/servicio/${act.servicio_id}`)}
                            >
                              Ver servicio <span>→</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </article>
              ))
            ) : (
              <p className="panel-description">
                Este itinerario no contiene actividades desglosadas por día.
              </p>
            )}
          </div>
        </section>

        {/* OBSERVACIONES Y RECOMENDACIONES DE LA IA */}
        {Array.isArray(itinerario.observaciones) && itinerario.observaciones.length > 0 && (
          <section className="dashboard-panel" style={{ marginBottom: '24px' }}>
            <div className="panel-heading">
              <div>
                <span className="panel-kicker">CONSEJOS DE VIAJE</span>
                <h2>Recomendaciones para tu ruta</h2>
              </div>
            </div>

            <div className="intereses-container" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
              {itinerario.observaciones.map((obs, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                    padding: '12px 14px',
                    borderRadius: '12px',
                    background: '#f2faf6',
                    color: '#1b4332',
                    fontSize: '0.94rem',
                  }}
                >
                  <span>✦</span>
                  <span>{obs}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        <footer className="dashboard-footer">
          <span>🌿 Komuni</span>
          <span>Turismo comunitario · Viaja consciente</span>
        </footer>
      </main>
    </div>
  );
};

export default DetalleItinerario;