import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/Inicio.css";

const IMAGEN_FALLBACK =
  "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=500&q=80";

const normalizarFavorito = (item, idx) => ({
  id: item.id_servicio ?? item.id ?? idx,
  titulo: item.nombre || item.titulo || "Experiencia comunitaria",
  ubicacion: item.ubicacion || item.categoria || "Comunidad local",
  categoria: item.categoria || "Experiencia",
  descripcion:
    item.descripcion && String(item.descripcion).trim() !== ""
      ? String(item.descripcion).trim()
      : "Servicio guardado en tus favoritos de Mexico Recomienda.",
  precio: Number(item.precio ?? 0),
  limiteCarga: item.limite_carga ?? 15,
  imagen:
    item.imagen && String(item.imagen).trim() !== ""
      ? item.imagen
      : IMAGEN_FALLBACK,
  rating:
    Number(item.total_resenas ?? 0) > 0 && item.calificacion_promedio != null
      ? `★ ${Number(item.calificacion_promedio).toFixed(1)}`
      : "Sin calificación",
});

export default function Favoritos() {
  const navigate = useNavigate();

  const [usuario, setUsuario] = useState(() => {
    try {
      const raw = localStorage.getItem("usuario");
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const userObj = parsed?.usuario || parsed;
      const idDetectado = userObj?.id_usuario || userObj?.id;
      return idDetectado ? { ...userObj, id_usuario: idDetectado } : null;
    } catch {
      return null;
    }
  });

  const usuarioId = usuario?.id_usuario || usuario?.id || null;

  const [favoritos, setFavoritos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [quitarId, setQuitarId] = useState(null);

  useEffect(() => {
    if (!usuarioId) {
      setCargando(false);
      return;
    }

    let activo = true;
    setCargando(true);
    setError("");

    fetch(`/api/servicios/favoritos/${usuarioId}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (!activo) return;
        const lista = Array.isArray(data) ? data : data.favoritos || [];
        setFavoritos(lista.map(normalizarFavorito));
      })
      .catch(() => {
        if (activo) {
          setError("No se pudieron cargar tus favoritos en este momento.");
        }
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [usuarioId]);

  const manejarQuitarFavorito = async (e, idServicio) => {
    e.stopPropagation();
    if (!usuarioId || quitarId) return;

    setQuitarId(idServicio);
    try {
      const resp = await fetch(`/api/servicios/${idServicio}/favorito`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_usuario: usuarioId }),
      });

      if (resp.ok) {
        const data = await resp.json();
        setFavoritos((prev) =>
          prev.filter((srv) => Number(srv.id) !== Number(idServicio))
        );
        if (Array.isArray(data.favoritos)) {
          const actualizado = { ...usuario, favoritos: data.favoritos };
          setUsuario(actualizado);
          localStorage.setItem("usuario", JSON.stringify(actualizado));
        }
      }
    } finally {
      setQuitarId(null);
    }
  };

  const totalFavoritos = useMemo(() => favoritos.length, [favoritos]);

  return (
    <div className="inicio-contenedor">
      <nav className="navbar">
        <div className="seccion-izquierda">
          <button
            type="button"
            className="btn-panel"
            onClick={() => navigate("/inicio")}
          >
            ← Volver a Inicio
          </button>
        </div>

        <div className="seccion-centro">
          <span
            style={{
              fontWeight: 700,
              color: "#1F4E3D",
              fontSize: "0.95rem",
            }}
          >
            ❤️ Mis Servicios Favoritos ({totalFavoritos})
          </span>
        </div>

        <div className="seccion-derecha logo">
          <Link to="/inicio" className="logo-link-inicio">
            <span className="logo-icono">🌿</span>
            <span>Mexico Recomienda</span>
          </Link>
        </div>
      </nav>

      <main className="main-content">
        <div className="encabezado-seccion">
          <span className="etiqueta-komuni">Tu lista personal</span>
          <h1>Servicios Favoritos</h1>
        </div>

        {!usuarioId ? (
          <div
            style={{
              backgroundColor: "#FFFFFF",
              border: "1px solid #DCEBE4",
              borderRadius: "14px",
              padding: "28px",
              textAlign: "center",
            }}
          >
            <p style={{ marginBottom: "14px", color: "#1F2A24" }}>
              Inicia sesión con tu cuenta para ver y administrar tus servicios favoritos.
            </p>
            <Link to="/login" className="btn-panel">
              Iniciar sesión
            </Link>
          </div>
        ) : cargando ? (
          <p className="sin-resultados">Cargando tus favoritos...</p>
        ) : error ? (
          <p className="sin-resultados">{error}</p>
        ) : favoritos.length === 0 ? (
          <div
            style={{
              backgroundColor: "#FFFFFF",
              border: "1px solid #DCEBE4",
              borderRadius: "14px",
              padding: "32px",
              textAlign: "center",
            }}
          >
            <p style={{ marginBottom: "14px", color: "#4A5851" }}>
              Aún no tienes servicios guardados en favoritos. Explora las experiencias y guarda las que más te gusten.
            </p>
            <button
              type="button"
              onClick={() => navigate("/inicio")}
              style={{
                padding: "9px 18px",
                borderRadius: "999px",
                border: "none",
                backgroundColor: "#1F4E3D",
                color: "#FAF7F2",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Explorar servicios
            </button>
          </div>
        ) : (
          <div className="grid-resultados">
            {favoritos.map((srv) => (
              <div
                key={srv.id}
                className="tarjeta-carrusel"
                onClick={() => navigate(`/servicio/${srv.id}`)}
              >
                <img
                  src={srv.imagen}
                  alt={srv.titulo}
                  className="imagen-servicio"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = IMAGEN_FALLBACK;
                  }}
                />

                <div className="info-servicio">
                  <div className="info-header">
                    <h3>{srv.ubicacion}</h3>
                    <span>{srv.rating}</span>
                  </div>

                  <p className="titulo-servicio">{srv.titulo}</p>
                  <p className="descripcion-servicio">{srv.descripcion}</p>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginTop: "10px",
                      gap: "8px",
                    }}
                  >
                    <p className="precio-servicio" style={{ margin: 0 }}>
                      <strong>${srv.precio} MXN</strong> / persona
                    </p>

                    <button
                      type="button"
                      disabled={quitarId === srv.id}
                      onClick={(e) => manejarQuitarFavorito(e, srv.id)}
                      style={{
                        padding: "5px 11px",
                        borderRadius: "999px",
                        border: "1px solid #C93B4D",
                        backgroundColor: "#FFF3F5",
                        color: "#C93B4D",
                        fontSize: "0.78rem",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      {quitarId === srv.id ? "Quitando..." : "✕ Quitar"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}