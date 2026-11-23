import React, { useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import ServicioCard from '../components/locatario/ServicioCard';
import { CATEGORIAS } from '../utils/categorias';

// Esta página se muestra DENTRO de LocatarioLayout (ruta /locatario/servicios/nuevo),
// por eso ya no tiene su propia barra de navegación.
export default function NuevoServicio() {
  const navigate = useNavigate();
  const { idLocatario } = useOutletContext();

  const [form, setForm] = useState({
    nombre: '',
    categoria: CATEGORIAS[0],
    precio: '',
    limite_carga: 15,
    descripcion: ''
  });
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  const cambiar = (campo) => (e) => setForm((prev) => ({ ...prev, [campo]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault(); // (en la versión anterior esto estaba después del return)
    setError('');

    if (!idLocatario) {
      setError('No detectamos tu sesión de locatario. Vuelve a iniciar sesión.');
      return;
    }

    setEnviando(true);

    const nuevoServicio = {
      id_locatario: Number(idLocatario),
      nombre: form.nombre.trim(),
      categoria: form.categoria.trim(),
      precio: Number(form.precio),
      limite_carga: form.limite_carga === '' ? 15 : Number(form.limite_carga),
      descripcion: form.descripcion.trim()
    };

    try {
      const res = await fetch('/api/servicios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nuevoServicio)
      });
      const data = await res.json();

      if (res.ok) {
        navigate('/locatario/servicios');
      } else {
        setError(data.error || 'No se pudo guardar el servicio en el servidor.');
      }
    } catch (err) {
      console.warn('Error al conectar con /api/servicios:', err);
      setError('No hay conexión con el backend. Verifica que el servidor esté corriendo.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <>
      <header className="loc-encabezado">
        <h1>Publicar servicio</h1>
        <p>Cuéntales a los turistas qué ofreces. A la derecha ves cómo se verá.</p>
      </header>

      <div className="loc-formulario-grid">
        <form onSubmit={handleSubmit} className="loc-formulario">
          {error && <div className="loc-alerta-error" role="alert">{error}</div>}

          <div className="loc-campo">
            <label htmlFor="nombre">Nombre del servicio</label>
            <input
              id="nombre"
              type="text"
              maxLength={150}
              placeholder="Ej. Taller de barro Petatillo"
              value={form.nombre}
              onChange={cambiar('nombre')}
              required
            />
          </div>

          <div className="loc-fila-campos">
            <div className="loc-campo">
              <label htmlFor="categoria">Categoría</label>
              <select id="categoria" value={form.categoria} onChange={cambiar('categoria')} required>
                {CATEGORIAS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="loc-campo">
              <label htmlFor="precio">Precio por persona (MXN)</label>
              <input
                id="precio"
                type="number"
                step="0.01"
                min="0"
                placeholder="600.00"
                value={form.precio}
                onChange={cambiar('precio')}
                required
              />
            </div>

            <div className="loc-campo">
              <label htmlFor="limite_carga">Máximo de personas</label>
              <input
                id="limite_carga"
                type="number"
                min="1"
                placeholder="15"
                value={form.limite_carga}
                onChange={cambiar('limite_carga')}
              />
            </div>
          </div>

          <div className="loc-campo">
            <label htmlFor="descripcion">Descripción</label>
            <textarea
              id="descripcion"
              rows="5"
              placeholder="En qué consiste, qué incluye, prácticas sustentables y recomendaciones para el visitante."
              value={form.descripcion}
              onChange={cambiar('descripcion')}
              required
            />
          </div>

          <div className="loc-acciones-form">
            <Link to="/locatario/servicios" className="loc-btn loc-btn-secundario">Cancelar</Link>
            <button type="submit" disabled={enviando} className="loc-btn loc-btn-primario">
              {enviando ? 'Guardando…' : 'Publicar servicio'}
            </button>
          </div>
        </form>

        <aside className="loc-previa" aria-label="Vista previa del servicio">
          <p className="loc-previa-titulo">Así lo verá el turista</p>
          <ServicioCard
            servicio={{ ...form, limite_carga: Number(form.limite_carga) || 15 }}
          />
        </aside>
      </div>
    </>
  );
}