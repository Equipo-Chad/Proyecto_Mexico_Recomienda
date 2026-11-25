import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import MetodosPago from "./MetodosPago";

export default function DetalleServicio() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [servicio, setServicio] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [mostrarPagos, setMostrarPagos] = useState(false);

  // Estados para calificación por estrellas
  const [estrellasSeleccionadas, setEstrellasSeleccionadas] = useState(0);
  const [estrellasHover, setEstrellasHover] = useState(0);
  const [enviandoCalificacion, setEnviandoCalificacion] = useState(false);
  const [mensajeCalificacion, setMensajeCalificacion] = useState("");

  // Estados para comentarios entre clientes
  const [comentarios, setComentarios] = useState([]);
  const [nuevoComentario, setNuevoComentario] = useState("");
  const [enviandoComentario, setEnviandoComentario] = useState(false);
  const [mensajeComentario, setMensajeComentario] = useState("");

  const IMAGEN_RESPALDO_SERVICIO =
    "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=800&q=80";

  // Estados para sistema de reportes
  const [mostrarReporte, setMostrarReporte] = useState(false);
  const [motivoReporte, setMotivoReporte] = useState("Incumplimiento de normas ambientales / límite de carga");
  const [descripcionReporte, setDescripcionReporte] = useState("");
  const [enviandoReporte, setEnviandoReporte] = useState(false);
  const [mensajeReporte, setMensajeReporte] = useState("");

  const catalogoServiciosRespaldo = {
    "1": {
      id: 1,
      titulo: "Cabaña Ecoturística en el Bosque",
      ubicacion: "Mazamitla, Jalisco",
      precio: 1200,
      rating: 4.8,
      totalResenas: 12,
      locatarioId: "Don_Juan_Perez",
      locatarioNombre: "Don Juan Pérez",
      imagen: "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=500&q=80",
      descripcion: "Disfruta de una estancia sustentable rodeada de pinos y naturaleza. Incluye fogata ecológica, desayuno con productos locales de la región y senderismo libre.",
      incluye: ["Desayuno artesanal", "Caminata nocturna", "Estacionamiento privado"],
      cupoMaximo: "4 personas",
      limite_carga: 4
    },
    "2": {
      id: 2,
      titulo: "Taller de Alfarería Tradicional",
      ubicacion: "Tzintzuntzan, Michoacán",
      precio: 400,
      rating: 4.9,
      totalResenas: 8,
      locatarioId: "Dona_Maria",
      locatarioNombre: "Doña María",
      imagen: "https://media.istockphoto.com/id/2210252234/es/foto/dos-sillas-de-playa-vac%C3%ADas-en-un-d%C3%ADa-soleado-de-verano-en-la-playa-de-punta-cana-rep%C3%BAblica.jpg?s=612x612&w=0&k=20&c=iTzLFcH_lmKdMXGfhEMgJfMrfYHMb0vsciFW_TuDYew=",
      descripcion: "Aprende las técnicas ancestrales de moldeado de barro decorativo impartido por maestros artesanos locales. Te llevas tu propia pieza terminada.",
      incluye: ["Materiales de barro y pigmentos", "Herramientas de grabado", "Pieza terminada para llevar"],
      cupoMaximo: "8 personas por sesión",
      limite_carga: 8
    },
    "3": {
      id: 3,
      titulo: "Recorrido en Kayak por Manglares",
      ubicacion: "Celestún, Yucatán",
      precio: 850,
      rating: 4.7,
      totalResenas: 15,
      locatarioId: "Don_Pedro_Guias",
      locatarioNombre: "Don Pedro Guías",
      imagen: "https://media.istockphoto.com/id/1453838542/es/foto/%C3%BAltima-luz-en-el-monte-sneffels.jpg?s=612x612&w=0&k=20&c=UkshSva1eblGAsQP_pduLIt6RtpHgCRHMzsNbLnUSm8=",
      descripcion: "Explora los canales y manglares protegidos observando la fauna silvestre en su hábitat natural, incluyendo avistamiento guiado de flamencos rosas.",
      incluye: ["Equipo de kayak y chaleco", "Guía certificado comunitarios", "Hidratación y fruta"],
      cupoMaximo: "6 personas",
      limite_carga: 6
    },
    "4": {
      id: 4,
      titulo: "Hospedaje Sustentable Comunitario",
      ubicacion: "Sierra Gorda, Querétaro",
      precio: 950,
      rating: 5.0,
      totalResenas: 6,
      locatarioId: "Cooperativa_Sierra",
      locatarioNombre: "Cooperativa Sierra Gorda",
      imagen: "https://images.unsplash.com/photo-1449844908441-8829872d2607?w=500&q=80",
      descripcion: "Conecta con la naturaleza en un hospedaje 100% impulsado por energía solar y recolección pluvial gestionado por la comunidad local.",
      incluye: ["Habitación privada con vista a la sierra", "Uso de ecotécnicas", "Tours botánicos"],
      cupoMaximo: "2 personas",
      limite_carga: 2
    },
    "5": {
      id: 5,
      titulo: "Ruta del Café y Cascadas",
      ubicacion: "Cuetzalan, Puebla",
      precio: 650,
      rating: 4.9,
      totalResenas: 19,
      locatarioId: "Finca_Cuetzalan",
      locatarioNombre: "Finca Cuetzalan",
      imagen: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=500&q=80",
      descripcion: "Caminata por cafetales orgánicos, demostración del proceso de tostado artesanal y recorrido hacia las cascadas sagradas de la región.",
      incluye: ["Cata de café orgánico", "Acceso a cascadas", "Guía local traductores en lengua náhuatl"],
      cupoMaximo: "10 personas",
      limite_carga: 10
    }
  };

  useEffect(() => {
    setCargando(true);

    fetch(`/api/servicios/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Servicio no encontrado en BD");
        return res.json();
      })
      .then((data) => {
        const cupoNum = Number(data.limite_carga || data.cupoMaximo);
        setServicio({
          id: data.id || data.id_servicio || id,
          titulo: data.titulo || data.nombre,
          ubicacion: data.ubicacion || "Ubicación comunitaria",
          precio: data.precio,
          rating: Number(data.calificacion_promedio || data.rating || 5.0),
          totalResenas: Number(data.total_resenas || 0),
          locatarioId: data.id_locatario || "Don_Juan_Perez",
          locatarioNombre: data.Usuario?.nombre || data.locatarioNombre || "Locatario Local",
          imagen:
            data.imagen && String(data.imagen).trim() !== ""
              ? data.imagen
              : IMAGEN_RESPALDO_SERVICIO,
          descripcion: data.descripcion,
          incluye: data.incluye || ["Guía certificado", "Acceso a la experiencia"],
          cupoMaximo: data.cupoMaximo || data.limite_carga || "Cupo estándar",
          limite_carga: Number.isFinite(cupoNum) && cupoNum > 0 ? cupoNum : null
        });
        setCargando(false);
      })
      .catch(() => {
        const fallback = catalogoServiciosRespaldo[id] || catalogoServiciosRespaldo["1"];
        setServicio(fallback);
        setCargando(false);
      });

    fetch(`/api/servicios/${id}/comentarios`)
      .then((res) => (res.ok ? res.json() : []))
      .then((lista) => setComentarios(Array.isArray(lista) ? lista : []))
      .catch(() => setComentarios([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (cargando) {
    return (
      <p style={{ textAlign: "center", marginTop: "50px" }}>
        Cargando detalles del servicio...
      </p>
    );
  }

  const sesionUsuario = localStorage.getItem("usuario");
  const usuario = sesionUsuario ? JSON.parse(sesionUsuario) : null;
  const usuarioId = usuario?.id_usuario || usuario?.id || null;

  const manejarCalificar = async (valor) => {
    if (enviandoCalificacion) return;
    setEstrellasSeleccionadas(valor);
    setEnviandoCalificacion(true);
    setMensajeCalificacion("");

    try {
      const resp = await fetch(`/api/servicios/${servicio.id}/calificar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ calificacion: valor, id_usuario: usuarioId })
      });
      const data = await resp.json();

      if (resp.ok) {
        setServicio((prev) => ({
          ...prev,
          rating: data.calificacion_promedio ?? valor,
          totalResenas: data.total_resenas ?? (prev.totalResenas || 0) + 1
        }));
        setMensajeCalificacion(`¡Gracias! Calificaste este servicio con ${valor} estrella${valor > 1 ? "s" : ""}.`);
      } else {
        setMensajeCalificacion(data.error || "No se pudo registrar tu calificación.");
      }
    } catch {
      const totalActual = servicio.totalResenas || 0;
      const nuevoTotal = totalActual + 1;
      const nuevoPromedio = Number(
        (((servicio.rating || 5) * totalActual + valor) / nuevoTotal).toFixed(2)
      );
      setServicio((prev) => ({ ...prev, rating: nuevoPromedio, totalResenas: nuevoTotal }));
      setMensajeCalificacion(`Calificación de ${valor} estrella${valor > 1 ? "s" : ""} registrada.`);
    } finally {
      setEnviandoCalificacion(false);
    }
  };

  const manejarPublicarComentario = async (e) => {
    e.preventDefault();
    if (!nuevoComentario.trim() || enviandoComentario) return;

    setEnviandoComentario(true);
    setMensajeComentario("");

    try {
      const resp = await fetch(`/api/servicios/${servicio.id}/comentarios`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_usuario: usuarioId,
          autor_nombre: usuario?.nombre || "Viajero",
          contenido: nuevoComentario.trim()
        })
      });
      const data = await resp.json();

      if (resp.ok) {
        setComentarios((prev) => [data, ...prev]);
        setNuevoComentario("");
        setMensajeComentario("Comentario publicado correctamente.");
      } else {
        setMensajeComentario(data.error || "No se pudo publicar el comentario.");
      }
    } catch {
      setMensajeComentario("Error de conexión al publicar tu comentario.");
    } finally {
      setEnviandoComentario(false);
    }
  };

  const manejarEnviarReporte = async (e) => {
    e.preventDefault();
    if (!descripcionReporte.trim()) {
      setMensajeReporte("Por favor describe el motivo de tu reporte.");
      return;
    }

    setEnviandoReporte(true);
    setMensajeReporte("");

    try {
      const resp = await fetch(`/api/servicios/${servicio.id}/reportar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_usuario: usuarioId,
          motivo: motivoReporte,
          descripcion: descripcionReporte.trim()
        })
      });
      const data = await resp.json();

      if (resp.ok) {
        setMensajeReporte(data.mensaje || "Reporte enviado correctamente.");
        setDescripcionReporte("");
        setTimeout(() => setMostrarReporte(false), 1800);
      } else {
        setMensajeReporte(data.error || "No se pudo enviar el reporte.");
      }
    } catch {
      setMensajeReporte("Error de conexión al intentar enviar el reporte.");
    } finally {
      setEnviandoReporte(false);
    }
  };

  return (
    <div
      style={{
        maxWidth: "700px",
        margin: "30px auto",
        padding: "25px",
        backgroundColor: "#fff",
        borderRadius: "12px",
        boxShadow: "0 4px 15px rgba(0,0,0,0.12)",
        fontFamily: "sans-serif"
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
        <button
          onClick={() => navigate("/inicio")}
          style={{
            padding: "8px 16px",
            backgroundColor: "#95a5a6",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
            fontWeight: "bold"
          }}
        >
          ← Volver
        </button>

        <button
          onClick={() => {
            setMostrarReporte((prev) => !prev);
            setMensajeReporte("");
          }}
          style={{
            padding: "8px 14px",
            backgroundColor: "#fff5f5",
            color: "#c0392b",
            border: "1px solid #e74c3c",
            borderRadius: "5px",
            cursor: "pointer",
            fontSize: "13px",
            fontWeight: "bold"
          }}
        >
          {mostrarReporte ? "Cancelar reporte" : "⚠️ Reportar servicio"}
        </button>
      </div>

      {/* Formulario desplegable de reporte */}
      {mostrarReporte && (
        <form
          onSubmit={manejarEnviarReporte}
          style={{
            marginBottom: "20px",
            padding: "16px",
            backgroundColor: "#fff8f8",
            border: "1px solid #f5c6cb",
            borderRadius: "8px"
          }}
        >
          <h3 style={{ margin: "0 0 10px 0", color: "#c0392b", fontSize: "16px" }}>
            Reportar irregularidad en este servicio
          </h3>

          <label style={{ display: "block", fontSize: "13px", fontWeight: "bold", color: "#333", marginBottom: "5px" }}>
            Motivo del reporte:
          </label>
          <select
            value={motivoReporte}
            onChange={(e) => setMotivoReporte(e.target.value)}
            style={{
              width: "100%",
              padding: "8px",
              borderRadius: "5px",
              border: "1px solid #ccc",
              marginBottom: "10px",
              fontSize: "13px"
            }}
          >
            <option value="Incumplimiento de normas ambientales / límite de carga">
              Incumplimiento de normas ambientales / límite de carga
            </option>
            <option value="Información falsa o engañosa">Información falsa o engañosa</option>
            <option value="Cobro indebido o precio alterado">Cobro indebido o precio alterado</option>
            <option value="Mal trato o falta de seguridad">Mal trato o falta de seguridad</option>
            <option value="Otro">Otro</option>
          </select>

          <label style={{ display: "block", fontSize: "13px", fontWeight: "bold", color: "#333", marginBottom: "5px" }}>
            Descripción detallada:
          </label>
          <textarea
            rows="3"
            placeholder="Describe qué ocurrió para que el equipo de supervisión lo revise..."
            value={descripcionReporte}
            onChange={(e) => setDescripcionReporte(e.target.value)}
            style={{
              width: "100%",
              padding: "8px",
              borderRadius: "5px",
              border: "1px solid #ccc",
              marginBottom: "10px",
              fontSize: "13px",
              boxSizing: "border-box"
            }}
          />

          <button
            type="submit"
            disabled={enviandoReporte}
            style={{
              padding: "9px 16px",
              backgroundColor: "#c0392b",
              color: "white",
              border: "none",
              borderRadius: "5px",
              fontWeight: "bold",
              fontSize: "13px",
              cursor: enviandoReporte ? "not-allowed" : "pointer"
            }}
          >
            {enviandoReporte ? "Enviando reporte..." : "Enviar reporte"}
          </button>

          {mensajeReporte && (
            <p style={{ margin: "10px 0 0 0", fontSize: "13px", color: "#2c3e50", fontWeight: "bold" }}>
              {mensajeReporte}
            </p>
          )}
        </form>
      )}

      <div
        style={{
          height: "260px",
          overflow: "hidden",
          borderRadius: "10px",
          marginBottom: "20px"
        }}
      >
        <img
          src={servicio.imagen || IMAGEN_RESPALDO_SERVICIO}
          alt={servicio.titulo}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = IMAGEN_RESPALDO_SERVICIO;
          }}
        />
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ color: "#16a085", margin: 0, fontSize: "24px" }}>{servicio.titulo}</h1>
        <span style={{ fontSize: "16px", color: "#f39c12", fontWeight: "bold" }}>
          ⭐ {Number(servicio.rating).toFixed(1)}{" "}
          <span style={{ fontSize: "12px", color: "#7f8c8d", fontWeight: "normal" }}>
            ({servicio.totalResenas || 0})
          </span>
        </span>
      </div>

      <p style={{ color: "#7f8c8d", fontSize: "14px", marginTop: "5px" }}>
        📍 {servicio.ubicacion}
      </p>

      <p style={{ fontSize: "15px", color: "#444", lineHeight: "1.6", margin: "15px 0" }}>
        {servicio.descripcion}
      </p>

      {/* Detalles adicionales específicos */}
      <div
        style={{
          margin: "20px 0",
          padding: "15px",
          backgroundColor: "#f8f9fa",
          borderRadius: "8px",
          borderLeft: "4px solid #16a085"
        }}
      >
        <p style={{ margin: "4px 0", color: "#2c3e50" }}>
          <strong>Ofrecido por:</strong> {servicio.locatarioNombre}
        </p>
        <p style={{ margin: "4px 0", color: "#2c3e50" }}>
          <strong>Capacidad máxima:</strong> {servicio.cupoMaximo}
        </p>
        <p
          style={{
            margin: "4px 0",
            color: "#e67e22",
            fontSize: "18px",
            fontWeight: "bold"
          }}
        >
          ${servicio.precio} MXN{" "}
          <span style={{ fontSize: "12px", color: "#7f8c8d", fontWeight: "normal" }}>
            / precio por actividad
          </span>
        </p>

        {servicio.incluye && (
          <div style={{ marginTop: "10px" }}>
            <strong style={{ fontSize: "13px", color: "#333" }}>Esta actividad incluye:</strong>
            <ul style={{ margin: "5px 0 0 20px", padding: 0, fontSize: "13px", color: "#555" }}>
              {servicio.incluye.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Sistema de calificación interactivo de 5 estrellas */}
      <div
        style={{
          margin: "0 0 20px 0",
          padding: "14px 16px",
          backgroundColor: "#fef9e7",
          borderRadius: "8px",
          border: "1px solid #f9e79f",
          display: "flex",
          flexDirection: "column",
          gap: "6px"
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
          <strong style={{ fontSize: "14px", color: "#7d6608" }}>
            Califica esta experiencia sustentable:
          </strong>

          <div style={{ display: "flex", gap: "4px" }}>
            {[1, 2, 3, 4, 5].map((estrella) => {
              const activa = estrella <= (estrellasHover || estrellasSeleccionadas);
              return (
                <button
                  key={estrella}
                  type="button"
                  title={`Calificar con ${estrella} estrella${estrella > 1 ? "s" : ""}`}
                  onMouseEnter={() => setEstrellasHover(estrella)}
                  onMouseLeave={() => setEstrellasHover(0)}
                  onClick={() => manejarCalificar(estrella)}
                  disabled={enviandoCalificacion}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "24px",
                    lineHeight: 1,
                    padding: "2px",
                    color: activa ? "#f39c12" : "#d0d3d4",
                    transition: "transform 0.1s ease"
                  }}
                >
                  ★
                </button>
              );
            })}
          </div>
        </div>

        {mensajeCalificacion && (
          <span style={{ fontSize: "13px", color: "#1e8449", fontWeight: "bold" }}>
            {mensajeCalificacion}
          </span>
        )}
      </div>

      {/* Acciones principales */}
      <div style={{ display: "flex", gap: "12px" }}>
        <button
          onClick={() =>
            navigate(
              `/chat/${servicio.locatarioId}?locatarioNombre=${encodeURIComponent(
                servicio.locatarioNombre || ""
              )}&servicioId=${encodeURIComponent(servicio.id)}&servicioNombre=${encodeURIComponent(
                servicio.titulo || ""
              )}`
            )
          }
          style={{
            flex: 1,
            padding: "12px",
            backgroundColor: "#2980b9",
            color: "white",
            border: "none",
            borderRadius: "6px",
            fontSize: "14px",
            fontWeight: "bold",
            cursor: "pointer"
          }}
        >
          💬 Chatear con el Locatario
        </button>

        <button
          onClick={() => setMostrarPagos((prev) => !prev)}
          style={{
            flex: 1,
            padding: "12px",
            backgroundColor: "#16a085",
            color: "white",
            border: "none",
            borderRadius: "6px",
            fontSize: "14px",
            fontWeight: "bold",
            cursor: "pointer"
          }}
        >
          {mostrarPagos ? "Ocultar Métodos de Pago" : "Reservar y Pagar"}
        </button>
      </div>

      {/* Módulo de métodos de pago */}
      {mostrarPagos && <MetodosPago servicio={servicio} usuarioId={usuarioId} />}

      {/* Sección de comentarios entre clientes */}
      <div
        style={{
          marginTop: "24px",
          paddingTop: "18px",
          borderTop: "1px solid #ecf0f1"
        }}
      >
        <h3 style={{ margin: "0 0 12px 0", fontSize: "17px", color: "#2c3e50" }}>
          💬 Comentarios de viajeros ({comentarios.length})
        </h3>

        <form onSubmit={manejarPublicarComentario} style={{ marginBottom: "16px" }}>
          <textarea
            rows="2"
            placeholder={
              usuario
                ? `Comparte tu experiencia como ${usuario.nombre}...`
                : "Escribe tu opinión o recomendación sobre este servicio..."
            }
            value={nuevoComentario}
            onChange={(e) => setNuevoComentario(e.target.value)}
            style={{
              width: "100%",
              padding: "10px",
              borderRadius: "6px",
              border: "1px solid #ccc",
              fontSize: "13px",
              boxSizing: "border-box",
              marginBottom: "8px"
            }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "12px", color: "#16a085", fontWeight: "bold" }}>
              {mensajeComentario}
            </span>
            <button
              type="submit"
              disabled={enviandoComentario || !nuevoComentario.trim()}
              style={{
                padding: "8px 16px",
                backgroundColor: "#16a085",
                color: "white",
                border: "none",
                borderRadius: "6px",
                fontSize: "13px",
                fontWeight: "bold",
                cursor: enviandoComentario ? "not-allowed" : "pointer"
              }}
            >
              {enviandoComentario ? "Publicando..." : "Publicar comentario"}
            </button>
          </div>
        </form>

        {comentarios.length === 0 ? (
          <p style={{ fontSize: "13px", color: "#7f8c8d", margin: 0 }}>
            Aún no hay comentarios. ¡Sé el primero en compartir tu experiencia!
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {comentarios.map((com) => (
              <div
                key={com.id_comentario}
                style={{
                  padding: "12px",
                  backgroundColor: "#f8f9fa",
                  borderRadius: "8px",
                  border: "1px solid #ebedef"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                  <strong style={{ fontSize: "13px", color: "#2c3e50" }}>
                    👤 {com.autor_nombre}
                  </strong>
                  {com.createdAt && (
                    <span style={{ fontSize: "11px", color: "#7f8c8d" }}>
                      {new Date(com.createdAt).toLocaleDateString("es-MX")}
                    </span>
                  )}
                </div>
                <p style={{ margin: 0, fontSize: "13px", color: "#444", lineHeight: "1.45" }}>
                  {com.contenido}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}