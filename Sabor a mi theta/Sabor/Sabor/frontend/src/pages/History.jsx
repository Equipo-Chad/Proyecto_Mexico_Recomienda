import { useNavigate } from "react-router-dom";
import "../styles/history.css";

export default function History() {
  const navigate = useNavigate();
  const historial = JSON.parse(localStorage.getItem("historial")) || [];

  return (
    <div className="history">
      <button className="back-btn" onClick={() => navigate("/home")}>
        ← Volver
      </button>

      <h2>Historial</h2>

      {historial.length === 0 && (
        <p className="history-empty">No hay recetas completadas</p>
      )}

      {historial.map((r, i) => (
        <div key={i} className="history-card">
          <strong>{r.titulo}</strong>
          <span>{r.fecha}</span>

          <button
            className="history-btn"
            onClick={() => navigate(`/recipe/${r.id}`)}
          >
            Ver receta
          </button>
        </div>
      ))}
    </div>
  );
}
