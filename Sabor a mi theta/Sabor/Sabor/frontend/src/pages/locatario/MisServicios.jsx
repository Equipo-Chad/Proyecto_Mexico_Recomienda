import React from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import useServiciosLocatario from '../../hooks/useServiciosLocatario';
import ServicioCard from '../../components/locatario/ServicioCard';

export default function MisServicios() {
  const { idLocatario } = useOutletContext();
  const { servicios, cargando, error } = useServiciosLocatario(idLocatario);

  return (
    <>
      <header className="loc-encabezado loc-encabezado-fila">
        <div>
          <h1>Mis servicios</h1>
          <p>Actividades, talleres y alojamientos que ofreces a los turistas.</p>
        </div>
        <Link to="/locatario/servicios/nuevo" className="loc-btn loc-btn-primario">
          Publicar servicio
        </Link>
      </header>

      {cargando && <p className="loc-estado">Cargando tus servicios…</p>}
      {!cargando && error && <p className="loc-estado loc-estado-error">{error}</p>}

      {!cargando && !error && servicios.length === 0 && (
        <div className="loc-vacio">
          <h3>Todavía no hay servicios aquí</h3>
          <p>Cuando publiques uno, aparecerá en esta lista y en el sitio de los turistas.</p>
          <Link to="/locatario/servicios/nuevo" className="loc-btn loc-btn-primario">
            Publicar mi primer servicio
          </Link>
        </div>
      )}

      {!cargando && servicios.length > 0 && (
        <div className="loc-grid-servicios">
          {servicios.map((s) => (
            <ServicioCard key={s.id_servicio || s.id} servicio={s} />
          ))}
        </div>
      )}
    </>
  );
}
