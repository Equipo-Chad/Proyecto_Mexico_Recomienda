import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

export default function Chat() {
  const navigate = useNavigate();
  const { idLocatario } = useParams(); // Captura el ID o nombre del locatario desde la URL

  const opcionesPreguntas = [
    {
      id: 1,
      pregunta: "¿A qué hora abren y atienden?",
      respuesta: `🕒 El horario de atención de ${idLocatario} es de Lunes a Domingo de 8:00 AM a 7:00 PM.`
    },
    {
      id: 2,
      pregunta: "¿Qué días tienen disponibilidad libre?",
      respuesta: `📅 Tenemos espacios y recorridos disponibles con ${idLocatario} durante toda la semana.`
    },
    {
      id: 3,
      pregunta: "¿Cuáles son los métodos de pago aceptados?",
      respuesta: "💳 Aceptamos efectivo, transferencias SPEI y pagos directos."
    },
    {
      id: 4,
      pregunta: "Tengo otra duda / Hablar con el locatario",
      respuesta: null 
    }
  ];

  const [historial, setHistorial] = useState([
    { remitente: "Bot", texto: `¡Hola! Estás consultando con el locatario: ${idLocatario}. Selecciona una opción:` }
  ]);
  const [modoHumano, setModoHumano] = useState(false);
  const [mensajeInput, setMensajeInput] = useState("");

  const seleccionarOpcion = (opcion) => {
    if (opcion.respuesta === null) {
      setHistorial((prev) => [
        ...prev,
        { remitente: "Turista", texto: opcion.pregunta },
        { remitente: "Sistema", texto: `🙋‍♂️ Te has conectado directamente con ${idLocatario}. Escribe tu mensaje:` }
      ]);
      setModoHumano(true);
      return;
    }

    setHistorial((prev) => [
      ...prev,
      { remitente: "Turista", texto: opcion.pregunta },
      { remitente: "Bot", texto: opcion.respuesta }
    ]);
  };

  const enviarMensajeHumano = (e) => {
    e.preventDefault();
    if (!mensajeInput.trim()) return;

    setHistorial((prev) => [...prev, { remitente: "Turista", texto: mensajeInput }]);
    setMensajeInput("");

    setTimeout(() => {
      setHistorial((prev) => [
        ...prev,
        { remitente: "Locatario", texto: `${idLocatario} ha recibido tu mensaje y te responderá en breve.` }
      ]);
    }, 1200);
  };

  return (
    <div style={{ maxWidth: "520px", margin: "30px auto", display: "flex", flexDirection: "column", height: "82vh", backgroundColor: "#fff", borderRadius: "12px", boxShadow: "0 4px 15px rgba(0,0,0,0.15)", overflow: "hidden" }}>
      
      <div style={{ padding: "15px", backgroundColor: "#16a085", color: "white", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h3 style={{ margin: 0, fontSize: "18px" }}>Chat con: {idLocatario}</h3>
          <span style={{ fontSize: "12px", opacity: 0.9 }}>{modoHumano ? "🟢 En línea con el locatario" : "🤖 Asistente Virtual"}</span>
        </div>
        <button onClick={() => navigate(-1)} style={{ background: "transparent", border: "none", color: "white", cursor: "pointer", fontWeight: "bold", fontSize: "16px" }}>✕</button>
      </div>

      <div style={{ flex: 1, padding: "20px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "12px", backgroundColor: "#f4f6f7" }}>
        {historial.map((msg, idx) => (
          <div key={idx} style={{ alignSelf: msg.remitente === "Turista" ? "flex-end" : "flex-start", backgroundColor: msg.remitente === "Turista" ? "#d1f2eb" : (msg.remitente === "Sistema" ? "#fef9e7" : "#ffffff"), padding: "10px 14px", borderRadius: "10px", maxWidth: "80%", boxShadow: "0 2px 4px rgba(0,0,0,0.05)" }}>
            <span style={{ fontSize: "11px", display: "block", color: "#7f8c8d", marginBottom: "3px", fontWeight: "bold" }}>{msg.remitente}</span>
            <p style={{ margin: 0, color: "#2c3e50", fontSize: "14px", lineHeight: "1.4" }}>{msg.texto}</p>
          </div>
        ))}
      </div>

      {!modoHumano ? (
        <div style={{ padding: "15px", backgroundColor: "#fff", borderTop: "1px solid #e0e0e0", display: "flex", flexDirection: "column", gap: "8px" }}>
          <p style={{ margin: "0 0 5px 0", fontSize: "12px", color: "#7f8c8d", fontWeight: "bold" }}>Preguntas frecuentes para {idLocatario}:</p>
          {opcionesPreguntas.map((item) => (
            <button key={item.id} onClick={() => seleccionarOpcion(item)} style={{ padding: "10px", textAlign: "left", backgroundColor: item.respuesta === null ? "#e67e22" : "#ecf0f1", color: item.respuesta === null ? "#fff" : "#2c3e50", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "13px", fontWeight: item.respuesta === null ? "bold" : "normal" }}>
              {item.pregunta}
            </button>
          ))}
        </div>
      ) : (
        <form onSubmit={enviarMensajeHumano} style={{ display: "flex", padding: "12px", backgroundColor: "#fff", borderTop: "1px solid #ddd" }}>
          <input type="text" placeholder={`Escribe un mensaje a ${idLocatario}...`} value={mensajeInput} onChange={(e) => setMensajeInput(e.target.value)} style={{ flex: 1, padding: "10px", borderRadius: "5px", border: "1px solid #ccc", outline: "none" }} />
          <button type="submit" style={{ marginLeft: "10px", padding: "10px 18px", backgroundColor: "#16a085", color: "white", border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" }}>Enviar</button>
        </form>
      )}
    </div>
  );
}