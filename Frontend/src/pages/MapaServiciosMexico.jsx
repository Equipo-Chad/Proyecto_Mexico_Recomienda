import React, { useMemo, useState, useEffect, useRef } from 'react';
import {
  MapContainer,
  TileLayer,
  GeoJSON,
  Marker,
  Popup,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import '../styles/MapaServiciosMexico.css';
import {
  ESTADOS_GEOJSON,
  LISTA_ESTADOS,
  LIMITES_MEXICO,
  LIMITES_NAVEGACION,
  nombreEstado,
  resolverUbicacionServicio,
} from '../utils/EstadosMexico';

const COLOR_BOSQUE = '#1F4E3D';
const COLOR_ACENTO = '#C86D3B';

const ESCALA = [
  { desde: 1, etiqueta: '1', color: '#9BDCBE' },
  { desde: 2, etiqueta: '2 a 3', color: '#4FBF8E' },
  { desde: 4, etiqueta: '4 a 6', color: '#2B8A63' },
  { desde: 7, etiqueta: '7 o más', color: '#1F4E3D' },
];

const colorPorConteo = (total) => {
  let color = null;
  ESCALA.forEach((nivel) => {
    if (total >= nivel.desde) color = nivel.color;
  });
  return color;
};

const textoServicios = (n) => (n === 1 ? '1 servicio' : `${n} servicios`);

const crearIconoPin = (color) =>
  L.divIcon({
    className: 'mx-pin',
    html: `<span style="background-color:${color}"></span>`,
    iconSize: [22, 22],
    iconAnchor: [11, 22],
    popupAnchor: [0, -20],
  });

const ICONO_NORMAL = crearIconoPin(COLOR_BOSQUE);
const ICONO_DESTACADO = crearIconoPin(COLOR_ACENTO);

function AjustarVista({ estadoId, limites }) {
  const map = useMap();
  const estadoPrevio = useRef(estadoId);

  useEffect(() => {
    if (estadoPrevio.current === estadoId) return;
    estadoPrevio.current = estadoId;

    if (estadoId && limites[estadoId] && limites[estadoId].isValid()) {
      map.flyToBounds(limites[estadoId], {
        padding: [28, 28],
        maxZoom: 8,
        duration: 0.8,
      });
    } else {
      map.flyToBounds(LIMITES_MEXICO, { padding: [8, 8], duration: 0.8 });
    }
  }, [estadoId, limites, map]);

  return null;
}

export default function MapaServiciosMexico({
  servicios = [],
  filtrado = false,
  onVerServicio,
  imagenFallback,
}) {
  const [estadoSel, setEstadoSel] = useState(null);

  const limitesPorEstado = useMemo(() => {
    const limites = {};
    (ESTADOS_GEOJSON?.features || []).forEach((f) => {
      try {
        if (f?.properties?.id && f?.geometry) {
          limites[f.properties.id] = L.geoJSON(f).getBounds();
        }
      } catch {
        // Ignorar geometría inválida si existiera
      }
    });
    return limites;
  }, []);

  const ubicados = useMemo(
    () =>
      (servicios || []).map((s) => ({
        ...s,
        ...resolverUbicacionServicio(s),
      })),
    [servicios]
  );

  const porEstado = useMemo(() => {
    const grupos = {};
    ubicados.forEach((s) => {
      if (!s.estadoId) return;
      if (!grupos[s.estadoId]) grupos[s.estadoId] = [];
      grupos[s.estadoId].push(s);
    });
    return grupos;
  }, [ubicados]);

  const totalUbicados = ubicados.filter((s) => s.estadoId).length;
  const sinUbicacion = ubicados.length - totalUbicados;

  const ranking = useMemo(
    () =>
      LISTA_ESTADOS.map((e) => ({
        ...e,
        total: (porEstado[e.id] || []).length,
      }))
        .filter((e) => e.total > 0)
        .sort((a, b) => b.total - a.total || a.nombre.localeCompare(b.nombre, 'es')),
    [porEstado]
  );
  const maxTotal = ranking.length > 0 ? ranking[0].total : 0;

  const serviciosDelEstado = estadoSel ? porEstado[estadoSel] || [] : [];

  const alternarEstado = (id) =>
    setEstadoSel((prev) => (prev === id ? null : id));

  const estiloEstado = (feature) => {
    const id = feature.properties.id;
    const total = (porEstado[id] || []).length;
    const color = colorPorConteo(total);
    const seleccionado = id === estadoSel;

    return {
      color: '#6F8B7E',
      weight: 1,
      opacity: 1,
      fillColor: color || '#FFFFFF',
      fillOpacity: seleccionado ? (color ? 0.82 : 0.4) : color ? 0.62 : 0.08,
    };
  };

  const alCadaEstado = (feature, layer) => {
    const { id, nombre } = feature.properties;
    const total = (porEstado[id] || []).length;

    layer.bindTooltip(
      `<strong>${nombre}</strong><br/>${
        total === 0 ? 'Sin servicios por ahora' : textoServicios(total)
      }`,
      { sticky: true, direction: 'top', className: 'mx-tooltip' }
    );

    layer.on({
      click: () => alternarEstado(id),
      mouseover: (e) => e.target.setStyle({ weight: 2.5, color: COLOR_BOSQUE }),
      mouseout: (e) => e.target.setStyle(estiloEstado(feature)),
    });
  };

  const claveCapa = `${estadoSel || 'todos'}|${ranking
    .map((e) => `${e.id}:${e.total}`)
    .join(',')}`;

  const estadoDestacado = useMemo(
    () =>
      estadoSel
        ? (ESTADOS_GEOJSON?.features || []).find((f) => f.properties?.id === estadoSel)
        : null,
    [estadoSel]
  );

  const renderServicio = (s) => (
    <li key={s.id}>
      <button
        type="button"
        className="mx-servicio"
        onClick={() => onVerServicio && onVerServicio(s.id)}
      >
        <img
          src={s.imagen || imagenFallback}
          alt={s.titulo || 'Servicio turístico'}
          loading="lazy"
          onError={(e) => {
            if (!imagenFallback) return;
            e.currentTarget.onerror = null;
            e.currentTarget.src = imagenFallback;
          }}
        />
        <span className="mx-servicio-texto">
          <strong>{s.titulo}</strong>
          <span className="mx-servicio-lugar">
            {s.ubicacionOriginal || s.ubicacion || nombreEstado(s.estadoId)}
          </span>
          <span className="mx-servicio-meta">
            {s.categoria} · ★ {s.rating}
          </span>
        </span>
        <span className="mx-servicio-precio">${s.precio} MXN</span>
      </button>
    </li>
  );

  return (
    <section
      id="mapa-servicios-mexico"
      className="mx-mapa"
      aria-labelledby="mx-mapa-titulo"
    >
      <header className="mx-mapa-encabezado">
        <h2 id="mx-mapa-titulo">Servicios turísticos en el mapa de México</h2>
        <p>
          Selecciona un estado en el mapa o en el selector para ver cuántos servicios
          están registrados y cuáles son.
          {filtrado && ' Solo se muestran los resultados de tus filtros.'}
        </p>
      </header>

      <div className="mx-mapa-cuerpo">
        <div className="mx-mapa-lienzo">
          <MapContainer
            bounds={LIMITES_MEXICO}
            boundsOptions={{ padding: [8, 8] }}
            maxBounds={LIMITES_NAVEGACION}
            maxBoundsViscosity={0.7}
            minZoom={3}
            zoomSnap={0.25}
            scrollWheelZoom={false}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <GeoJSON
              key={claveCapa}
              data={ESTADOS_GEOJSON}
              style={estiloEstado}
              onEachFeature={alCadaEstado}
            />

            {estadoDestacado && (
              <GeoJSON
                key={`contorno-${estadoSel}`}
                data={estadoDestacado}
                interactive={false}
                style={{ color: COLOR_ACENTO, weight: 3.5, fill: false }}
              />
            )}

            {ubicados
              .filter((s) => s.coords)
              .map((s) => {
                const enSeleccion = estadoSel && s.estadoId === estadoSel;
                return (
                  <Marker
                    key={`pin-${s.id}`}
                    position={s.coords}
                    icon={enSeleccion ? ICONO_DESTACADO : ICONO_NORMAL}
                    opacity={estadoSel && !enSeleccion ? 0.45 : 1}
                    zIndexOffset={enSeleccion ? 500 : 0}
                  >
                    <Popup>
                      <div className="mx-popup">
                        <strong>{s.titulo}</strong>
                        <span>
                          {s.ubicacionOriginal ||
                            s.ubicacion ||
                            nombreEstado(s.estadoId)}
                        </span>
                        <span>${s.precio} MXN</span>
                        <button
                          type="button"
                          onClick={() => onVerServicio && onVerServicio(s.id)}
                        >
                          Ver servicio
                        </button>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}

            <AjustarVista estadoId={estadoSel} limites={limitesPorEstado} />
          </MapContainer>

          <div className="mx-leyenda" aria-label="Leyenda: servicios por estado">
            <span className="mx-leyenda-titulo">Servicios por estado</span>
            <ul>
              {ESCALA.map((nivel) => (
                <li key={nivel.etiqueta}>
                  <i style={{ backgroundColor: nivel.color }} aria-hidden="true" />
                  {nivel.etiqueta}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <aside className="mx-panel" aria-live="polite">
          <div className="mx-panel-selector">
            <label htmlFor="mx-selector-estado">Seleccionar estado</label>
            <select
              id="mx-selector-estado"
              value={estadoSel || ''}
              onChange={(e) => setEstadoSel(e.target.value || null)}
            >
              <option value="">Todos los estados</option>
              {LISTA_ESTADOS.map((e) => {
                const total = (porEstado[e.id] || []).length;
                return (
                  <option key={e.id} value={e.id}>
                    {e.nombre}
                    {total > 0 ? ` (${total})` : ''}
                  </option>
                );
              })}
            </select>
          </div>

          {!estadoSel && (
            <>
              <h3 className="mx-panel-titulo">
                {totalUbicados === 0
                  ? 'Aún no hay servicios registrados en el mapa'
                  : `${textoServicios(totalUbicados)} en ${ranking.length} ${
                      ranking.length === 1 ? 'estado' : 'estados'
                    }`}
              </h3>

              {ranking.length > 0 && (
                <ol className="mx-ranking">
                  {ranking.map((e) => (
                    <li key={e.id}>
                      <button
                        type="button"
                        className="mx-ranking-item"
                        onClick={() => alternarEstado(e.id)}
                      >
                        <span className="mx-ranking-nombre">{e.nombre}</span>
                        <span className="mx-ranking-barra" aria-hidden="true">
                          <i style={{ width: `${(e.total / maxTotal) * 100}%` }} />
                        </span>
                        <span className="mx-ranking-total">{e.total}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              )}
            </>
          )}

          {estadoSel && (
            <>
              <button
                type="button"
                className="mx-volver"
                onClick={() => setEstadoSel(null)}
              >
                ← Todos los estados
              </button>
              <h3 className="mx-panel-titulo">{nombreEstado(estadoSel)}</h3>
              <p className="mx-panel-conteo">
                {serviciosDelEstado.length === 0
                  ? 'Todavía no hay servicios registrados en este estado.'
                  : `${textoServicios(serviciosDelEstado.length)} ${
                      serviciosDelEstado.length === 1 ? 'registrado' : 'registrados'
                    } en este estado:`}
              </p>

              {serviciosDelEstado.length > 0 && (
                <ul className="mx-lista">
                  {serviciosDelEstado.map(renderServicio)}
                </ul>
              )}
            </>
          )}

          {sinUbicacion > 0 && (
            <p className="mx-nota">
              {sinUbicacion === 1
                ? '1 servicio no tiene una ubicación reconocible para el mapa.'
                : `${sinUbicacion} servicios no tienen una ubicación reconocible para el mapa.`}
            </p>
          )}
        </aside>
      </div>
    </section>
  );
}