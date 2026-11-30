import React, { useMemo, useState, useEffect, useRef, useCallback } from 'react';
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
const COLOR_SIN_SERVICIOS = '#E6E3DC';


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
  const [busquedaEtiqueta, setBusquedaEtiqueta] = useState('');
  const limitesPorEstado = useMemo(() => {
    const limites = {};
    (ESTADOS_GEOJSON?.features || []).forEach((f) => {
      try {
        if (f?.properties?.id && f?.geometry) {
          limites[f.properties.id] = L.geoJSON(f).getBounds();
        }
      } catch {
        // Ignorar geometría inválida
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
  const serviciosDelEstado = useMemo(
  () => (estadoSel ? porEstado[estadoSel] || [] : []),
  [estadoSel, porEstado]
);
  const totalUbicados = ubicados.filter((s) => s.estadoId).length;
  const sinUbicacion = ubicados.length - totalUbicados;
  const normalizarTexto = (txt = '') =>
  String(txt)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

const extraerEtiquetas = (srv) => {
  const raw = srv?.etiquetas ?? srv?.preferencias ?? [];
  if (Array.isArray(raw)) return raw.map(String);
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.map(String) : [raw];
    } catch {
      return raw.split(',').map((t) => t.trim()).filter(Boolean);
    }
  }
  return [];
};
const coincideConBusqueda = useCallback(
  (srv) => {
    const q = normalizarTexto(busquedaEtiqueta);
    if (!q) return true;

    const etiquetas = extraerEtiquetas(srv).join(' ');
    const campos = [
      etiquetas,
      srv.titulo || srv.nombre || '',
      srv.categoria || '',
      srv.ubicacionOriginal || srv.ubicacion || '',
    ].join(' ');

    return normalizarTexto(campos).includes(q);
  },
  [busquedaEtiqueta]
);
const serviciosDelEstadoFiltrados = useMemo(
  () => serviciosDelEstado.filter(coincideConBusqueda),
  [serviciosDelEstado, coincideConBusqueda]
);

const serviciosGlobalesFiltrados = useMemo(
  () => ubicados.filter((s) => s.estadoId && coincideConBusqueda(s)),
  [ubicados, coincideConBusqueda]
);


  const ranking = useMemo(
    () =>
      LISTA_ESTADOS.map((e) => ({
        ...e,
        total: (porEstado[e.id] || []).length,
      }))
        .filter((e) => e.total > 0)
        .sort(
          (a, b) =>
            b.total - a.total || a.nombre.localeCompare(b.nombre, 'es')
        ),
    [porEstado]
  );
  const maxTotal = ranking.length > 0 ? ranking[0].total : 0;

  
  
  const alternarEstado = (id) =>
    setEstadoSel((prev) => (prev === id ? null : id));

  const estiloEstado = (feature) => {
    const id = feature.properties.id;
    const total = (porEstado[id] || []).length;
    const color = colorPorConteo(total);
    const seleccionado = id === estadoSel;
    const tieneServicios = total > 0;

    return {
      color: tieneServicios ? '#4E7363' : '#9AA59F',
      weight: seleccionado ? 2.5 : tieneServicios ? 1.4 : 1,
      dashArray: tieneServicios ? null : '4 4',
      opacity: 1,
      fillColor: color || COLOR_SIN_SERVICIOS,
      fillOpacity: seleccionado
        ? tieneServicios
          ? 0.85
          : 0.72
        : tieneServicios
        ? 0.78
        : 0.55,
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
        ? (ESTADOS_GEOJSON?.features || []).find(
            (f) => f.properties?.id === estadoSel
          )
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

  const conteoMostrado = estadoSel
    ? serviciosDelEstado.length
    : totalUbicados;

  return (
    <section
      id="mapa-servicios-mexico"
      className="mx-mapa"
      aria-labelledby="mx-mapa-titulo"
    >
      <header className="mx-mapa-encabezado">
        <h2 id="mx-mapa-titulo">Servicios turísticos en el mapa de México</h2>
        <p>
          Selecciona un estado en el mapa o en el selector para ver cuántos
          servicios están registrados y cuáles son.
          {filtrado && ' Solo se muestran los resultados de tus filtros.'}
        </p>
      </header>

      <div className="mx-mapa-cuerpo">
        <div className="mx-mapa-columna-izq">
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
                attribution="Tiles © Esri — Esri, DeLorme, NAVTEQ"
                url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}"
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

              {estadoSel &&
                ubicados
                  .filter((s) => s.coords && s.estadoId === estadoSel)
                  .map((s) => (
                    <Marker
                      key={`pin-${s.id}`}
                      position={s.coords}
                      icon={ICONO_DESTACADO}
                      zIndexOffset={500}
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
                  ))}

              <AjustarVista estadoId={estadoSel} limites={limitesPorEstado} />
            </MapContainer>

            <div className="mx-leyenda" aria-label="Leyenda: servicios por estado">
              <span className="mx-leyenda-titulo">Servicios por estado</span>
              <ul>
                <li>
                  <i
                    style={{
                      backgroundColor: COLOR_SIN_SERVICIOS,
                      border: '1px dashed #9AA59F',
                    }}
                    aria-hidden="true"
                  />
                  Sin servicios aún
                </li>
                {ESCALA.map((nivel) => (
                  <li key={nivel.etiqueta}>
                    <i
                      style={{ backgroundColor: nivel.color }}
                      aria-hidden="true"
                    />
                    {nivel.etiqueta}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mx-mapa-hero-contador">
            <span className="mx-contador-linea-superior">
              SERVICIOS REGISTRADOS
            </span>
            <span className="mx-contador-linea-inferior">
              {conteoMostrado} {conteoMostrado === 1 ? 'EXPERIENCIA' : 'EXPERIENCIAS'}
              {estadoSel ? ` EN ${nombreEstado(estadoSel).toUpperCase()}` : ''}
            </span>
          </div>
        </div>

        <aside className="mx-panel" aria-live="polite">
  <h3 className="mx-panel-titulo-naranja">¿Qué servicio buscas?</h3>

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

  <div className="mx-panel-busqueda-etiqueta">
    <label htmlFor="mx-buscar-etiqueta">
      {estadoSel
        ? `Buscar etiqueta en ${nombreEstado(estadoSel)}`
        : 'Buscar por etiqueta'}
    </label>
    <div className="mx-input-etiqueta-wrap">
      <input
        id="mx-buscar-etiqueta"
        type="text"
        placeholder="Escribe una etiqueta..."
        value={busquedaEtiqueta}
        onChange={(e) => setBusquedaEtiqueta(e.target.value)}
      />
      {busquedaEtiqueta && (
        <button
          type="button"
          className="mx-limpiar-etiqueta"
          onClick={() => setBusquedaEtiqueta('')}
          aria-label="Limpiar búsqueda"
        >
          ✕
        </button>
      )}
    </div>
  </div>

  {!estadoSel && !busquedaEtiqueta.trim() && (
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
                  <i
                    style={{
                      width: `${maxTotal > 0 ? (e.total / maxTotal) * 100 : 0}%`,
                    }}
                  />
                </span>
                <span className="mx-ranking-total">{e.total}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </>
  )}

  {!estadoSel && busquedaEtiqueta.trim() && (
    <>
      <h3 className="mx-panel-titulo">
        {serviciosGlobalesFiltrados.length === 0
          ? 'Sin coincidencias para esa etiqueta'
          : textoServicios(serviciosGlobalesFiltrados.length)}
      </h3>
      {serviciosGlobalesFiltrados.length > 0 && (
        <ul className="mx-lista">
          {serviciosGlobalesFiltrados.map(renderServicio)}
        </ul>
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
        {serviciosDelEstadoFiltrados.length === 0
          ? 'No hay servicios con ese filtro en este estado.'
          : `${textoServicios(serviciosDelEstadoFiltrados.length)} ${
              serviciosDelEstadoFiltrados.length === 1
                ? 'disponible'
                : 'disponibles'
            }:`}
      </p>

      {serviciosDelEstadoFiltrados.length > 0 && (
        <ul className="mx-lista">
          {serviciosDelEstadoFiltrados.map(renderServicio)}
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