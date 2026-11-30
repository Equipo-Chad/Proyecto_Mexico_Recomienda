import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/ServiciosTurista.css';
import {
  AREAS,
  IMAGEN_FALLBACK,
  areaDeServicio,
} from '../utils/serviciosTurista';
import { calcularPuntajeRecomendacion } from '../utils/etiquetasPreferencias';

const HUECO_CARRUSEL = 22;

/* ---------- Tarjeta de servicio (misma info que en Inicio) ---------- */

const TarjetaServicio = ({ servicio, alAbrir }) => (
  <article className="svc-card" onClick={() => alAbrir(servicio.id)}>
    <div className="svc-card-imagen-caja">
      <img
        src={servicio.imagen}
        alt={servicio.titulo}
        className="svc-card-imagen"
        draggable={false}
        onError={(e) => {
          e.currentTarget.onerror = null;
          e.currentTarget.src = IMAGEN_FALLBACK;
        }}
      />

      {servicio.esParaTi && (
        <div className="svc-card-paraTi">✨ Para ti</div>
      )}
    </div>

    <div className="svc-card-info">
      <div className="svc-card-header">
        <h3>{servicio.ubicacion}</h3>
        <div className="svc-card-rating">★ {servicio.rating}</div>
      </div>

      <p className="svc-card-titulo">{servicio.titulo}</p>
      <p className="svc-card-descripcion">{servicio.descripcion}</p>

      <div className="svc-card-meta">
        <div className="svc-chip">👥 Máx. {servicio.limiteCarga} pers.</div>

        {servicio.etiquetas?.slice(0, 1).map((tag) => (
          <div key={tag} className="svc-chip">
            {tag}
          </div>
        ))}
      </div>

      <p className="svc-card-precio">
        <strong>${servicio.precio} MXN</strong> / persona
      </p>
    </div>
  </article>
);

/* =========================================================
   Resultados por categoría + carrusel de siempre
   ========================================================= */

