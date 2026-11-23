import React from 'react';

// Datos de ejemplo: el backend aún no expone rutas de reservas.
// Cuando exista GET /api/reservas, reemplaza este arreglo por un fetch.
const EJEMPLOS = [
  { id: 1, grupo: '4 turistas', servicio: 'Cabaña ecoturística', cuando: 'En 2 días', estado: 'Confirmada' },
  { id: 2, grupo: '2 turistas', servicio: 'Taller de alfarería tradicional', cuando: 'El sábado', estado: 'Pendiente' },
  { id: 3, grupo: '6 turistas', servicio: 'Recorrido en kayak por manglares', cuando: 'En 2 semanas', estado: 'Confirmada' }
];

export default function Reservas() {
  return (
    <>
      <header className="loc-encabezado">
        <h1>Reservas</h1>
        <p>Los turistas que reservaron tus servicios aparecerán aquí.</p>
      </header>

      <p className="loc-nota">Datos de ejemplo mientras conectamos las reservas reales.</p>

      <ul className="loc-lista-reservas">
        {EJEMPLOS.map((r) => (
          <li key={r.id} className="loc-reserva">
            <div>
              <h3>{r.grupo}</h3>
              <p>{r.servicio}</p>
            </div>
            <p className="loc-reserva-cuando">{r.cuando}</p>
            <span
              className={`loc-pildora ${r.estado === 'Confirmada' ? 'loc-pildora-ok' : 'loc-pildora-neutra'}`}
            >
              {r.estado}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
