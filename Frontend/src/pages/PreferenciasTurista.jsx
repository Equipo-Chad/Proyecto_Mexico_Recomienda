import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/PreferenciasTurista.css";
import {
  ETIQUETAS_PARTICULARES,
  ETIQUETAS_GENERALES,
  normalizarTextoBase,
} from "../utils/etiquetasPreferencias";

export default function PreferenciasTurista() {
  const navigate = useNavigate();
  const [edad, setEdad] = useState("");
  const [sexo, setSexo] = useState("");
  const [interesesSeleccionados, setInteresesSeleccionados] = useState([]);
  const [busquedaEtiqueta, setBusquedaEtiqueta] = useState("");
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    const sesion = localStorage.getItem("usuario");
    if (!sesion) return;
    try {
      const parsed = JSON.parse(sesion);
      const user = parsed?.usuario || parsed;
      if (user?.edad) setEdad(String(user.edad));
      if (user?.sexo) setSexo(user.sexo);
      if (Array.isArray(user?.intereses)) {
        setInteresesSeleccionados(user.intereses);
      }
    } catch (e) {
      console.error("Error leyendo preferencias previas:", e);
    }
  }, []);

  const toggleInteres = (etiquetaConEmoji) => {
    setInteresesSeleccionados((prev) =>
      prev.includes(etiquetaConEmoji)
        ? prev.filter((item) => item !== etiquetaConEmoji)
        : [...prev, etiquetaConEmoji]
    );
  };

  const particularesFiltradas = useMemo(() => {
    const q = normalizarTextoBase(busquedaEtiqueta);
    if (!q) return ETIQUETAS_PARTICULARES;
    return ETIQUETAS_PARTICULARES.filter(
      (item) =>
        normalizarTextoBase(item.etiqueta).includes(q) ||
        item.palabrasClave.some((kw) => normalizarTextoBase(kw).includes(q))
    );
  }, [busquedaEtiqueta]);

  const generalesFiltradas = useMemo(() => {
    const q = normalizarTextoBase(busquedaEtiqueta);
    if (!q) return ETIQUETAS_GENERALES;
    return ETIQUETAS_GENERALES.filter(
      (item) =>
        normalizarTextoBase(item.etiqueta).includes(q) ||
        item.palabrasClave.some((kw) => normalizarTextoBase(kw).includes(q))
    );
  }, [busquedaEtiqueta]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCargando(true);

    const sesion = localStorage.getItem("usuario");
    const parsed = sesion ? JSON.parse(sesion) : null;
    const usuarioActual = parsed?.usuario || parsed;
    const userId = usuarioActual?.id_usuario || usuarioActual?.id || 1;

    const datosPreferencias = {
      edad,
      sexo,
      intereses: interesesSeleccionados,
    };

    try {
      await fetch(`/api/usuarios/${userId}/preferencias`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datosPreferencias),
      });
    } catch (error) {
      console.warn("Guardando preferencias en sesión local:", error);
    } finally {
      const usuarioActualizado = { ...usuarioActual, ...datosPreferencias };
      localStorage.setItem("usuario", JSON.stringify(usuarioActualizado));
      setCargando(false);
      navigate("/inicio");
    }
  };

  return (
    <div className="pref-container">
      <div className="pref-card">
        <div className="pref-header">
          <h2>🌱 Personaliza tu experiencia</h2>
          <p>
            Elige primero tus actividades específicas favoritas y, si quieres, añade temáticas generales para afinar tus recomendaciones.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="pref-form">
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

          <div className="pref-seccion-intereses">
            <div className="pref-barra-titulo">
              <div>
                <h3>¿Qué actividades te apasionan? ({interesesSeleccionados.length} seleccionadas)</h3>
                <p className="pref-subtexto">Ordenadas de lo particular a lo general:</p>
              </div>
              <input
                type="text"
                className="pref-buscador"
                placeholder="🔍 Buscar actividad (ej. kayak, barro, café, temazcal...)"
                value={busquedaEtiqueta}
                onChange={(e) => setBusquedaEtiqueta(e.target.value)}
              />
            </div>

            <div className="pref-bloque-nivel">
              <span className="pref-etiqueta-nivel">🎯 Experiencias Específicas (Particulares)</span>
              <div className="chips-grid">
                {particularesFiltradas.map((item) => {
                  const valorCompleto = `${item.emoji} ${item.etiqueta}`;
                  const activo = interesesSeleccionados.includes(valorCompleto);

                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`chip-interes ${activo ? "chip-activo" : ""}`}
                      onClick={() => toggleInteres(valorCompleto)}
                    >
                      <span className="chip-emoji">{item.emoji}</span>
                      <span className="chip-texto">{item.etiqueta}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pref-bloque-nivel">
              <span className="pref-etiqueta-nivel">🌎 Temáticas Generales</span>
              <div className="chips-grid">
                {generalesFiltradas.map((item) => {
                  const valorCompleto = `${item.emoji} ${item.etiqueta}`;
                  const activo = interesesSeleccionados.includes(valorCompleto);

                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`chip-interes ${activo ? "chip-activo" : ""}`}
                      onClick={() => toggleInteres(valorCompleto)}
                    >
                      <span className="chip-emoji">{item.emoji}</span>
                      <span className="chip-texto">{item.etiqueta}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pref-acciones">
            <button type="submit" className="btn-guardar-pref" disabled={cargando}>
              {cargando ? "Guardando..." : "Comenzar a explorar 🚀"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
