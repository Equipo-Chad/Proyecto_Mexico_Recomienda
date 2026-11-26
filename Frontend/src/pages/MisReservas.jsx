import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/DashboardTurista.css';

export default function MisReservas() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState({ id_usuario: 1, nombre: 'Turista' });
  const [reservas, setReservas] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let idAct = 1;
    const sesionGuardada = localStorage.getItem('usuario');
    if (sesionGuardada) {
      try {
        const parsed = JSON.parse(sesionGuardada);
        const datos = parsed?.usuario || parsed;
        if (datos && datos.nombre) {
          idAct = datos.id_usuario || datos.id || 1;
          setUsuario({ ...datos, id_usuario: idAct });
        }
      } catch (e) {
        console.error('Error leyendo sesión:', e);
      }
    }

    setCargando(true);
    fetch(`/api/reservas/turista/${idAct}`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setReservas(Array.isArray(data) ? data : []))
      .catch(() => setReservas([]))
      .finally(() => setCargando(false));
  }, []);

  return (
    <div className="turista-dashboard">
      <nav className="turista-navbar">
        <div className="turista-logo">
          <Link to="/inicio">
            <span className="turista-logo-icono">🌿</span>
            <div>
              <strong>Mexico Recomienda</strong>
              <small>Alianza Turismo Komuni</small>
            </div>
          </Link>
        </div>

        <div className="turista-perfil">
          <span className="turista-rol">{usuario.nombre}</span>
          <div className="turista-nav-acciones">
            <Link to="/turista" className="turista-btn-principal">
              Mi Panel
            </Link>
            <button
              type="button"
              onClick={() => navigate('/inicio')}
              className="turista-btn-salir"
            >
              ← Volver al Inicio
            </button>
          </div>
        </div>
      </nav>

      <main className="turista-main">
        <section className="turista-tarjeta">
          <h2>📅 Mis Reservas ({reservas.length})</h2>
          <p className="subtitulo-tarjeta">
            Aquí puedes consultar tus reservaciones confirmadas, pendientes o canceladas.
          </p>

          {cargando ? (
            <p style={{ color: '#666', fontSize: '0.9rem' }}>Cargando tus reservas...</p>
          ) : reservas.length === 0 ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
                padding: '16px',
                backgroundColor: '#fafafa',
                borderRadius: '10px',
                border: '1px solid #eaeaea',
              }}
            >
              <p style={{ margin: 0, color: '#666', fontSize: '0.92rem' }}>
                Aún no tienes reservas registradas.
              </p>
              <button
                type="button"
                onClick={() => navigate('/inicio')}
                style={{
                  width: 'auto',
                  padding: '9px 16px',
                  backgroundColor: '#1F4E3D',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '0.88rem',
                }}
              >
                Buscar experiencias
              </button>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '16px',
                marginTop: '14px',
              }}
            >
              {reservas.map((resv) => (
                <div
                  key={resv.id_reserva}
                  style={{
                    padding: '16px',
                    borderRadius: '12px',
                    border: '1px solid #e0e0e0',
                    backgroundColor: '#fafafa',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '10px',
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '12px',
                          fontWeight: 'bold',
                          padding: '3px 9px',
                          borderRadius: '12px',
                          backgroundColor:
                            resv.estado === 'Cancelada'
                              ? '#fdecea'
                              : resv.estado === 'Pendiente'
                              ? '#fff8e1'
                              : '#e8f5e9',
                          color:
                            resv.estado === 'Cancelada'
                              ? '#b71c1c'
                              : resv.estado === 'Pendiente'
                              ? '#8d6e00'
                              : '#1b5e20',
                        }}
                      >
                        {resv.estado}
                      </span>
                      <span style={{ fontSize: '12px', color: '#666' }}>
                        {resv.fecha_actividad
                          ? new Date(resv.fecha_actividad).toLocaleDateString('es-MX')
                          : 'Fecha por confirmar'}
                      </span>
                    </div>

                    <h3
                      style={{
                        margin: '10px 0 4px 0',
                        fontSize: '16px',
                        color: '#1F2A24',
                      }}
                    >
                      {resv.servicio_nombre}
                    </h3>
                    <p style={{ margin: '0 0 4px 0', fontSize: '13px', color: '#5C6660' }}>
                      Locatario: <strong>{resv.nombre_locatario}</strong> · {resv.categoria}
                    </p>
                    <p style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#1F4E3D' }}>
                      Total: ${Number(resv.monto_total || 0).toFixed(2)} MXN
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    {resv.id_servicio && (
                      <button
                        type="button"
                        onClick={() => navigate(`/servicio/${resv.id_servicio}`)}
                        style={{
                          flex: 1,
                          width: 'auto',
                          padding: '8px 12px',
                          backgroundColor: '#1F4E3D',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontWeight: 600,
                          fontSize: '12.5px',
                        }}
                      >
                        Ver Servicio
                      </button>
                    )}
                    {resv.id_locatario && (
                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/chat/${resv.id_locatario}?locatarioNombre=${encodeURIComponent(
                              resv.nombre_locatario
                            )}${
                              resv.id_servicio
                                ? `&servicioId=${encodeURIComponent(resv.id_servicio)}`
                                : ''
                            }&servicioNombre=${encodeURIComponent(resv.servicio_nombre)}`
                          )
                        }
                        style={{
                          flex: 1,
                          width: 'auto',
                          padding: '8px 12px',
                          backgroundColor: '#2980b9',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontWeight: 600,
                          fontSize: '12.5px',
                        }}
                      >
                        💬 Chat
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}