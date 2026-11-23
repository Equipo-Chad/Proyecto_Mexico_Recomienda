import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/PreferenciasTurista.css';

const LISTA_INTERESES = [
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
  { id: 'wellness', etiqueta: 'Yoga & Relajación', emoji: '🧘' }
];

export default function PreferenciasTurista() {
  const navigate = useNavigate();
  const [edad, setEdad] = useState('');
  const [sexo, setSexo] = useState('');
  const [interesesSeleccionados, setInteresesSeleccionados] = useState([]);
  const [cargando, setCargando] = useState(false);

  // Alternar selección de intereses
  const toggleInteres = (etiquetaConEmoji) => {
    if (interesesSeleccionados.includes(etiquetaConEmoji)) {
      setInteresesSeleccionados(interesesSeleccionados.filter(item => item !== etiquetaConEmoji));
    } else {
      setInteresesSeleccionados([...interesesSeleccionados, etiquetaConEmoji]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCargando(true);

    const sesion = localStorage.getItem('usuario');
    const usuarioActual = sesion ? JSON.parse(sesion) : null;
    const userId = usuarioActual?.id_usuario || usuarioActual?.id || 1;

    const datosPreferencias = {
      edad,
      sexo,
      intereses: interesesSeleccionados
    };

    try {
      const res = await fetch(`/api/usuarios/${userId}/preferencias`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datosPreferencias)
      });

      if (res.ok) {
        // Actualizamos la sesión local con los nuevos datos
        const usuarioActualizado = { ...usuarioActual, ...datosPreferencias };
        localStorage.setItem('usuario', JSON.stringify(usuarioActualizado));
        navigate('/'); // O a /dashboard-turista según prefieras
      } else {
        // Fallback local si el backend aún no está listo
        const usuarioActualizado = { ...usuarioActual, ...datosPreferencias };
        localStorage.setItem('usuario', JSON.stringify(usuarioActualizado));
        navigate('/');
      }
    } catch (error) {
      console.warn('Backend no disponible, guardando datos localmente:', error);
      const usuarioActualizado = { ...usuarioActual, ...datosPreferencias };
      localStorage.setItem('usuario', JSON.stringify(usuarioActualizado));
      navigate('/');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="pref-container">
      <div className="pref-card">
        <div className="pref-header">
          <h2>🌱 Personaliza tu experiencia</h2>
          <p>Ayúdanos a recomendarte las mejores aventuras ecológicas en México.</p>
        </div>

        <form onSubmit={handleSubmit} className="pref-form">
          {/* Datos demográficos */}
          <div className="pref-demografia">
            <div className="pref-campo">
              <label>Edad</label>
              <input
                type="number"
                min="14"
                max="99"
                placeholder="Ej. 22"
                value={edad}
                onChange={(e) => setEdad(e.target.value)}
                required
              />
            </div>

            <div className="pref-campo">
              <label>Sexo</label>
              <select value={sexo} onChange={(e) => setSexo(e.target.value)} required>
                <option value="">Selecciona...</option>
                <option value="Masculino">Masculino</option>
                <option value="Femenino">Femenino</option>
                <option value="Otro">Otro</option>
                <option value="Prefiero no decir">Prefiero no decir</option>
              </select>
            </div>
          </div>

          {/* Selección de Intereses tipo Chips */}
          <div className="pref-seccion-intereses">
            <h3>¿Qué actividades te apasionan?</h3>
            <p className="pref-subtexto">Selecciona todas las que te gusten:</p>

            <div className="chips-grid">
              {LISTA_INTERESES.map((item) => {
                const valorCompleto = `${item.emoji} ${item.etiqueta}`;
                const activo = interesesSeleccionados.includes(valorCompleto);

                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`chip-interes ${activo ? 'chip-activo' : ''}`}
                    onClick={() => toggleInteres(valorCompleto)}
                  >
                    <span className="chip-emoji">{item.emoji}</span>
                    <span className="chip-texto">{item.etiqueta}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pref-acciones">
            <button type="submit" className="btn-guardar-pref" disabled={cargando}>
              {cargando ? 'Guardando...' : 'Comenzar a explorar 🚀'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}