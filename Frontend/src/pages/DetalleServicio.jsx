import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import MetodosPago from "../components/MetodosPago"; // Si está en la misma carpeta usa "./MetodosPago"

export default function DetalleServicio() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [servicio, setServicio] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [mostrarPago, setMostrarPago] = useState(false);

  const catalogoServiciosRespaldo = {
    "1": {
      id: 1,
      titulo: "Cabaña Ecoturística en el Bosque",
      ubicacion: "Mazamitla, Jalisco",
      precio: 1200,
      rating: 4.8,
      locatarioId: "Don_Juan_Perez",
      locatarioNombre: "Don Juan Pérez",
      imagen: "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=500&q=80",
      descripcion:
        "Disfruta de una estancia sustentable rodeada de pinos y naturaleza. Incluye fogata ecológica, desayuno con productos locales de la región y senderismo libre.",
      incluye: ["Desayuno artesanal", "Caminata nocturna", "Estacionamiento privado"],
      cupoMaximo: "4 personas",
      limite_carga: 4,
    },
    "2": {
      id: 2,
      titulo: "Taller de Alfarería Tradicional",
      ubicacion: "Tzintzuntzan, Michoacán",
      precio: 400,
      rating: 4.9,
      locatarioId: "Dona_Maria",
      locatarioNombre: "Doña María",
      imagen: "https://images.unsplash.com/photo-1610719875537-c812163b0b75?w=500&q=80",
      descripcion:
        "Aprende las técnicas ancestrales de moldeado de barro decorativo impartido por maestros artesanos locales. Te llevas tu propia pieza terminada.",
      incluye: ["Materiales de barro y pigmentos", "Herramientas de grabado", "Pieza terminada para llevar"],
      cupoMaximo: "8 personas por sesión",
      limite_carga: 8,
    },
    "3": {
      id: 3,
      titulo: "Recorrido en Kayak por Manglares",
      ubicacion: "Celestún, Yucatán",
      precio: 850,
      rating: 4.7,
      locatarioId: "Don_Pedro_Guias",
      locatarioNombre: "Don Pedro Guías",
      imagen: "https://images.unsplash.com/photo-1455729571761-46ce36e67dbd?w=500&q=80",
      descripcion:
        "Explora los canales y manglares protegidos observando la fauna silvestre en su hábitat natural, incluyendo avistamiento guiado de flamencos rosas.",
      incluye: ["Equipo de kayak y chaleco", "Guía certificado comunitario", "Hidratación y fruta"],
      cupoMaximo: "6 personas",
      limite_carga: 6,
    },
    "4": {
      id: 4,
      titulo: "Hospedaje Sustentable Comunitario",
      ubicacion: "Sierra Gorda, Querétaro",
      precio: 950,
      rating: 5.0,
      locatarioId: "Cooperativa_Sierra",
      locatarioNombre: "Cooperativa Sierra Gorda",
      imagen: "https://images.unsplash.com/photo-1449844908441-8829872d2607?w=500&q=80",
      descripcion:
        "Conecta con la naturaleza en un hospedaje 100% impulsado por energía solar y recolección pluvial gestionado por la comunidad local.",
      incluye: ["Habitación privada con vista a la sierra", "Uso de ecotécnicas", "Tours botánicos"],
      cupoMaximo: "2 personas",
      limite_carga: 2,
    },
    "5": {
      id: 5,
      titulo: "Ruta del Café y Cascadas",
      ubicacion: "Cuetzalan, Puebla",
      precio: 650,
      rating: 4.9,
      locatarioId: "Finca_Cuetzalan",
      locatarioNombre: "Finca Cuetzalan",
      imagen: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=500&q=80",
      descripcion:
        "Caminata por cafetales orgánicos, demostración del proceso de tostado artesanal y recorrido hacia las cascadas sagradas de la región.",
      incluye: ["Cata de café orgánico", "Acceso a cascadas", "Guía local en lengua náhuatl"],
      cupoMaximo: "10 personas",
      limite_carga: 10,
    },
  };

  useEffect(() => {
    setCargando(true);

    fetch(`/api/servicios/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Servicio no encontrado en BD");
        return res.json();
      })
      .then((data) => {
        setServicio({
          id: data.id_servicio || data.id || id,
          id_servicio: data.id_servicio || data.id || id,
          titulo: data.nombre || data.titulo,
          ubicacion: data.ubicacion || data.categoria || "Ubicación comunitaria",
          precio: data.precio,
          rating: data.rating || 4.8,
          locatarioId: data.id_locatario || "Don_Juan_Perez",
          locatarioNombre: data.locatarioNombre || "Locatario Local",
          imagen:
            data.imagen ||
            "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=500&q=80",
          descripcion: data.descripcion,
          incluye: data.incluye || ["Guía certificado", "Acceso a la experiencia"],
          cupoMaximo: data.cupoMaximo || (data.limite_carga ? `${data.limite_carga} personas` : "Cupo estándar"),
          limite_carga: data.limite_carga || 15,
        });
        setCargando(false);
      })
      .catch(() => {
        const fallback = catalogoServiciosRespaldo[id] || catalogoServiciosRespaldo["1"];
        setServicio(fallback);
        setCargando(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (cargando) {
    return (
      <p style={{ textAlign: "center", marginTop: "50px", color: "#1F4E3D" }}>
        Cargando detalles del servicio...
      </p>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#FAF7F2",
        padding: "30px 16px",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          maxWidth: "720px",
          margin: "0 auto",
          padding: "28px",
          backgroundColor: "#FFFFFF",
          border: "1px solid #EAE3D7",
          borderRadius: "16px",
          boxShadow: "0 8px 24px rgba(31, 42, 36, 0.08)",
          fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        }}
      >
        <button
          type="button"
          onClick={() => navigate(-1)}
          style={{
            marginBottom: "18px",
            padding: "8px 16px",
            backgroundColor: "#F2ECE1",
            color: "#1F4E3D",
            border: "1px solid #DDD4C4",
            borderRadius: "20px",
            cursor: "pointer",
            fontWeight: "600",
          }}
        >
          ← Volver
        </button>

        <div
          style={{
            height: "270px",
            overflow: "hidden",
            borderRadius: "12px",
            marginBottom: "20px",
          }}
        >
          <img
            src={servicio.imagen}
            alt={servicio.titulo}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h1 style={{ color: "#1F4E3D", margin: 0, fontSize: "24px" }}>{servicio.titulo}</h1>
          <span style={{ fontSize: "16px", color: "#C86D3B", fontWeight: "bold" }}>
            ★ {servicio.rating}
          </span>
        </div>

        <p style={{ color: "#2F6B55", fontSize: "14px", marginTop: "6px", fontWeight: "600" }}>
          📍 {servicio.ubicacion}
        </p>

        <p style={{ fontSize: "15px", color: "#3A443E", lineHeight: "1.6", margin: "16px 0" }}>
          {servicio.descripcion}
        </p>

        <div
          style={{
            margin: "20px 0",
            padding: "16px",
            backgroundColor: "#FAF7F2",
            borderRadius: "10px",
            borderLeft: "4px solid #1F4E3D",
          }}
        >
          <p style={{ margin: "4px 0", color: "#1F2A24" }}>
            <strong>Ofrecido por:</strong> {servicio.locatarioNombre}
          </p>
          <p style={{ margin: "4px 0", color: "#1F2A24" }}>
            <strong>Capacidad máxima:</strong> {servicio.cupoMaximo}
          </p>
          <p
            style={{
              margin: "8px 0 4px 0",
              color: "#C86D3B",
              fontSize: "19px",
              fontWeight: "bold",
            }}
          >
            ${servicio.precio} MXN{" "}
            <span style={{ fontSize: "13px", color: "#5C6660", fontWeight: "normal" }}>
              / precio por persona
            </span>
          </p>

          {servicio.incluye && (
            <div style={{ marginTop: "10px" }}>
              <strong style={{ fontSize: "13px", color: "#1F2A24" }}>Esta actividad incluye:</strong>
              <ul
                style={{
                  margin: "5px 0 0 20px",
                  padding: 0,
                  fontSize: "13px",
                  color: "#4A5550",
                }}
              >
                {servicio.incluye.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div style={{ display: "flex", gap: "12px" }}>
          <button
            type="button"
            onClick={() => navigate(`/chat/${servicio.locatarioId}`)}
            style={{
              flex: 1,
              padding: "12px",
              backgroundColor: "#FFFFFF",
              color: "#1F4E3D",
              border: "1.5px solid #1F4E3D",
              borderRadius: "10px",
              fontSize: "14px",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            💬 Chatear con el Locatario
          </button>

          <button
            type="button"
            onClick={() => setMostrarPago((prev) => !prev)}
            style={{
              flex: 1,
              padding: "12px",
              backgroundColor: mostrarPago ? "#C86D3B" : "#1F4E3D",
              color: "#FAF7F2",
              border: "none",
              borderRadius: "10px",
              fontSize: "14px",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            {mostrarPago ? "Ocultar formulario de reserva" : "Reservar Servicio"}
          </button>
        </div>

        {mostrarPago && (
          <div style={{ marginTop: "24px", borderTop: "1px solid #EAE3D7", paddingTop: "20px" }}>
            <MetodosPago servicio={servicio} />
          </div>
        )}
      </div>
    </div>
  );
}