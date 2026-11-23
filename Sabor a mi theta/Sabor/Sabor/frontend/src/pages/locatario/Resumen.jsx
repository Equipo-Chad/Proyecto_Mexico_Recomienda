import React from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import useServiciosLocatario from '../../hooks/useServiciosLocatario';
import ServicioCard from '../../components/locatario/ServicioCard';

function saludo() {
  const hora = new Date().getHours();
  if (hora < 12) return 'Buenos días';
  if (hora < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

export default function Resumen() {
  const { usuario, idLocatario } = useOutletContext();
  const { servicios, cargando, error } = useServiciosLocatario(idLocatario);

  const total = servicios.length;
  const cupoTotal = servicios.reduce((suma, s) => suma + (Number(s.limite_carga) || 0), 0);
  const precioPromedio = total
    ? servicios.reduce((suma, s) => suma + Number(s.precio || 0), 0) / total
    : 0;

  return (
    <>
      <header className="loc-encabezado">
        <h1>{saludo()}, {usuario.nombre || 'locatario'}</h1>
        <p>Así van tus servicios en la plataforma.</p>
      </header>

      <div className="loc-banner-ia">
        <strong>Asistente IA</strong>
        <p>La temporada alta de invierno se acerca. Te sugerimos habilitar más cupos.</p>
      </div>

      <section className="loc-metricas" aria-label="Resumen de tus servicios">
        <div className="loc-metrica">
          <strong>{total}</strong>
          <span>servicios publicados</span>
        </div>
        <div className="loc-metrica">
          <strong>{cupoTotal}</strong>
          <span>lugares disponibles en total</span>
        </div>
        <div className="loc-metrica">
          <strong>${precioPromedio.toFixed(2)}</strong>
          <span>precio promedio (MXN)</span>
        </div>
      </section>

      <section>
        <div className="loc-seccion-cabecera">
          <h2>Tus servicios más recientes</h2>
          {total > 0 && <Link to="/locatario/servicios" className="loc-enlace">Ver todos</Link>}
        </div>

        {cargando && <p className="loc-estado">Cargando tus servicios…</p>}
        {!cargando && error && <p className="loc-estado loc-estado-error">{error}</p>}

        {!cargando && !error && total === 0 && (
          <div className="loc-vacio">
            <h3>Aún no publicas ningún servicio</h3>
            <p>Publica el primero para que los turistas puedan encontrarlo y reservarlo.</p>
            <Link to="/locatario/servicios/nuevo" className="loc-btn loc-btn-primario">
              Publicar servicio
            </Link>
          </div>
        )}

        {!cargando && total > 0 && (
          <div className="loc-grid-servicios">
            {servicios.slice(-3).reverse().map((s) => (
              <ServicioCard key={s.id_servicio || s.id} servicio={s} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
