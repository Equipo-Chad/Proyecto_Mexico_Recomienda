import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";

export default function Chat() {
  const navigate = useNavigate();
  const { idLocatario } = useParams();
  const [searchParams] = useSearchParams();
  const contenedorMensajesRef = useRef(null);
  const totalPrevioRef = useRef(0);

  const sesion = localStorage.getItem("usuario");
  const usuario = sesion ? JSON.parse(sesion) : null;

  const miId = Number(usuario?.id_usuario || usuario?.id || 1);
  const miRol = usuario?.rol || "Turista";
  const miNombre = usuario?.nombre || "Turista";

  const turistaParam = Number(searchParams.get("turista"));
  const nombreTuristaParam = searchParams.get("nombre");
  const locatarioNombreParam = searchParams.get("locatarioNombre");
  const servicioIdParam = searchParams.get("servicioId");
  const servicioNombreParam = searchParams.get("servicioNombre");

  const idLocatarioStr = String(idLocatario || (miRol === "Locatario" ? miId : "1"));
  const idTuristaNum = miRol === "Locatario" ? (turistaParam || 1) : miId;

  const nombreEncabezado =
    miRol === "Locatario"
      ? (nombreTuristaParam || `Turista #${idTuristaNum}`)
      : (locatarioNombreParam || `Locatario #${idLocatarioStr}`);

  const opcionesPreguntas = [
    {
      id: 1,
      pregunta: "¿A qué hora abren y atienden?",
      respuesta: `🕒 El horario de atención de ${nombreEncabezado} es de Lunes a Domingo de 8:00 AM a 7:00 PM.`
    },
    {
      id: 2,
      pregunta: "¿Qué días tienen disponibilidad libre?",
      respuesta: `📅 Tenemos espacios y recorridos disponibles con ${nombreEncabezado} durante toda la semana.`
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

  const [historialBot, setHistorialBot] = useState([
    {
      id: "inicio",
      remitente: "Bot",
      texto: `¡Hola! Estás consultando con: ${nombreEncabezado}. Selecciona una opción o escribe directamente:`
    }
  ]);
  const [mensajesBD, setMensajesBD] = useState([]);
  const [modoHumano, setModoHumano] = useState(miRol === "Locatario");
  const [mensajeInput, setMensajeInput] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [borrando, setBorrando] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const cargarConversacion = async () => {
    try {
      const resp = await fetch(
        `/api/chat/conversacion?id_turista=${idTuristaNum}&id_locatario=${encodeURIComponent(idLocatarioStr)}`
      );
      if (resp.ok) {
        const data = await resp.json();
        setMensajesBD(data);
        if (data.length > 0) setModoHumano(true);
      }
    } catch (err) {
      console.warn("Error cargando chat:", err);
    }
  };

  useEffect(() => {
    cargarConversacion();
    const intervalo = setInterval(cargarConversacion, 3500);
    return () => clearInterval(intervalo);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idTuristaNum, idLocatarioStr]);

  useEffect(() => {
    const totalActual = historialBot.length + mensajesBD.length;
    if (totalActual !== totalPrevioRef.current && contenedorMensajesRef.current) {
      contenedorMensajesRef.current.scrollTop = contenedorMensajesRef.current.scrollHeight;
      totalPrevioRef.current = totalActual;
    }
  }, [historialBot, mensajesBD]);

  const seleccionarOpcion = (opcion) => {
    if (opcion.respuesta === null) {
      setHistorialBot((prev) => [
        ...prev,
        { id: `q-${Date.now()}`, remitente: "Turista", texto: opcion.pregunta },
        {
          id: `s-${Date.now() + 1}`,
          remitente: "Sistema",
          texto: `🙋‍♂️ Te has conectado directamente con ${nombreEncabezado}. Escribe tu mensaje:`
        }
      ]);
      setModoHumano(true);
      return;
    }

    setHistorialBot((prev) => [
      ...prev,
      { id: `q-${Date.now()}`, remitente: "Turista", texto: opcion.pregunta },
      { id: `b-${Date.now() + 1}`, remitente: "Bot", texto: opcion.respuesta }
    ]);
  };

  const enviarMensajeHumano = async (e) => {
    e.preventDefault();
    if (!mensajeInput.trim() || enviando) return;

    const texto = mensajeInput.trim();
    setMensajeInput("");
    setEnviando(true);

    try {
      const resp = await fetch("/api/chat/enviar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_turista: idTuristaNum,
          id_locatario: idLocatarioStr,
          id_servicio: servicioIdParam ? Number(servicioIdParam) : null,
          servicio_nombre: servicioNombreParam || null,
          remitente_rol: miRol,
          remitente_nombre: miNombre,
          contenido: texto
        })
      });

      if (resp.ok) {
        await cargarConversacion();
      }
    } catch (err) {
      console.error("Error enviando mensaje:", err);
    } finally {
      setEnviando(false);
    }
  };

  const borrarConversacion = async () => {
    if (borrando) return;
    const confirmado = window.confirm(
      `¿Seguro que deseas borrar todo el historial de chat con ${nombreEncabezado}? Esta acción eliminará la conversación para ambos.`
    );
    if (!confirmado) return;

    setBorrando(true);
    try {
      const resp = await fetch(
        `/api/chat/conversacion?id_turista=${idTuristaNum}&id_locatario=${encodeURIComponent(idLocatarioStr)}`,
        { method: "DELETE" }
      );
      if (resp.ok) {
        setMensajesBD([]);
        totalPrevioRef.current = 0;
        navigate("/locatario");
      } else {
        alert("No se pudo borrar la conversación.");
      }
    } catch (err) {
      console.error("Error al borrar chat:", err);
    } finally {
      setBorrando(false);
    }
  };

  return (
    <div
      style={{
        maxWidth: "680px",
        width: "92%",
        margin: "20px auto",
        display: "flex",
        flexDirection: "column",
        height: "calc(100vh - 50px)",
        maxHeight: "660px",
        minHeight: "460px",
        backgroundColor: "#ffffff",
        borderRadius: "14px",
        boxShadow: "0 6px 22px rgba(0,0,0,0.18)",
        overflow: "hidden",
        fontFamily: "sans-serif"
      }}
    >
      {/* Encabezado */}
      <div
        style={{
          padding: "14px 18px",
          backgroundColor: "#16a085",
          color: "white",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          flexShrink: 0
        }}
      >
        <div style={{ minWidth: 0 }}>
          <h3 style={{ margin: 0, fontSize: "17px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            Chat con: {nombreEncabezado}
          </h3>
          <span style={{ fontSize: "12px", opacity: 0.92 }}>
            {modoHumano ? "🟢 Chat directo conectado" : "🤖 Asistente Virtual"}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
          {miRol === "Locatario" && (
            <button
              type="button"
              onClick={borrarConversacion}
              disabled={borrando}
              title="Eliminar esta conversación"
              style={{
                width: "auto",
                flexShrink: 0,
                padding: "6px 12px",
                backgroundColor: "#c0392b",
                border: "none",
                borderRadius: "8px",
                color: "white",
                cursor: "pointer",
                fontWeight: "bold",
                fontSize: "13px"
              }}
            >
              {borrando ? "Borrando..." : "🗑️ Borrar chat"}
            </button>
          )}

          <button
            type="button"
            onClick={() => navigate(-1)}
            title="Cerrar chat"
            style={{
              width: "auto",
              flexShrink: 0,
              padding: "6px 12px",
              backgroundColor: "rgba(255,255,255,0.18)",
              border: "none",
              borderRadius: "8px",
              color: "white",
              cursor: "pointer",
              fontWeight: "bold",
              fontSize: "14px"
            }}
          >
            ← Volver
          </button>
        </div>
      </div>

      {/* Área de mensajes con scroll interno */}
      <div
        ref={contenedorMensajesRef}
        style={{
          flex: 1,
          padding: "18px",
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          backgroundColor: "#f4f6f7"
        }}
      >
        {historialBot.map((msg) => (
          <div
            key={msg.id}
            style={{
              alignSelf: msg.remitente === "Turista" ? "flex-end" : "flex-start",
              backgroundColor:
                msg.remitente === "Turista"
                  ? "#d1f2eb"
                  : msg.remitente === "Sistema"
                    ? "#fef9e7"
                    : "#ffffff",
              padding: "10px 14px",
              borderRadius: "12px",
              maxWidth: "78%",
              boxShadow: "0 2px 4px rgba(0,0,0,0.06)"
            }}
          >
            <span
              style={{
                fontSize: "11px",
                display: "block",
                color: "#7f8c8d",
                marginBottom: "3px",
                fontWeight: "bold"
              }}
            >
              {msg.remitente}
            </span>
            <p style={{ margin: 0, color: "#2c3e50", fontSize: "14px", lineHeight: "1.45" }}>
              {msg.texto}
            </p>
          </div>
        ))}

        {mensajesBD.map((msg) => {
          const esMio = msg.remitente_rol === miRol;
          return (
            <div
              key={msg.id_mensaje}
              style={{
                alignSelf: esMio ? "flex-end" : "flex-start",
                backgroundColor: esMio ? "#d1f2eb" : "#ffffff",
                padding: "10px 14px",
                borderRadius: "12px",
                maxWidth: "78%",
                boxShadow: "0 2px 4px rgba(0,0,0,0.06)"
              }}
            >
              <span
                style={{
                  fontSize: "11px",
                  display: "block",
                  color: "#7f8c8d",
                  marginBottom: "3px",
                  fontWeight: "bold"
                }}
              >
                {msg.remitente_nombre} ({msg.remitente_rol})
              </span>
              <p style={{ margin: 0, color: "#2c3e50", fontSize: "14px", lineHeight: "1.45" }}>
                {msg.contenido}
              </p>
            </div>
          );
        })}
      </div>

      {/* Pie del chat */}
      {!modoHumano ? (
        <div
          style={{
            padding: "14px 16px",
            backgroundColor: "#ffffff",
            borderTop: "1px solid #e0e0e0",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
            flexShrink: 0
          }}
        >
          <p style={{ margin: "0 0 4px 0", fontSize: "12px", color: "#7f8c8d", fontWeight: "bold" }}>
            Preguntas frecuentes para {nombreEncabezado}:
          </p>
          {opcionesPreguntas.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => seleccionarOpcion(item)}
              style={{
                width: "100%",
                padding: "10px 12px",
                textAlign: "left",
                backgroundColor: item.respuesta === null ? "#e67e22" : "#ecf0f1",
                color: item.respuesta === null ? "#fff" : "#2c3e50",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontSize: "13px",
                fontWeight: item.respuesta === null ? "bold" : "normal"
              }}
            >
              {item.pregunta}
            </button>
          ))}
        </div>
      ) : (
        <form
          onSubmit={enviarMensajeHumano}
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: "10px",
            padding: "12px 14px",
            backgroundColor: "#ffffff",
            borderTop: "1px solid #ddd",
            flexShrink: 0
          }}
        >
          <input
            type="text"
            placeholder={`Escribe un mensaje a ${nombreEncabezado}...`}
            value={mensajeInput}
            onChange={(e) => setMensajeInput(e.target.value)}
            style={{
              flex: 1,
              minWidth: 0,
              width: "100%",
              padding: "11px 14px",
              borderRadius: "8px",
              border: "1px solid #bdc3c7",
              fontSize: "14px",
              boxSizing: "border-box",
              outline: "none"
            }}
          />
          <button
            type="submit"
            disabled={enviando}
            style={{
              width: "auto",
              flexShrink: 0,
              padding: "11px 20px",
              backgroundColor: "#16a085",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "bold",
              fontSize: "14px"
            }}
          >
            {enviando ? "..." : "Enviar"}
          </button>
        </form>
      )}
    </div>
  );
}