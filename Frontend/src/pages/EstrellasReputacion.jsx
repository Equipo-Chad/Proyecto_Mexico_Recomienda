import React from 'react';

export default function EstrellasReputacion({ puntaje, reputacion }) {
  const raw = puntaje !== undefined && puntaje !== null ? puntaje : reputacion ?? 0;
  const valorNumerico = Number(String(raw).replace(',', '.'));
  const estrellasRedondeadas = Math.max(
    0,
    Math.min(5, Math.round(Number.isFinite(valorNumerico) ? valorNumerico : 0))
  );

  return (
    <div
      className="reputacion-estrellas-fila"
      aria-label={`Reputación de ${estrellasRedondeadas} de 5 estrellas`}
      title={
        estrellasRedondeadas > 0
          ? `${estrellasRedondeadas} de 5 estrellas`
          : 'Sin calificaciones aún'
      }
    >
      <span className="reputacion-label">Reputación:</span>
      <div className="reputacion-estrellas-grupo">
        {[1, 2, 3, 4, 5].map((estrella) => {
          const activa = estrella <= estrellasRedondeadas;
          return (
            <span
              key={estrella}
              className={`${`estrella-reputacion ${activa ? 'activa' : ''} ${activa ? 'estrella-llena' : 'estrella-vacia'}`}`}
            >
              {activa ? '★' : '☆'}
            </span>
          );
        })}
      </div>
    </div>
  );
}