const ServiciosTurista = ({
  servicios = [],
  cargando = false,
  areaActiva = null,
  alLimpiarArea,
  intereses = [],
}) => {
  const navigate = useNavigate();

  const resultadosRef = useRef(null);
  const visorRef = useRef(null);
  const arrastrandoRef = useRef(false);
  const huboArrastreRef = useRef(false);
  const inicioXRef = useRef(0);
  const scrollInicialRef = useRef(0);

  const [pausado, setPausado] = useState(false);
  const [arrastrando, setArrastrando] = useState(false);

  /* Servicios ordenados por afinidad con las preferencias del turista */
  const serviciosOrdenados = useMemo(
    () =>
      servicios
        .map((srv) => {
          const { score, esParaTi } = calcularPuntajeRecomendacion(
            srv,
            intereses
          );
          return { ...srv, _score: score, esParaTi };
        })
        .sort((a, b) => b._score - a._score),
    [servicios, intereses]
  );

  const area = AREAS.find((a) => a.id === areaActiva) || null;

  const serviciosDelArea = useMemo(
    () =>
      area
        ? serviciosOrdenados.filter((s) => areaDeServicio(s) === area.id)
        : [],
    [serviciosOrdenados, area]
  );

  /* Al elegir una categoría, baja suavemente a los resultados */
  useEffect(() => {
    if (!areaActiva || !resultadosRef.current) return undefined;

    const temporizador = setTimeout(() => {
      resultadosRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 60);

    return () => clearTimeout(temporizador);
  }, [areaActiva]);

  const abrirServicio = (id) => {
    if (huboArrastreRef.current) return;
    navigate(`/servicio/${id}`);
  };

  /* ---------- Carrusel ---------- */

  const pasoCarrusel = () => {
    const tarjeta = visorRef.current?.querySelector('.svc-card');
    return tarjeta ? tarjeta.offsetWidth + HUECO_CARRUSEL : 330;
  };

  const desplazar = (direccion) => {
    visorRef.current?.scrollBy({
      left: direccion * pasoCarrusel(),
      behavior: 'smooth',
    });
  };

  useEffect(() => {
    const sinMovimiento = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (pausado || arrastrando || sinMovimiento || serviciosOrdenados.length <= 1) {
      return undefined;
    }

    const intervalo = setInterval(() => {
      const el = visorRef.current;
      if (!el) return;

      const maximo = el.scrollWidth - el.clientWidth;
      if (maximo <= 0) return;

      const siguiente = el.scrollLeft + pasoCarrusel();

      el.scrollTo({
        left: siguiente >= maximo - 8 ? 0 : siguiente,
        behavior: 'smooth',
      });
    }, 3500);

    return () => clearInterval(intervalo);
  }, [pausado, arrastrando, serviciosOrdenados.length]);

  const iniciarArrastre = (e) => {
    const el = visorRef.current;
    if (!el) return;

    arrastrandoRef.current = true;
    huboArrastreRef.current = false;
    setArrastrando(true);

    inicioXRef.current = e.pageX - el.offsetLeft;
    scrollInicialRef.current = el.scrollLeft;
  };

  const moverArrastre = (e) => {
    if (!arrastrandoRef.current || !visorRef.current) return;

    const distancia = e.pageX - visorRef.current.offsetLeft - inicioXRef.current;

    if (Math.abs(distancia) > 6) huboArrastreRef.current = true;

    e.preventDefault();
    visorRef.current.scrollLeft = scrollInicialRef.current - distancia * 1.25;
  };

  const terminarArrastre = () => {
    if (!arrastrandoRef.current) return;

    arrastrandoRef.current = false;
    setArrastrando(false);

    setTimeout(() => {
      huboArrastreRef.current = false;
    }, 60);
  };

  return (
    <>
      {/* =====================================================
          RESULTADOS DE LA CATEGORÍA ELEGIDA
          ===================================================== */}
      {area && (
        <section
          ref={resultadosRef}
          className="dashboard-panel svc-panel svc-resultados"
          aria-live="polite"
        >
          <div className="panel-heading">
            <div>
              <span className="panel-kicker">CATEGORÍA SELECCIONADA</span>

              <h2>
                {area.icono} {area.titulo}
              </h2>

              <p className="panel-description">
                {serviciosDelArea.length > 0
                  ? `${serviciosDelArea.length} ${
                      serviciosDelArea.length === 1
                        ? 'experiencia disponible'
                        : 'experiencias disponibles'
                    } en esta categoría.`
                  : area.descripcion}
              </p>
            </div>

            <button
              type="button"
              className="panel-link svc-boton-limpiar"
              onClick={alLimpiarArea}
            >
              ✕ Quitar filtro
            </button>
          </div>

          {cargando ? (
            <p className="svc-vacio">Cargando experiencias…</p>
          ) : serviciosDelArea.length === 0 ? (
            <div className="svc-vacio">
              <strong>Aún no hay experiencias en {area.titulo}.</strong>
              <span>
                Mientras tanto, explora todas las experiencias más abajo.
              </span>
            </div>
          ) : (
            <div className="svc-grid">
              {serviciosDelArea.map((servicio) => (
                <TarjetaServicio
                  key={servicio.id}
                  servicio={servicio}
                  alAbrir={abrirServicio}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* =====================================================
          CARRUSEL DE SERVICIOS (todos)
          ===================================================== */}
      <section className="dashboard-panel svc-panel svc-carrusel-panel">
        <div className="panel-heading">
          <div>
            <span className="panel-kicker">
              {intereses.length > 0
                ? 'RECOMENDADO SEGÚN TUS PREFERENCIAS'
                : 'COMUNIDADES ANFITRIONAS'}
            </span>

            <h2>Descubre experiencias auténticas</h2>
          </div>

          <div className="svc-controles" aria-label="Controles del carrusel">
            <button
              type="button"
              className="svc-flecha"
              onClick={() => desplazar(-1)}
              aria-label="Deslizar a la izquierda"
            >
              ‹
            </button>

            <button
              type="button"
              className="svc-flecha"
              onClick={() => desplazar(1)}
              aria-label="Deslizar a la derecha"
            >
              ›
            </button>
          </div>
        </div>

        {cargando ? (
          <p className="svc-vacio">Cargando experiencias…</p>
        ) : serviciosOrdenados.length === 0 ? (
          <p className="svc-vacio">
            Todavía no hay experiencias publicadas. Vuelve pronto.
          </p>
        ) : (
          <div
            ref={visorRef}
            className={`svc-visor ${arrastrando ? 'svc-visor-arrastrando' : ''}`}
            onMouseEnter={() => setPausado(true)}
            onMouseLeave={() => {
              setPausado(false);
              terminarArrastre();
            }}
            onMouseDown={iniciarArrastre}
            onMouseMove={moverArrastre}
            onMouseUp={terminarArrastre}
          >
            <div className="svc-track">
              {serviciosOrdenados.map((servicio) => (
                <TarjetaServicio
                  key={servicio.id}
                  servicio={servicio}
                  alAbrir={abrirServicio}
                />
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
};

export default ServiciosTurista;