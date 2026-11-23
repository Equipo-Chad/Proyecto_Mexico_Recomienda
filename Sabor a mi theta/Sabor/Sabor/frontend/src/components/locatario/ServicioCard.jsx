import React from 'react';
import { iconoCategoria, CUPO_LIMITADO } from '../../utils/categorias';

// Tarjeta de un servicio. Se usa en el listado y en la vista previa del formulario.
export default function ServicioCard({ servicio }) {
  const limite = Number(servicio.limite_carga) || 15;
  const precio = Number(servicio.precio);
  const limitado = limite <= CUPO_LIMITADO;

  return (
    <article className="loc-servicio">
      <div className="loc-servicio-cabecera" aria-hidden="true">
        <span className="loc-servicio-emoji">{iconoCategoria(servicio.categoria)}</span>
        {limitado && <span className="loc-etiqueta-roja">Cupo limitado</span>}
      </div>

      <div className="loc-servicio-cuerpo">
        <p className="loc-servicio-categoria">{servicio.categoria}</p>
        <h3>{servicio.nombre || 'Nombre de tu servicio'}</h3>
        <p className="loc-servicio-desc">
          {servicio.descripcion || 'Aquí aparecerá la descripción que escribas.'}
        </p>
        <div className="loc-servicio-pie">
          <strong>{precio > 0 ? `$${precio.toFixed(2)} MXN` : 'Define un precio'}</strong>
          <span>Hasta {limite} personas</span>
        </div>
      </div>
    </article>
  );
}
