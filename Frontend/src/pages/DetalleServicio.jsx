import React, { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import MetodosPago from "./MetodosPago";
import "../styles/DetalleServicio.css";
import SelectorMapa from "./SelectorMapa";

const IMAGEN_RESPALDO_SERVICIO =
  "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=800&q=80";

const parsearFavoritos = (raw) => {
  if (Array.isArray(raw)) return raw.map(Number).filter(Boolean);
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.map(Number).filter(Boolean) : [];
    } catch {
      return [];
    }
  }
  return [];
};

export default function DetalleServicio() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [servicio, setServicio] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [mostrarPagos, setMostrarPagos] = useState(false);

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

  // Favoritos
  const [esFavorito, setEsFavorito] = useState(false);
  const [actualizandoFavorito, setActualizandoFavorito] = useState(false);
  const [mensajeFavorito, setMensajeFavorito] = useState("");

  // Reseñas fusionadas (estrellas + comentario + likes)
  const [estrellasSeleccionadas, setEstrellasSeleccionadas] = useState(5);
  const [estrellasHover, setEstrellasHover] = useState(0);
  const [comentarios, setComentarios] = useState([]);
  const [nuevoComentario, setNuevoComentario] = useState("");
  const [comentariosLikeados, setComentariosLikeados] = useState([]);
  const [enviandoComentario, setEnviandoComentario] = useState(false);
  const [mensajeComentario, setMensajeComentario] = useState("");

  // Reportes
  const [mostrarReporte, setMostrarReporte] = useState(false);
  const [motivoReporte, setMotivoReporte] = useState(
    "Incumplimiento de normas ambientales / límite de carga"
  );
  const [descripcionReporte, setDescripcionReporte] = useState("");
  const [enviandoReporte, setEnviandoReporte] = useState(false);
  const [mensajeReporte, setMensajeReporte] = useState("");

  const catalogoServiciosRespaldo = {
    "1": {
      id: 1,
      titulo: "Cabaña Ecoturística en el Bosque",
      ubicacion: "Mazamitla, Jalisco",
      precio: 1200,
      rating: null,
      totalResenas: 0,
      locatarioId: "Don_Juan_Perez",
      locatarioNombre: "Don Juan Pérez",
      imagen:
        "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=500&q=80",
      descripcion:
        "Disfruta de una estancia sustentable rodeada de pinos y naturaleza. Incluye fogata ecológica, desayuno con productos locales de la región y senderismo libre.",
      incluye: [
        "Desayuno artesanal",
        "Caminata nocturna",
        "Estacionamiento privado",
      ],
      cupoMaximo: "4 personas",
      limite_carga: 4,
    },
    "2": {
      id: 2,
      titulo: "Taller de Alfarería Tradicional",
      ubicacion: "Tzintzuntzan, Michoacán",
      precio: 400,
      rating: null,
      totalResenas: 0,
      locatarioId: "Dona_Maria",
      locatarioNombre: "Doña María",
      imagen:
        "https://media.istockphoto.com/id/2210252234/es/foto/dos-sillas-de-playa-vac%C3%ADas-en-un-d%C3%ADa-soleado-de-verano-en-la-playa-de-punta-cana-rep%C3%BAblica.jpg?s=612x612&w=0&k=20&c=iTzLFcH_lmKdMXGfhEMgJfMrfYHMb0vsciFW_TuDYew=",
      descripcion:
        "Aprende las técnicas ancestrales de moldeado de barro decorativo impartido por maestros artesanos locales. Te llevas tu propia pieza terminada.",
      incluye: [
        "Materiales de barro y pigmentos",
        "Herramientas de grabado",
        "Pieza terminada para llevar",
      ],
      cupoMaximo: "8 personas por sesión",
      limite_carga: 8,
    },
    "3": {
      id: 3,
      titulo: "Recorrido en Kayak por Manglares",
      ubicacion: "Celestún, Yucatán",
      precio: 850,
      rating: null,
      totalResenas: 0,
      locatarioId: "Don_Pedro_Guias",
      locatarioNombre: "Don Pedro Guías",
      imagen:
        "https://media.istockphoto.com/id/1453838542/es/foto/%C3%BAltima-luz-en-el-monte-sneffels.jpg?s=612x612&w=0&k=20&c=UkshSva1eblGAsQP_pduLIt6RtpHgCRHMzsNbLnUSm8=",
      descripcion:
        "Explora los canales y manglares protegidos observando la fauna silvestre en su hábitat natural, incluyendo avistamiento guiado de flamencos rosas.",
      incluye: [
        "Equipo de kayak y chaleco",
        "Guía certificado comunitarios",
        "Hidratación y fruta",
      ],
      cupoMaximo: "6 personas",
      limite_carga: 6,
    },
    "4": {
      id: 4,
      titulo: "Hospedaje Sustentable Comunitario",
      ubicacion: "Sierra Gorda, Querétaro",
      precio: 950,
      rating: null,
      totalResenas: 0,
      locatarioId: "Cooperativa_Sierra",
      locatarioNombre: "Cooperativa Sierra Gorda",
      imagen:
        "https://images.unsplash.com/photo-1449844908441-8829872d2607?w=500&q=80",
      descripcion:
        "Conecta con la naturaleza en un hospedaje 100% impulsado por energía solar y recolección pluvial gestionado por la comunidad local.",
      incluye: [
        "Habitación privada con vista a la sierra",
        "Uso de ecotécnicas",
        "Tours botánicos",
      ],
      cupoMaximo: "2 personas",
      limite_carga: 2,
    },
    "5": {
      id: 5,
      titulo: "Ruta del Café y Cascadas",
      ubicacion: "Cuetzalan, Puebla",
      precio: 650,
      rating: null,
      totalResenas: 0,
      locatarioId: "Finca_Cuetzalan",
      locatarioNombre: "Finca Cuetzalan",
      imagen:
        "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=500&q=80",
      descripcion:
        "Caminata por cafetales orgánicos, demostración del proceso de tostado artesanal y recorrido hacia las cascadas sagradas de la región.",
      incluye: [
        "Cata de café orgánico",
        "Acceso a cascadas",
        "Guía local traductores en lengua náhuatl",
      ],
      cupoMaximo: "10 personas",
      limite_carga: 10,
    },
  };

  useEffect(() => {
    setCargando(true);
    setMensajeFavorito("");
    setMensajeComentario("");

    fetch(`/api/servicios/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Servicio no encontrado en BD");
        return res.json();
      })
      .then((data) => {
        const cupoNum = Number(data.limite_carga || data.cupoMaximo);
        const totalResenasNum = Number(
          data.total_resenas ?? data.totalResenas ?? 0
        );
        const promedioRaw =
          data.calificacion_promedio !== undefined &&
          data.calificacion_promedio !== null
            ? Number(data.calificacion_promedio)
            : data.rating !== undefined && data.rating !== null
            ? Number(data.rating)
            : null;

        const latRaw =
          data.latitud !== undefined && data.latitud !== null && data.latitud !== ""
            ? Number(data.latitud)
            : null;
        const lngRaw =
          data.longitud !== undefined && data.longitud !== null && data.longitud !== ""
            ? Number(data.longitud)
            : null;

        const coordsValidas =
          Number.isFinite(latRaw) &&
          Number.isFinite(lngRaw) &&
          !(latRaw === 0 && lngRaw === 0);
        const estadoRaw = String(data.estado || "Activo").trim().toLowerCase();
        let estadoNormalizado = "Activo";
        if (estadoRaw.includes("mantenimiento")) {
          estadoNormalizado = "En mantenimiento";
        } else if (
          estadoRaw.includes("desactivado") ||
          estadoRaw.includes("inactivo") ||
          estadoRaw.includes("pausado")
        ) {
          estadoNormalizado = "Desactivado";
        }
        const noDisponible = estadoNormalizado !== "Activo";

        setServicio({
          id: data.id || data.id_servicio || id,
          titulo: data.titulo || data.nombre,
          ubicacion: data.ubicacion || "Ubicación comunitaria",
          latitud: coordsValidas ? latRaw : null,
          longitud: coordsValidas ? lngRaw : null,
          precio: data.precio,
          rating:
            totalResenasNum > 0 && Number.isFinite(promedioRaw)
              ? promedioRaw
              : null,
          totalResenas: totalResenasNum,
          locatarioId: data.id_locatario || "Don_Juan_Perez",
          locatarioNombre:
            data.Usuario?.nombre || data.locatarioNombre || "Locatario Local",
          imagen:
            data.imagen && String(data.imagen).trim() !== ""
              ? data.imagen
              : IMAGEN_RESPALDO_SERVICIO,
          descripcion: data.descripcion,
          incluye: data.incluye || [
            "Guía certificado",
            "Acceso a la experiencia",
          ],
          cupoMaximo: data.cupoMaximo || data.limite_carga || "Cupo estándar",
          limite_carga: Number.isFinite(cupoNum) && cupoNum > 0 ? cupoNum : null,
          estado: estadoNormalizado,
          noDisponible,
        });
        setCargando(false);
      })
      .catch(() => {
        const fallback =
          catalogoServiciosRespaldo[id] || catalogoServiciosRespaldo["1"];
        setServicio(fallback);
        setCargando(false);
      });

    fetch(`/api/servicios/${id}/comentarios`)
      .then((res) => (res.ok ? res.json() : []))
      .then((lista) => setComentarios(Array.isArray(lista) ? lista : []))
      .catch(() => setComentarios([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  
  useEffect(() => {
    if (!servicio) return;
    const tieneCoords =
      Number.isFinite(Number(servicio.latitud)) &&
      Number.isFinite(Number(servicio.longitud)) &&
      !(Number(servicio.latitud) === 0 && Number(servicio.longitud) === 0);

    if (tieneCoords || !servicio.ubicacion) return;

    fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
        servicio.ubicacion
      )}`
    )
      .then((res) => (res.ok ? res.json() : []))
      .then((res) => {
        if (Array.isArray(res) && res[0]?.lat && res[0]?.lon) {
          setServicio((prev) => ({
            ...prev,
            latitud: Number(res[0].lat),
            longitud: Number(res[0].lon),
          }));
        }
      })
      .catch(() => {});
  }, [servicio]);

  useEffect(() => {
    if (!servicio) return;
    const srvIdNum = Number(servicio.id);
    const favsLocal = parsearFavoritos(usuario?.favoritos);
    setEsFavorito(favsLocal.includes(srvIdNum));

    if (usuarioId) {
      fetch(`/api/servicios/favoritos/${usuarioId}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (Array.isArray(data)) {
            const ids = data
              .map((item) => Number(item.id_servicio ?? item.id))
              .filter(Boolean);
            setEsFavorito(ids.includes(srvIdNum));
            const actualizado = { ...usuario, favoritos: ids };
            setUsuario(actualizado);
            localStorage.setItem("usuario", JSON.stringify(actualizado));
          }
        })
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [servicio?.id, usuarioId]);

  const comentariosOrdenados = useMemo(() => {
    return [...comentarios].sort((a, b) => {
      const likesA = Number(a.likes ?? a.total_likes ?? 0);
      const likesB = Number(b.likes ?? b.total_likes ?? 0);
      if (likesB !== likesA) return likesB - likesA;
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
  }, [comentarios]);

  if (cargando) {
    return (
      <p style={{ textAlign: "center", marginTop: "50px" }}>
        Cargando detalles del servicio...
      </p>
    );
  }

  const textoRating =
    servicio.totalResenas > 0 && servicio.rating != null
      ? `★ ${Number(servicio.rating).toFixed(1)} (${servicio.totalResenas})`
      : "Sin calificación";

  const manejarToggleFavorito = async () => {
    if (actualizandoFavorito) return;
    if (!usuarioId) {
      setMensajeFavorito("Inicia sesión para guardar servicios en favoritos.");
      return;
    }

    setActualizandoFavorito(true);
    setMensajeFavorito("");
    const srvIdNum = Number(servicio.id);

    try {
      const resp = await fetch(`/api/servicios/${srvIdNum}/favorito`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_usuario: usuarioId }),
      });
      const data = await resp.json();

      if (resp.ok) {
        const nuevoEstado = Boolean(data.favorito);
        setEsFavorito(nuevoEstado);
        const listaActualizada = Array.isArray(data.favoritos)
          ? data.favoritos.map(Number)
          : nuevoEstado
          ? [...parsearFavoritos(usuario?.favoritos), srvIdNum]
          : parsearFavoritos(usuario?.favoritos).filter((x) => x !== srvIdNum);

        const actualizado = { ...usuario, favoritos: listaActualizada };
        setUsuario(actualizado);
        localStorage.setItem("usuario", JSON.stringify(actualizado));
      } else {
        setMensajeFavorito(data.error || "No se pudo actualizar favoritos.");
      }
    } catch {
      setMensajeFavorito("Error de conexión al actualizar favoritos.");
    } finally {
      setActualizandoFavorito(false);
    }
  };

  // Fusiona calificación + comentario en un solo envío y actualiza el promedio general
  const manejarPublicarComentario = async (e) => {
    e.preventDefault();
    if (!nuevoComentario.trim() || enviandoComentario) return;

    setEnviandoComentario(true);
    setMensajeComentario("");
    const calificacionElegida = Number(estrellasSeleccionadas) || 5;

    try {
      const [respCom, respCalif] = await Promise.all([
        fetch(`/api/servicios/${servicio.id}/comentarios`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id_usuario: usuarioId,
            autor_nombre: usuario?.nombre || "Viajero",
            contenido: nuevoComentario.trim(),
            calificacion: calificacionElegida,
          }),
        }),
        fetch(`/api/servicios/${servicio.id}/calificar`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            calificacion: calificacionElegida,
            id_usuario: usuarioId,
          }),
        }),
      ]);

      const dataCom = await respCom.json();
      const dataCalif = respCalif.ok ? await respCalif.json() : null;

      if (respCom.ok) {
        const comentarioCreado = {
          ...dataCom,
          calificacion: dataCom.calificacion ?? calificacionElegida,
          likes: Number(dataCom.likes ?? 0),
        };
        setComentarios((prev) => [comentarioCreado, ...prev]);
        setNuevoComentario("");

        if (dataCalif) {
          setServicio((prev) => ({
            ...prev,
            rating: dataCalif.calificacion_promedio ?? calificacionElegida,
            totalResenas:
              dataCalif.total_resenas ?? (prev.totalResenas || 0) + 1,
          }));
        } else {
          const totalActual = servicio.totalResenas || 0;
          const nuevoTotal = totalActual + 1;
          const baseActual =
            totalActual > 0 && servicio.rating != null
              ? servicio.rating
              : calificacionElegida;
          const nuevoPromedio = Number(
            ((baseActual * totalActual + calificacionElegida) / nuevoTotal).toFixed(2)
          );
          setServicio((prev) => ({
            ...prev,
            rating: nuevoPromedio,
            totalResenas: nuevoTotal,
          }));
        }

        setMensajeComentario("Reseña publicada correctamente.");
      } else {
        setMensajeComentario(
          dataCom.error || "No se pudo publicar la reseña."
        );
      }
    } catch {
      setMensajeComentario("Error de conexión al publicar tu reseña.");
    } finally {
      setEnviandoComentario(false);
    }
  };

  const manejarLikeComentario = async (comentario) => {
    const idCom = comentario.id_comentario ?? comentario.id;
    if (!idCom) return;

    const yaTieneLike = comentariosLikeados.includes(idCom);
    const delta = yaTieneLike ? -1 : 1;

    setComentariosLikeados((prev) =>
      yaTieneLike ? prev.filter((x) => x !== idCom) : [...prev, idCom]
    );

    setComentarios((prev) =>
      prev.map((item) => {
        const itemId = item.id_comentario ?? item.id;
        if (itemId !== idCom) return item;
        const likesActuales = Number(item.likes ?? item.total_likes ?? 0);
        return { ...item, likes: Math.max(0, likesActuales + delta) };
      })
    );

    try {
      const resp = await fetch(
        `/api/servicios/${servicio.id}/comentarios/${idCom}/like`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id_usuario: usuarioId, quitar: yaTieneLike }),
        }
      );
      if (resp.ok) {
        const data = await resp.json();
        if (data.likes !== undefined) {
          setComentarios((prev) =>
            prev.map((item) =>
              (item.id_comentario ?? item.id) === idCom
                ? { ...item, likes: Number(data.likes) }
                : item
            )
          );
        }
      }
    } catch {
      // Mantiene estado visual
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
          descripcion: descripcionReporte.trim(),
        }),
      });
      const data = await resp.json();

      if (resp.ok) {
        setMensajeReporte(
          data.mensaje || "Reporte enviado correctamente."
        );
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
    <div className="detalle-page">
      <div className="detalle-card">
        <div className="detalle-topbar">
          <button
            type="button"
            onClick={() => navigate("/inicio")}
            className="btn-detalle-volver"
          >
            ← Volver
          </button>

          <div className="detalle-acciones-top">
            <button
              type="button"
              onClick={manejarToggleFavorito}
              disabled={actualizandoFavorito}
              className="btn-favorito-icono"
              title={
                esFavorito ? "Quitar de favoritos" : "Guardar en favoritos"
              }
              aria-label={
                esFavorito ? "Quitar de favoritos" : "Guardar en favoritos"
              }
            >
              {esFavorito ? "❤️" : "🤍"}
            </button>

            <button
              type="button"
              onClick={() => {
                setMostrarReporte((prev) => !prev);
                setMensajeReporte("");
              }}
              className="btn-reportar-toggle"
            >
              {mostrarReporte ? "Cancelar reporte" : "⚠️ Reportar servicio"}
            </button>
          </div>
        </div>

        {mensajeFavorito && (
          <p className="detalle-mensaje-aviso">{mensajeFavorito}</p>
        )}

        {mostrarReporte && (
          <form onSubmit={manejarEnviarReporte} className="detalle-reporte-box">
            <h3>Reportar irregularidad en este servicio</h3>

            <label>Motivo del reporte:</label>
            <select
              value={motivoReporte}
              onChange={(e) => setMotivoReporte(e.target.value)}
            >
              <option value="Incumplimiento de normas ambientales / límite de carga">
                Incumplimiento de normas ambientales / límite de carga
              </option>
              <option value="Información falsa o engañosa">
                Información falsa o engañosa
              </option>
              <option value="Cobro indebido o precio alterado">
                Cobro indebido o precio alterado
              </option>
              <option value="Mal trato o falta de seguridad">
                Mal trato o falta de seguridad
              </option>
              <option value="Otro">Otro</option>
            </select>

            <label>Descripción detallada:</label>
            <textarea
              rows="3"
              placeholder="Describe qué ocurrió para que el equipo de supervisión lo revise..."
              value={descripcionReporte}
              onChange={(e) => setDescripcionReporte(e.target.value)}
            />

            <button
              type="submit"
              disabled={enviandoReporte}
              className="btn-enviar-reporte"
            >
              {enviandoReporte ? "Enviando reporte..." : "Enviar reporte"}
            </button>

            {mensajeReporte && (
              <p className="detalle-mensaje-aviso">{mensajeReporte}</p>
            )}
          </form>
        )}

        <img
          src={servicio.imagen || IMAGEN_RESPALDO_SERVICIO}
          alt={servicio.titulo}
          className="detalle-hero-img"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = IMAGEN_RESPALDO_SERVICIO;
          }}
        />

        <div className="detalle-header-titulo">
          <h1 className="detalle-titulo">{servicio.titulo}</h1>
          <span className="detalle-rating-badge">{textoRating}</span>
        </div>

       

        <p className="detalle-descripcion">{servicio.descripcion}</p>
                {/* Mapa de ubicación exacta del servicio */}
        {(servicio.latitud != null && servicio.longitud != null) ||
        servicio.ubicacion ? (
          <div className="detalle-mapa-seccion">
            <h3>📍 Ubicación en el mapa</h3>
            <SelectorMapa
              editable={false}
              direccion={servicio.ubicacion}
              latitud={servicio.latitud}
              longitud={servicio.longitud}
              tituloLugar={servicio.titulo}
            />
          </div>
        ) : null}
        <div className="detalle-info-box">
          <p>
            <strong>Ofrecido por:</strong> {servicio.locatarioNombre}
          </p>
          <p>
            <strong>Capacidad máxima:</strong> {servicio.cupoMaximo}
          </p>
          <p className="detalle-precio">
            ${servicio.precio} MXN <span>/ precio por actividad</span>
          </p>

          {servicio.incluye && (
            <div className="detalle-incluye">
              <strong>Esta actividad incluye:</strong>
              <ul>
                {servicio.incluye.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="detalle-acciones-principales">
          <button
            type="button"
            onClick={() =>
              navigate(
                `/chat/${servicio.locatarioId}?locatarioNombre=${encodeURIComponent(
                  servicio.locatarioNombre || ""
                )}&servicioId=${encodeURIComponent(
                  servicio.id
                )}&servicioNombre=${encodeURIComponent(servicio.titulo || "")}`
              )
            }
            className="btn-chat-locatario"
          >
            💬 Chatear con el Locatario
          </button>

          <button type="button" className="btn-reservar-servicio" disabled={servicio?.noDisponible}
            onClick={() => {
              if (servicio?.noDisponible) return;
              setMostrarPagos(true);
            }}
          >
            {servicio?.noDisponible ? `Servicio ${servicio.estado}` : "Reservar ahora"}
          </button>
        </div>
              {servicio?.noDisponible && (
          <div className="detalle-aviso-no-disponible">
            <strong>
              {servicio.estado === "En mantenimiento"
                ? "🛠️ Este servicio está en mantenimiento"
                : "⛔ Este servicio está desactivado"}
            </strong>
            <p>
              Por el momento no se pueden realizar reservaciones para esta experiencia.
            </p>
          </div>
        )}
       {mostrarPagos && !servicio?.noDisponible && (
          <MetodosPago servicio={servicio} usuarioId={usuarioId} />
        )}

        {/* Reseñas fusionadas: estrellas interactivas + caja fija + corazoncito */}
        <div className="detalle-comentarios-section">
          <h3>💬 Reseñas y comentarios ({comentariosOrdenados.length})</h3>

          <form onSubmit={manejarPublicarComentario} className="comentario-form">
            <div className="comentario-estrellas-selector">
              <span>Califica esta experiencia:</span>

              <div className="comentario-estrellas-fila">
                {[1, 2, 3, 4, 5].map((estrella) => {
                  const activa =
                    estrella <= (estrellasHover || estrellasSeleccionadas);
                  return (
                    <button
                      key={estrella}
                      type="button"
                      title={`${estrella} estrella${estrella > 1 ? "s" : ""}`}
                      onMouseEnter={() => setEstrellasHover(estrella)}
                      onMouseLeave={() => setEstrellasHover(0)}
                      onClick={() => setEstrellasSeleccionadas(estrella)}
                      className={`btn-estrella-resena ${
                        activa ? "activa" : ""
                      }`}
                    >
                      ★
                    </button>
                  );
                })}
              </div>
            </div>

            <textarea
              className="comentario-textarea-fija"
              placeholder={
                usuario
                  ? `Comparte tu experiencia como ${usuario.nombre}...`
                  : "Escribe tu opinión o recomendación sobre este servicio..."
              }
              value={nuevoComentario}
              onChange={(e) => setNuevoComentario(e.target.value)}
            />

            <div className="comentario-form-footer">
              <span className="detalle-mensaje-exito">{mensajeComentario}</span>
              <button
                type="submit"
                disabled={enviandoComentario || !nuevoComentario.trim()}
                className="btn-publicar-comentario"
              >
                {enviandoComentario ? "Publicando..." : "Publicar reseña"}
              </button>
            </div>
          </form>

          {comentariosOrdenados.length === 0 ? (
            <p className="sin-comentarios">
              Aún no hay comentarios. ¡Sé el primero en compartir tu experiencia!
            </p>
          ) : (
            <div className="lista-comentarios">
              {comentariosOrdenados.map((com, idx) => {
                const idCom = com.id_comentario ?? com.id ?? idx;
                const likesTotal = Number(com.likes ?? com.total_likes ?? 0);
                const liked = comentariosLikeados.includes(idCom);
                const estrellasCom = Number(
                  com.calificacion ?? com.estrellas ?? 0
                );

                return (
                  <div key={idCom} className="comentario-card">
                    <div className="comentario-header">
                      <div className="comentario-autor-grupo">
                        <strong>👤 {com.autor_nombre || "Viajero"}</strong>
                        {estrellasCom >= 1 && estrellasCom <= 5 && (
                          <span className="comentario-calificacion-tag">
                            {"★".repeat(estrellasCom)}
                            {"☆".repeat(5 - estrellasCom)} ({estrellasCom}/5)
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => manejarLikeComentario(com)}
                        className="btn-like-corazon"
                        title="Me gusta"
                        aria-label="Me gusta"
                      >
                        <span>{liked ? "❤️" : "🤍"}</span>
                        <span className="like-contador">{likesTotal}</span>
                      </button>
                    </div>

                    <p className="comentario-texto">{com.contenido}</p>

                    {com.createdAt && (
                      <div className="comentario-footer-fecha">
                        <span className="comentario-fecha">
                          {new Date(com.createdAt).toLocaleDateString("es-MX")}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
