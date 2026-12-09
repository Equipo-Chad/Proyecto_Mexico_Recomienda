import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const CENTRO_MEXICO = [19.4326, -99.1332];

const crearIconoPin = () =>
  L.divIcon({
    className: "pin-mapa-personalizado",
    html: `<div style="
      width: 28px;
      height: 28px;
      background-color: #1F4E3D;
      border: 3px solid #FAF7F2;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.28);
    "></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -26],
  });

function CentrarMapa({ posicion }) {
  const map = useMap();

  useEffect(() => {
    if (
      Array.isArray(posicion) &&
      posicion.length === 2 &&
      Number.isFinite(posicion[0]) &&
      Number.isFinite(posicion[1])
    ) {
      map.flyTo(posicion, Math.max(map.getZoom(), 14), { duration: 0.6 });
    }
  }, [posicion, map]);

  return null;
}

function EventosMapa({ editable, onSeleccionarCoordenadas }) {
  useMapEvents({
    click(e) {
      if (!editable) return;
      onSeleccionarCoordenadas(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function SelectorMapa({
  editable = false,
  direccion = "",
  latitud = null,
  longitud = null,
  tituloLugar = "Ubicación del servicio",
  onCambioUbicacion,
}) {
  const latInicial = Number.isFinite(Number(latitud))
    ? Number(latitud)
    : CENTRO_MEXICO[0];
  const lngInicial = Number.isFinite(Number(longitud))
    ? Number(longitud)
    : CENTRO_MEXICO[1];

  const [coords, setCoords] = useState([latInicial, lngInicial]);
  const [textoDireccion, setTextoDireccion] = useState(direccion || "");
  const [consultaBusqueda, setConsultaBusqueda] = useState(direccion || "");
  const [sugerencias, setSugerencias] = useState([]);
  const [buscando, setBuscando] = useState(false);
  const [estadoGeocoding, setEstadoGeocoding] = useState("");

  const markerRef = useRef(null);
  const iconoPin = useMemo(() => crearIconoPin(), []);

  useEffect(() => {
    if (Number.isFinite(Number(latitud)) && Number.isFinite(Number(longitud))) {
      setCoords([Number(latitud), Number(longitud)]);
    }
  }, [latitud, longitud]);

  useEffect(() => {
    setTextoDireccion(direccion || "");
  }, [direccion]);

  const notificarCambio = (nuevaDir, nuevaLat, nuevaLng) => {
    const latRedondeada = Number(Number(nuevaLat).toFixed(7));
    const lngRedondeada = Number(Number(nuevaLng).toFixed(7));
    setCoords([latRedondeada, lngRedondeada]);
    setTextoDireccion(nuevaDir);
    if (typeof onCambioUbicacion === "function") {
      onCambioUbicacion({
        ubicacion: nuevaDir,
        latitud: latRedondeada,
        longitud: lngRedondeada,
      });
    }
  };

  // Coordenadas -> Dirección legible (Nominatim Reverse)
  const resolverDireccionDesdeCoords = async (lat, lng) => {
    setEstadoGeocoding("Obteniendo dirección exacta...");
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=es`;
      const resp = await fetch(url, {
        headers: { Accept: "application/json" },
      });
      const data = await resp.json();
      const dirEncontrada =
        data?.display_name ||
        `Lat ${Number(lat).toFixed(5)}, Lng ${Number(lng).toFixed(5)}`;
      notificarCambio(dirEncontrada, lat, lng);
      setEstadoGeocoding("");
    } catch {
      const fallbackDir = `Lat ${Number(lat).toFixed(5)}, Lng ${Number(
        lng
      ).toFixed(5)}`;
      notificarCambio(fallbackDir, lat, lng);
      setEstadoGeocoding("");
    }
  };

  // Buscar dirección por texto (Nominatim Search)
  const buscarDirecciones = async (e) => {
    e.preventDefault();
    const q = consultaBusqueda.trim();
    if (!q) return;

    setBuscando(true);
    setSugerencias([]);
    setEstadoGeocoding("");

    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=mx&limit=5&addressdetails=1&accept-language=es&q=${encodeURIComponent(
        q
      )}`;
      const resp = await fetch(url, {
        headers: { Accept: "application/json" },
      });
      const resultados = await resp.json();
      setSugerencias(Array.isArray(resultados) ? resultados : []);
      if (!resultados || resultados.length === 0) {
        setEstadoGeocoding(
          "No se encontraron coincidencias. Intenta con más detalle o mueve el pin en el mapa."
        );
      }
    } catch {
      setEstadoGeocoding("Error al buscar la dirección.");
    } finally {
      setBuscando(false);
    }
  };

  const elegirSugerencia = (item) => {
    const nuevaLat = Number(item.lat);
    const nuevaLng = Number(item.lon);
    const nombreLugar = item.display_name || consultaBusqueda.trim();
    setConsultaBusqueda(nombreLugar);
    setSugerencias([]);
    setEstadoGeocoding("");
    notificarCambio(nombreLugar, nuevaLat, nuevaLng);
  };

  const eventHandlersMarcador = useMemo(
    () => ({
      dragend() {
        if (!editable) return;
        const marker = markerRef.current;
        if (marker != null) {
          const { lat, lng } = marker.getLatLng();
          resolverDireccionDesdeCoords(lat, lng);
        }
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [editable]
  );

  const urlGoogleMaps = `https://www.google.com/maps/search/?api=1&query=${coords[0]},${coords[1]}`;

  return (
    <div
      style={{
        backgroundColor: "#F4FAF7",
        border: "1px solid #CFE2D9",
        borderRadius: "12px",
        padding: "14px",
        marginTop: "12px",
        marginBottom: "16px",
      }}
    >
      {editable && (
        <div style={{ marginBottom: "12px" }}>
          <label
            style={{
              display: "block",
              fontSize: "13px",
              fontWeight: 700,
              color: "#1F4E3D",
              marginBottom: "6px",
            }}
          >
            Buscar dirección o ajustar pin en el mapa:
          </label>

          <div style={{ display: "flex", gap: "8px" }}>
            <input
              type="text"
              value={consultaBusqueda}
              onChange={(e) => setConsultaBusqueda(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  buscarDirecciones(e);
                }
              }}
              placeholder="Ej. Mazamitla, Jalisco o Av. Reforma, CDMX..."
              style={{
                flex: 1,
                padding: "9px 12px",
                borderRadius: "8px",
                border: "1px solid #BFD8CC",
                backgroundColor: "#FFFFFF",
                fontSize: "13px",
                color: "#1B2E26",
                boxSizing: "border-box",
              }}
            />
            <button
              type="button"
              onClick={buscarDirecciones}
              disabled={buscando}
              style={{
                width: "auto",
                margin: 0,
                padding: "9px 16px",
                borderRadius: "8px",
                border: "none",
                backgroundColor: "#2B8A63",
                color: "#FAF7F2",
                fontWeight: 600,
                fontSize: "13px",
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              {buscando ? "Buscando..." : "Buscar"}
            </button>
          </div>

          {sugerencias.length > 0 && (
            <div
              style={{
                marginTop: "6px",
                backgroundColor: "#FFFFFF",
                border: "1px solid #CFE2D9",
                borderRadius: "8px",
                maxHeight: "170px",
                overflowY: "auto",
                boxShadow: "0 6px 16px rgba(0, 0, 0, 0.08)",
              }}
            >
              {sugerencias.map((item) => (
                <button
                  key={item.place_id}
                  type="button"
                  onClick={() => elegirSugerencia(item)}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "8px 12px",
                    border: "none",
                    borderBottom: "1px solid #EEF5F1",
                    backgroundColor: "#FFFFFF",
                    color: "#1B2E26",
                    fontSize: "12.5px",
                    cursor: "pointer",
                  }}
                >
                  📍 {item.display_name}
                </button>
              ))}
            </div>
          )}

          {estadoGeocoding && (
            <p
              style={{
                margin: "6px 0 0 0",
                fontSize: "12px",
                color: "#1F6F50",
                fontWeight: 600,
              }}
            >
              {estadoGeocoding}
            </p>
          )}
        </div>
      )}

      <div
        style={{
          height: editable ? "250px" : "220px",
          width: "100%",
          borderRadius: "10px",
          overflow: "hidden",
          border: "1px solid #C5DDD2",
          zIndex: 1,
        }}
      >
        <MapContainer
          center={coords}
          zoom={14}
          style={{ height: "100%", width: "100%" }}
          scrollWheelZoom={false}
        >
          <TileLayer
            attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <CentrarMapa posicion={coords} />
          <EventosMapa
            editable={editable}
            onSeleccionarCoordenadas={resolverDireccionDesdeCoords}
          />
          <Marker
            position={coords}
            icon={iconoPin}
            draggable={editable}
            ref={markerRef}
            eventHandlers={eventHandlersMarcador}
          >
            <Popup>
              <strong>{tituloLugar}</strong>
              {textoDireccion && (
                <div style={{ fontSize: "12px", marginTop: "4px" }}>
                  {textoDireccion}
                </div>
              )}
            </Popup>
          </Marker>
        </MapContainer>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "8px",
          marginTop: "10px",
          fontSize: "12px",
          color: "#455A50",
        }}
      >
        <span style={{ color: '#9a3412', fontWeight: 600 }}>
          {editable
            ? "Tip: haz clic en el mapa o arrastra el pin para afinar la ubicación."
            : textoDireccion || "Ubicación geolocalizada"}
        </span>

        <a
          href={urlGoogleMaps}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            color: "#1F4E3D",
            fontWeight: 700,
            textDecoration: "underline",
          }}
        >
          Abrir en Google Maps ↗
        </a>
      </div>
    </div>
  );
}