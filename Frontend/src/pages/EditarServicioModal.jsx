import React, { useState, useMemo } from 'react';

const LISTA_PREFERENCIAS = [
  { id: 'naturaleza', etiqueta: 'Naturaleza & Ecosistemas', emoji: '🌿' },
  { id: 'alpinismo', etiqueta: 'Alpinismo & Senderismo', emoji: '🏔️' },
  { id: 'natacion', etiqueta: 'Natación & Ríos', emoji: '🏊' },
  { id: 'buceo', etiqueta: 'Buceo & Snorkel', emoji: '🤿' },
  { id: 'extremo', etiqueta: 'Deportes Extremos', emoji: '🚵' },
  { id: 'rapel', etiqueta: 'Rapel & Escalada', emoji: '🧗' },
  { id: 'animales', etiqueta: 'Fauna & Avistamiento', emoji: '🐾' },
  { id: 'arte', etiqueta: 'Arte & Exposiciones', emoji: '🎨' },
  { id: 'pintura', etiqueta: 'Pintura & Artesanías', emoji: '🖌️' },
  { id: 'motocicletas', etiqueta: 'Rutas en Moto / ATV', emoji: '🏍️' },
  { id: 'gastronomia', etiqueta: 'Comida Tradicional', emoji: '☕' },
  { id: 'camping', etiqueta: 'Camping & Glamping', emoji: '⛺' },
  { id: 'historia', etiqueta: 'Sitios Históricos', emoji: '🏛️' },
  { id: 'wellness', etiqueta: 'Yoga & Relajación', emoji: '🧘' },
];

const normalizarTexto = (str = '') =>
  String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

export default function EditorServicioLocatario({ servicio, onGuardado, onCancelar }) {
  const idServicio = servicio.id_servicio ?? servicio.id;
  const etiquetasIniciales = Array.isArray(servicio.etiquetas) ? servicio.etiquetas : [];

  const [descripcion, setDescripcion] = useState(servicio.descripcion || '');
  const [estado, setEstado] = useState(servicio.estado || 'Activo');
  const [etiquetas, setEtiquetas] = useState(etiquetasIniciales);
  const [busqueda, setBusqueda] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  const opcionesFiltradas = useMemo(() => {
    const q = normalizarTexto(busqueda);
    return LISTA_PREFERENCIAS.filter((item) => {
      const texto = `${item.emoji} ${item.etiqueta}`;
      return !q || normalizarTexto(texto).includes(q) || normalizarTexto(item.id).includes(q);
    });
  }, [busqueda]);

  const toggleEtiqueta = (etq) => {
    setEtiquetas((prev) =>
      prev.includes(etq) ? prev.filter((x) => x !== etq) : [...prev, etq]
    );
  };

  const handleGuardar = async (e) => {
    e.preventDefault();
    setError('');
    setGuardando(true);

    try {
      const res = await fetch(`/api/servicios/${idServicio}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          descripcion: descripcion.trim(),
          estado,
          etiquetas,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo actualizar el servicio');
      }

      if (onGuardado) {
        onGuardado(data.servicio || { ...servicio, descripcion, estado, etiquetas });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <form
      onSubmit={handleGuardar}
      style={{
        backgroundColor: '#FAF7F2',
        border: '1px solid #DDD4C4',
        borderRadius: '12px',
        padding: '16px',
        marginTop: '12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      <h4 style={{ margin: 0, color: '#1F4E3D' }}>
        Editar: {servicio.nombre || servicio.titulo}
      </h4>

      {error && <div style={{ color: '#A93226', fontSize: '0.88rem' }}>{error}</div>}

      <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.9rem', fontWeight: 600 }}>
        Estado del servicio
        <select
          value={estado}
          onChange={(e) => setEstado(e.target.value)}
          style={{ padding: '8px', borderRadius: '8px', border: '1px solid #D5CCC0' }}
        >
          <option value="Activo">Activo</option>
          <option value="En mantenimiento">En mantenimiento</option>
          <option value="Desactivado">Desactivado</option>
        </select>
      </label>

      <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.9rem', fontWeight: 600 }}>
        Descripción
        <textarea
          rows="3"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          required
          style={{ padding: '8px', borderRadius: '8px', border: '1px solid #D5CCC0' }}
        />
      </label>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>
          Etiquetas / Preferencias ({etiquetas.length})
        </span>
        <input
          type="text"
          placeholder="Buscar preferencia para agregar o quitar..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          style={{ padding: '8px', borderRadius: '8px', border: '1px solid #D5CCC0' }}
        />

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {opcionesFiltradas.map((item) => {
            const valor = `${item.emoji} ${item.etiqueta}`;
            const activa = etiquetas.includes(valor);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleEtiqueta(valor)}
                style={{
                  padding: '5px 10px',
                  borderRadius: '16px',
                  border: activa ? '1.5px solid #1F4E3D' : '1px solid #D5CCC0',
                  backgroundColor: activa ? '#1F4E3D' : '#FFFFFF',
                  color: activa ? '#FAF7F2' : '#1F2A24',
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                }}
              >
                {valor} {activa ? '✕' : '+'}
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
        {onCancelar && (
          <button
            type="button"
            onClick={onCancelar}
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              border: '1px solid #D5CCC0',
              backgroundColor: '#FFFFFF',
              cursor: 'pointer',
            }}
          >
            Cancelar
          </button>
        )}
        <button
          type="submit"
          disabled={guardando}
          style={{
            padding: '8px 16px',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: '#1F4E3D',
            color: '#FAF7F2',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          {guardando ? 'Guardando...' : 'Guardar cambios'}
        </button>
      </div>
    </form>
  );
}