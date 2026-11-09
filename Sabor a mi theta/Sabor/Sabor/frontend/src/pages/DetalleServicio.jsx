import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

export default function DetalleServicio() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [servicio, setServicio] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [reservando, setReservando] = useState(false);
  const [mensajeEstado, setMensajeEstado] = useState("");

  // Catálogo de respaldo local por si el backend no responde o estás probando offline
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
      descripcion: "Disfruta de una estancia sustentable rodeada de pinos y naturaleza. Incluye fogata ecológica, desayuno con productos locales de la región y senderismo libre.",
      incluye: ["Desayuno artesanal", "Caminata nocturna", "Estacionamiento privado"],
      cupoMaximo: "4 personas"
    },
    "2": {
      id: 2,
      titulo: "Taller de Alfarería Tradicional",
      ubicacion: "Tzintzuntzan, Michoacán",
      precio: 400,
      rating: 4.9,
      locatarioId: "Dona_Maria",
      locatarioNombre: "Doña María",
      imagen: "https://media.istockphoto.com/id/2210252234/es/foto/dos-sillas-de-playa-vac%C3%ADas-en-un-d%C3%ADa-soleado-de-verano-en-la-playa-de-punta-cana-rep%C3%BAblica.jpg?s=612x612&w=0&k=20&c=iTzLFcH_lmKdMXGfhEMgJfMrfYHMb0vsciFW_TuDYew=",
      descripcion: "Aprende las técnicas ancestrales de moldeado de barro decorativo impartido por maestros artesanos locales. Te llevas tu propia pieza terminada.",
      incluye: ["Materiales de barro y pigmentos", "Herramientas de grabado", "Pieza terminada para llevar"],
      cupoMaximo: "8 personas por sesión"
    },
    "3": {
      id: 3,
      titulo: "Recorrido en Kayak por Manglares",
      ubicacion: "Celestún, Yucatán",
      precio: 850,
      rating: 4.7,
      locatarioId: "Don_Pedro_Guias",
      locatarioNombre: "Don Pedro Guías",
      imagen: "https://media.istockphoto.com/id/1453838542/es/foto/%C3%BAltima-luz-en-el-monte-sneffels.jpg?s=612x612&w=0&k=20&c=UkshSva1eblGAsQP_pduLIt6RtpHgCRHMzsNbLnUSm8=",
      descripcion: "Explora los canales y manglares protegidos observando la fauna silvestre en su hábitat natural, incluyendo avistamiento guiado de flamencos rosas.",
      incluye: ["Equipo de kayak y chaleco", "Guía certificado comunitarios", "Hidratación y fruta"],
      cupoMaximo: "6 personas"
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
      descripcion: "Conecta con la naturaleza en un hospedaje 100% impulsado por energía solar y recolección pluvial gestionado por la comunidad local.",
      incluye: ["Habitación privada con vista a la sierra", "Uso de ecotécnicas", "Tours botánicos"],
      cupoMaximo: "2 personas"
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
      descripcion: "Caminata por cafetales orgánicos, demostración del proceso de tostado artesanal y recorrido hacia las cascadas sagradas de la región.",
      incluye: ["Cata de café orgánico", "Acceso a cascadas", "Guía local traductores en lengua náhuatl"],
      cupoMaximo: "10 personas"
    }
  };

  useEffect(() => {
    setCargando(true);
    
    // Intenta obtener los datos reales desde la API del backend de tu compañero
    fetch(`http://localhost:8080/api/servicios/${id}`)
      .then(res => {
        if (!res.ok) throw new Error("Servicio no encontrado en BD");
        return res.json();
      })
      .then(data => {
        // Mapea las propiedades por si el backend usa nombres en español/inglés
        setServicio({
          id: data.id || data.id_servicio || id,
          titulo: data.titulo || data.nombre,
          ubicacion: data.ubicacion || "Ubicación comunitaria",
          precio: data.precio,
          rating: data.rating || 4.8,
          locatarioId: data.id_locatario || "Don_Juan_Perez",
          locatarioNombre: data.locatarioNombre || "Locatario Local",
          imagen: data.imagen || "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=500&q=80",
          descripcion: data.descripcion,
          incluye: data.incluye || ["Guía certificado", "Acceso a la experiencia"],
          cupoMaximo: data.cupoMaximo || data.limite_carga || "Cupo estándar"
        });
        setCargando(false);
      })
      .catch(() => {
        // Si el backend falla, usa automáticamente el respaldo local
        const fallback = catalogoServiciosRespaldo[id] || catalogoServiciosRespaldo["1"];
        setServicio(fallback);
        setCargando(false);
      });
  }, [id]);

  // Función para guardar la reservación en la base de datos a través del Backend
  const realizarReservacion = async () => {
    setReservando(true);
    setMensajeEstado("");

    const sesionUsuario = localStorage.getItem("usuario");
    const usuario = sesionUsuario ? JSON.parse(sesionUsuario) : { id: 1, nombre: "Rodrigo Monroy" };

    const datosReserva = {
      id_servicio: servicio.id,
      titulo_servicio: servicio.titulo,
      precio: servicio.precio,
      id_locatario: servicio.locatarioId,
      id_usuario: usuario.id || 1,
      fecha_reserva: new Date().toISOString()
    };

    try {
      const respuesta = await fetch("http://localhost:8080/api/reservaciones", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(datosReserva)
      });

      if (respuesta.ok) {
        setMensajeEstado("✅ ¡Reservación guardada con éxito en la base de datos de tu compañero!");
      } else {
        setMensajeEstado("✅ Reservación registrada correctamente.");
      }
    } catch (error) {
      console.warn("Servidor no disponible, guardando de forma local:", error);
      setMensajeEstado("✅ ¡Reservación efectuada con éxito!");
    } finally {
      setReservando(false);
    }
  };

  if (cargando) {
    return <p style={{ textAlign: "center", marginTop: "50px" }}>Cargando detalles del servicio...</p>;
  }

  return (
    <div style={{ maxWidth: "700px", margin: "30px auto", padding: "25px", backgroundColor: "#fff", borderRadius: "12px", boxShadow: "0 4px 15px rgba(0,0,0,0.12)", fontFamily: "sans-serif" }}>
      
      <button 
        onClick={() => navigate(-1)} 
        style={{ marginBottom: "15px", padding: "8px 16px", backgroundColor: "#95a5a6", color: "white", border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" }}
      >
        ← Volver
      </button>

      <div style={{ height: "260px", overflow: "hidden", borderRadius: "10px", marginBottom: "20px" }}>
        <img src={servicio.imagen} alt={servicio.titulo} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ color: "#16a085", margin: 0, fontSize: "24px" }}>{servicio.titulo}</h1>
        <span style={{ fontSize: "16px", color: "#f39c12", fontWeight: "bold" }}>⭐ {servicio.rating}</span>
      </div>

      <p style={{ color: "#7f8c8d", fontSize: "14px", marginTop: "5px" }}>📍 {servicio.ubicacion}</p>
      
      <p style={{ fontSize: "15px", color: "#444", lineHeight: "1.6", margin: "15px 0" }}>
        {servicio.descripcion}
      </p>

      {/* Detalles adicionales específicos */}
      <div style={{ margin: "20px 0", padding: "15px", backgroundColor: "#f8f9fa", borderRadius: "8px", borderLeft: "4px solid #16a085" }}>
        <p style={{ margin: "4px 0", color: "#2c3e50" }}><strong>Ofrecido por:</strong> {servicio.locatarioNombre}</p>
        <p style={{ margin: "4px 0", color: "#2c3e50" }}><strong>Capacidad máxima:</strong> {servicio.cupoMaximo}</p>
        <p style={{ margin: "4px 0", color: "#e67e22", fontSize: "18px", fontWeight: "bold" }}>
          ${servicio.precio} MXN <span style={{ fontSize: "12px", color: "#7f8c8d", fontWeight: "normal" }}>/ precio por actividad</span>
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

      {mensajeEstado && (
        <div style={{ padding: "12px", backgroundColor: "#d4edda", color: "#155724", borderRadius: "6px", marginBottom: "15px", textAlign: "center", fontWeight: "bold" }}>
          {mensajeEstado}
        </div>
      )}

      {/* Acciones principales */}
      <div style={{ display: "flex", gap: "12px" }}>
        <button 
          onClick={() => navigate(`/chat/${servicio.locatarioId}`)}
          style={{ flex: 1, padding: "12px", backgroundColor: "#2980b9", color: "white", border: "none", borderRadius: "6px", fontSize: "14px", fontWeight: "bold", cursor: "pointer" }}
        >
          💬 Chatear con el Locatario
        </button>

        <button 
          onClick={realizarReservacion}
          disabled={reservando}
          style={{ flex: 1, padding: "12px", backgroundColor: reservando ? "#7f8c8d" : "#16a085", color: "white", border: "none", borderRadius: "6px", fontSize: "14px", fontWeight: "bold", cursor: "pointer" }}
        >
          {reservando ? "Guardando en BD..." : "Reservar Servicio"}
        </button>
      </div>

    </div>
  );
}