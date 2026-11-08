import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "../styles/recipeDetails.css";
import { AlertTriangle, ArrowLeft } from "lucide-react";

export default function RecipeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [receta, setReceta] = useState(null);
  const [error, setError] = useState("");

  const usuario = JSON.parse(localStorage.getItem("usuario")) || {};
  const alergiasUsuario = Array.isArray(usuario.alergias)
    ? usuario.alergias.map(a => a.toLowerCase())
    : [];

  useEffect(() => {
    const cargarReceta = async () => {
      try {
        const response = await fetch(`/api/recetas/${id}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Error al cargar receta");
        }

        console.log("RECETA RECIBIDA:", data);
        setReceta(data);

      } catch (err) {
        console.error(err);
        setError("No se pudo cargar la receta");
      }
    };

    cargarReceta();
  }, [id]);

  if (error) return <p>{error}</p>;
  if (!receta) return <p>Cargando receta...</p>;

  // 🔥 PROTECCIÓN TOTAL
  const ingredientes = Array.isArray(receta.Ingredientes)
    ? receta.Ingredientes
    : [];

  const alergiasDetectadas = ingredientes.filter((ing) =>
    alergiasUsuario.some((a) =>
      ing.Nombre?.toLowerCase().includes(a)
    )
  );

  return (
    <div className="recipe-details">
      <ArrowLeft
        size={26}
        className="back-btn"
        onClick={() => navigate("/home")}
      />

      <img
        src={receta.imagen_url || "/placeholder.jpg"}
        alt={receta.titulo}
        className="detail-img"
      />

      <h1>{receta.titulo}</h1>
      <p className="time">⏱ {receta.Tiempo} min</p>
      <p className="description">{receta.Descripcion}</p>

      {alergiasDetectadas.length > 0 && (
        <div className="alert-box">
          <AlertTriangle size={22} />
          <div>
            <strong>Advertencia</strong>
            <p>
              Esta receta contiene ingredientes relacionados con tus alergias:{" "}
              <span>
                {alergiasDetectadas.map(a => a.Nombre).join(", ")}
              </span>
            </p>
          </div>
        </div>
      )}

      <h3>Ingredientes</h3>
      <ul>
        {ingredientes.map((ing) => (
          <li key={ing.id_ingrediente}>{ing.Nombre}</li>
        ))}
      </ul>

      <h3>Utensilios</h3>
      <p>{receta.Utensilios}</p>

      <h3>Preparación</h3>
      <p>{receta.Instrucciones}</p>

      <button className="complete-btn">Terminé la receta</button>
    </div>
  );
}
