import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/Inicio.css';
import MapaServiciosMexico from './MapaServiciosMexico';
import { generarItinerarioIA } from '../services/api';
import {
  ETIQUETAS_TEXTO as ETIQUETAS_FILTRO,
  calcularPuntajeRecomendacion,
} from '../utils/etiquetasPreferencias';

const IMAGEN_FALLBACK =
  'https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=500&q=80';

const CHEVRON_SELECT_SVG =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%231F4E3D' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'/></svg>\")";

const CATEGORIAS_BASE = [
  'Todas',
  'Hospedaje',
  'Aventura',
  'Gastronomía',
  'Taller Artesanal',
  'Recorrido Guiado',
];

const SERVICIOS_DEFAULT = [
  {
    id: 1,
    titulo: 'Cabaña Ecoturística en el Bosque',
    ubicacion: 'Mazamitla, Jalisco',
    latitud: 19.9167,
    longitud: -103.0167,
    categoria: 'Ecoturismo',
    descripcion:
      'Estancia rodeada de pinos con prácticas sustentables, desayuno artesanal y senderismo guiado.',
    precio: 1200,
    limiteCarga: 4,
    etiquetas: ['🌿 Naturaleza & Ecosistemas'],
    imagen: 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=500&q=80',
    rating: '4.8',
  },
  {
    id: 2,
    titulo: 'Taller de Alfarería Tradicional',
    ubicacion: 'Tzintzuntzan, Michoacán',
    latitud: 19.6322,
    longitud: -101.5778,
    categoria: 'Taller Artesanal',
    descripcion:
      'Moldea y decora piezas de barro guiado por maestros artesanos de la comunidad.',
    precio: 400,
    limiteCarga: 8,
    etiquetas: ['🖌️ Pintura & Artesanías'],
    imagen: 'https://images.unsplash.com/photo-1610719875537-c812163b0b75?w=500&q=80',
    rating: '4.9',
  },
  {
    id: 3,
    titulo: 'Recorrido en Kayak por Manglares',
    ubicacion: 'Celestún, Yucatán',
    latitud: 20.8606,
    longitud: -90.3994,
    categoria: 'Aventura',
    descripcion:
      'Navegación tranquila entre manglares protegidos y avistamiento de aves costeras.',
    precio: 850,
    limiteCarga: 6,
    etiquetas: ['🐾 Fauna & Avistamiento'],
    imagen: 'https://images.unsplash.com/photo-1455729571761-46ce36e67dbd?w=500&q=80',
    rating: '4.7',
  },
  {
    id: 4,
    titulo: 'Hospedaje Sustentable Comunitario',
    ubicacion: 'Sierra Gorda, Querétaro',
    latitud: 21.2178,
    longitud: -99.4731,
    categoria: 'Hospedaje',
    descripcion:
      'Alojamiento comunitario con energía solar, comida casera de temporada y senderismo.',
    precio: 950,
    limiteCarga: 2,
    etiquetas: ['⛺ Camping & Glamping'],
    imagen: 'https://images.unsplash.com/photo-1449844908441-8829872d2607?w=500&q=80',
    rating: '5.0',
  },
  {
    id: 5,
    titulo: 'Ruta del Café y Cascadas',
    ubicacion: 'Cuetzalan, Puebla',
    latitud: 20.0206,
    longitud: -97.5253,
    categoria: 'Gastronomía',
    descripcion:
      'Recorrido por cafetales de sombra, degustación orgánica local y visita a cascadas.',
    precio: 650,
    limiteCarga: 10,
    etiquetas: ['☕ Comida Tradicional'],
    imagen: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=500&q=80',
    rating: '4.9',
  },
];

const normalizarTexto = (texto = '') =>
  String(texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

const limpiarEtiquetaBase = (txt = '') =>
  normalizarTexto(txt)
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const parsearListaJSON = (raw) => {
  if (Array.isArray(raw)) return raw;
  if (!raw) return [];
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return raw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return [];
};

const normalizarServicioBD = (item, index) => {
  const defaultRef = SERVICIOS_DEFAULT[index % SERVICIOS_DEFAULT.length];
  const imagenValida =
    item.imagen && String(item.imagen).trim() !== ''
      ? item.imagen
      : defaultRef?.imagen || IMAGEN_FALLBACK;

  const categoria = item.categoria || 'Experiencia';
  const descripcionLimpia =
    item.descripcion && String(item.descripcion).trim() !== ''
      ? String(item.descripcion).trim()
      : `Experiencia sustentable de ${categoria.toLowerCase()} guiada por anfitriones locales.`;

  return {
    id: item.id_servicio ?? item.id ?? `bd-${index}`,
    titulo: item.nombre || item.titulo || 'Experiencia comunitaria',
    ubicacion: item.ubicacion || categoria,
    ubicacionOriginal: item.ubicacion ? String(item.ubicacion) : '',
    latitud: item.latitud ?? null,
    longitud: item.longitud ?? null,
    categoria,
    descripcion: descripcionLimpia,
    precio: Number(item.precio ?? 0),
    limiteCarga: item.limite_carga ?? 15,
    etiquetas: parsearListaJSON(item.etiquetas),
    imagen: imagenValida,
    rating: Number(
      item.calificacion_promedio ?? item.rating ?? defaultRef?.rating ?? 4.9
    ).toFixed(1),
    estado: item.estado || 'Activo',
  };
};

const Inicio = () => {
  const navigate = useNavigate();
  const visorCarruselRef = useRef(null);
  const isDraggingRef = useRef(false);
  const hasDraggedRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftStartRef = useRef(0);

  const [servicios, setServicios] = useState(SERVICIOS_DEFAULT);
  const [pausado, setPausado] = useState(false);
  const [arrastrando, setArrastrando] = useState(false);
  const [usuario, setUsuario] = useState(null);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [modalIA, setModalIA] = useState(false);
  const [itinerarioIA, setItinerarioIA] = useState(null);
  const [cargandoIA, setCargandoIA] = useState(false);
  const [errorIA, setErrorIA] = useState('');

  const [terminoBusqueda, setTerminoBusqueda] = useState('');
  const [busquedaActiva, setBusquedaActiva] = useState('');
  const [categoriaActiva, setCategoriaActiva] = useState('Todas');
  const [etiquetaActiva, setEtiquetaActiva] = useState('');
  const [soloMisPreferencias, setSoloMisPreferencias] = useState(false);
  const [categoriasAbiertas, setCategoriasAbiertas] = useState(false);

  const [esMovil, setEsMovil] = useState(
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );

  useEffect(() => {
    const alRedimensionar = () => setEsMovil(window.innerWidth <= 768);
    window.addEventListener('resize', alRedimensionar);
    return () => window.removeEventListener('resize', alRedimensionar);
  }, []);

  useEffect(() => {
    const sesionGuardada = localStorage.getItem('usuario');
    if (sesionGuardada) {
      try {
        const parsed = JSON.parse(sesionGuardada);
        const datosUsuario = parsed?.usuario || parsed;
        const idUsuario = datosUsuario?.id_usuario || datosUsuario?.id;
        const esCuentaReal =
          datosUsuario &&
          datosUsuario.nombre &&
          Boolean(idUsuario || datosUsuario.correo || datosUsuario.email);

        if (esCuentaReal) {
          const normalizado = {
            ...datosUsuario,
            intereses: parsearListaJSON(datosUsuario.intereses),
          };
          setUsuario(normalizado);

          if (idUsuario) {
            fetch(`/api/usuarios/${idUsuario}`)
              .then((r) => (r.ok ? r.json() : null))
              .then((perfil) => {
                if (perfil && Array.isArray(perfil.intereses)) {
                  const actualizado = { ...normalizado, ...perfil };
                  setUsuario(actualizado);
                  localStorage.setItem('usuario', JSON.stringify(actualizado));
                }
              })
              .catch(() => {});
          }
        } else {
          localStorage.removeItem('usuario');
          setUsuario(null);
        }
      } catch (e) {
        console.error('Error leyendo sesión:', e);
        localStorage.removeItem('usuario');
      }
    }
  }, []);


  useEffect(() => {
    let activo = true;

    const cargarServicios = async () => {
      try {
        const res = await fetch('/api/servicios');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const lista = Array.isArray(data) ? data : data.servicios || [];

        if (!activo) return;
        setServicios(
          lista.length > 0 ? lista.map(normalizarServicioBD) : SERVICIOS_DEFAULT
        );
      } catch (err) {
        console.warn('No se pudieron cargar servicios de la BD, usando default:', err);
        if (activo) setServicios(SERVICIOS_DEFAULT);
      }
    };

    cargarServicios();
    return () => {
      activo = false;
    };
  }, []);

  const interesesUsuario = useMemo(
    () => parsearListaJSON(usuario?.intereses),
    [usuario]
  );
  const serviciosConEstado = useMemo(() => {
  return [...servicios]
    .map((srv) => {
      const estadoRaw = String(srv.estado || 'Activo').trim().toLowerCase();
      let estadoEtiqueta = 'Activo';
      if (estadoRaw.includes('mantenimiento')) {
        estadoEtiqueta = 'En mantenimiento';
      } else if (
        estadoRaw.includes('desactivado') ||
        estadoRaw.includes('inactivo') ||
        estadoRaw.includes('pausado')
      ) {
        estadoEtiqueta = 'Desactivado';
      }

      const noDisponible = estadoEtiqueta !== 'Activo';
      const { score, esParaTi } = calcularPuntajeRecomendacion(
        srv,
        interesesUsuario
      );

      return {
        ...srv,
        estadoNormalizado: estadoEtiqueta,
        noDisponible,
        _score: score,
        esParaTi,
      };
    })
    .sort((a, b) => b._score - a._score);
}, [servicios, interesesUsuario]);

  const serviciosFiltrados = useMemo(() => {
    const q = normalizarTexto(busquedaActiva);
    const esBusquedaExplicita = Boolean(q);
    const interesesLimpios = interesesUsuario.map(limpiarEtiquetaBase);

    return serviciosConEstado.filter((srv) => {
      if (srv.noDisponible && !esBusquedaExplicita) {
        return false;
      }

      if (q) {
        const coincideTexto =
          normalizarTexto(srv.titulo).includes(q) ||
          normalizarTexto(srv.ubicacion).includes(q) ||
          normalizarTexto(srv.descripcion).includes(q) ||
          normalizarTexto(srv.categoria).includes(q) ||
          normalizarTexto(srv.estadoNormalizado).includes(q) ||
          (srv.etiquetas || []).some((t) => normalizarTexto(t).includes(q));
        if (!coincideTexto) return false;
      }

      if (categoriaActiva !== 'Todas') {
        if (normalizarTexto(srv.categoria) !== normalizarTexto(categoriaActiva)) {
          return false;
        }
      }

      if (etiquetaActiva) {
        const target = limpiarEtiquetaBase(etiquetaActiva);
        const tieneTag = (srv.etiquetas || []).some((t) =>
          limpiarEtiquetaBase(t).includes(target)
        );
        if (!tieneTag) return false;
      }

      if (soloMisPreferencias && interesesLimpios.length > 0) {
        if (!srv.esParaTi) return false;
      }

      return true;
    });
  }, [
    serviciosConEstado,
    busquedaActiva,
    categoriaActiva,
    etiquetaActiva,
    soloMisPreferencias,
    interesesUsuario,
  ]);
  const serviciosRecomendados = useMemo(() => {
    return serviciosConEstado.filter((srv) => !srv.noDisponible);
  }, [serviciosConEstado]);

  const categoriasDisponibles = useMemo(() => {
    const extras = servicios
      .map((s) => s.categoria)
      .filter((c) => c && !CATEGORIAS_BASE.includes(c));
    return [...CATEGORIAS_BASE, ...new Set(extras)];
  }, [servicios]);
  
  const otrasCategorias = useMemo(
  () => CATEGORIAS_BASE.filter((cat) => cat !== categoriaActiva),
  [categoriaActiva]
);

  const hayFiltrosActivos =
    Boolean(busquedaActiva) ||
    categoriaActiva !== 'Todas' ||
    Boolean(etiquetaActiva) ||
    soloMisPreferencias;

  
  const pasoCarrusel = esMovil
    ? typeof window !== 'undefined'
      ? window.innerWidth - 20
      : 340
    : 340;

  useEffect(() => {
    if (
      pausado ||
      arrastrando ||
      hayFiltrosActivos ||
      serviciosRecomendados.length <= 1
    )
      return;

    const intervalo = setInterval(() => {
      const el = visorCarruselRef.current;
      if (!el) return;
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 0) return;

      const siguiente = el.scrollLeft + pasoCarrusel;
      if (siguiente >= maxScroll - 8) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollTo({ left: siguiente, behavior: 'smooth' });
      }
    }, 3000);

    return () => clearInterval(intervalo);
  }, [pausado, arrastrando, hayFiltrosActivos, serviciosRecomendados.length, pasoCarrusel]);

  const desplazarCarrusel = (direccion) => {
    const el = visorCarruselRef.current;
    if (!el) return;
    el.scrollBy({
      left: direccion * pasoCarrusel,
      behavior: 'smooth',
    });
  };
  
  const iniciarArrastre = (e) => {
    const el = visorCarruselRef.current;
    if (!el) return;
    isDraggingRef.current = true;
    hasDraggedRef.current = false;
    setArrastrando(true);
    startXRef.current = e.pageX - el.offsetLeft;
    scrollLeftStartRef.current = el.scrollLeft;
  };

  const moverArrastre = (e) => {
    if (!isDraggingRef.current || !visorCarruselRef.current) return;
    const x = e.pageX - visorCarruselRef.current.offsetLeft;
    const distancia = x - startXRef.current;
    if (Math.abs(distancia) > 6) {
      hasDraggedRef.current = true;
    }
    e.preventDefault();
    visorCarruselRef.current.scrollLeft =
      scrollLeftStartRef.current - distancia * 1.25;
  };

  const terminarArrastre = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setArrastrando(false);
    setTimeout(() => {
      hasDraggedRef.current = false;
    }, 60);
  };

  const cerrarSesion = () => {
    localStorage.removeItem('usuario');
    setUsuario(null);
    setMenuAbierto(false);
    setModalIA(false);
    setSoloMisPreferencias(false);
  };

  const verDetalle = (e, servicio) => {
    if (hasDraggedRef.current) return;
    if (servicio?.noDisponible) {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      return;
    }
    navigate(`/servicio/${servicio.id}`);
  };

  const enviarFormularioIA = async (e) => {
    e.preventDefault();
    setCargandoIA(true);
    setErrorIA('');
    setItinerarioIA(null);

    const formData = new FormData(e.currentTarget);
    const payload = {
      destino: String(formData.get('destino') || '').trim(),
      dias: Number(formData.get('dias') || 1),
      presupuesto_mxn: Number(formData.get('presupuesto') || 0),
      personas: Number(formData.get('personas') || 1),
      viajan_ninos: formData.get('ninos') === 'on',
      preferencias_texto: interesesUsuario.join(', '),
      servicios_disponibles: servicios.map((s) => ({
        id: s.id,
        nombre: s.titulo,
        descripcion: s.descripcion,
        precio: s.precio,
        lat: s.latitud,
        lon: s.longitud,
        categoria: s.categoria,
      })),
    };

    try {
      const data = await generarItinerarioIA(payload);
      setItinerarioIA(data.itinerario_generado ?? data);
    } catch (err) {
      setErrorIA(err.message || 'No se pudo generar el itinerario con IA.');
    } finally {
      setCargandoIA(false);
    }
  };

  const manejarBusqueda = (e) => {
    e.preventDefault();
    setBusquedaActiva(terminoBusqueda.trim());
  };

  const limpiarTodosLosFiltros = () => {
    setTerminoBusqueda('');
    setBusquedaActiva('');
    setCategoriaActiva('Todas');
    setEtiquetaActiva('');
    setSoloMisPreferencias(false);
    setErrorIA('');
    setItinerarioIA(null);
  };

  const estiloChipCategoria = (activo) => ({
    width: 'auto',
    margin: 0,
    padding: '7px 15px',
    borderRadius: '999px',
    border: activo ? '1.5px solid #1F4E3D' : '1.5px solid #DDD4C4',
    backgroundColor: activo ? '#1F4E3D' : '#FFFFFF',
    color: activo ? '#FAF7F2' : '#1F2A24',
    fontSize: '0.84rem',
    fontWeight: 600,
    lineHeight: 1.2,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    boxShadow: activo
      ? '0 2px 6px rgba(31, 78, 61, 0.2)'
      : '0 1px 2px rgba(0, 0, 0, 0.04)',
    transition: 'all 0.18s ease',
  });

  


  const renderTarjetaServicio = (servicio) => {
  const bloqueado = Boolean(servicio.noDisponible);

  return (
    <div
      key={servicio.id}
      className={`tarjeta-carrusel ${bloqueado ? 'tarjeta-no-disponible' : ''}`}
      aria-disabled={bloqueado}
      onClick={(e) => verDetalle(e, servicio)}
    >
      <div style={{ position: 'relative', width: '100%' }}>
        <img
          src={servicio.imagen}
          alt={servicio.titulo}
          className="imagen-servicio"
          draggable={false}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = IMAGEN_FALLBACK;
          }}
        />

        {bloqueado ? (
          <span
            className={`badge-estado-locatario ${
              servicio.estadoNormalizado === 'En mantenimiento'
                ? 'estado-mantenimiento'
                : 'estado-desactivado'
            }`}
          >
            {servicio.estadoNormalizado}
          </span>
        ) : (
          servicio.esParaTi && (
            <span
              style={{
                position: 'absolute',
                top: '10px',
                left: '10px',
                backgroundColor: 'rgba(31, 78, 61, 0.92)',
                color: '#FAF7F2',
                fontSize: '0.74rem',
                fontWeight: 700,
                padding: '4px 10px',
                borderRadius: '999px',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.18)',
              }}
            >
              ✨ Para ti
            </span>
          )
        )}
      </div>

      <div className="info-servicio">
        <div className="info-header">
          <h3>{servicio.ubicacion}</h3>
          <span>★ {servicio.rating}</span>
        </div>

        <p className="titulo-servicio">{servicio.titulo}</p>

        <p className="descripcion-servicio">{servicio.descripcion}</p>

        <div className="meta-servicio-tarjeta">
          <span className="chip-cupo-tarjeta">
            👥 Máx. {servicio.limiteCarga} pers.
          </span>
          {servicio.etiquetas?.slice(0, 1).map((tag) => (
            <span key={tag} className="chip-tag-tarjeta">
              {tag}
            </span>
          ))}
        </div>

        <p className="precio-servicio">
          <strong>${servicio.precio} MXN</strong> / persona
        </p>
      </div>
    </div>
  );
};
  return (
    <div className="inicio-contenedor">
      <nav className="navbar">
        <div className="seccion-izquierda">
          {usuario ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                position: 'relative',
              }}
            >
              <div className="usuario-sesion-activa">
                <div className="contenedor-dropdown">
                  <button
                    type="button"
                    className="icono-solo"
                    onClick={() => {
                      setMenuAbierto(!menuAbierto);
                    }}
                  >
                    👤
                  </button>

                  {menuAbierto && (
                    <div className="menu-desplegable">
                      <Link
                        to={usuario.rol === 'Locatario' ? '/locatario' : '/turista'}
                        className="item-dropdown"
                        onClick={() => setMenuAbierto(false)}
                      >
                        Mi Panel
                      </Link>
                      <Link
                        to="/favoritos"
                        className="item-dropdown"
                        onClick={() => setMenuAbierto(false)}
                      >
                        ❤️ Favoritos
                      </Link>
                      <Link
                        to="/mis-reservas"
                        className="item-dropdown"
                        onClick={() => setMenuAbierto(false)}
                      >
                        📅 Reservas
                      </Link>
                      <Link
                        to="/mis-mensajes"
                        className="item-dropdown"
                        onClick={() => setMenuAbierto(false)}
                      >
                        💬 Mensajes
                      </Link>
                      <button
                        type="button"
                        onClick={cerrarSesion}
                        className="item-dropdown btn-salir"
                      >
                        Salir
                      </button>
                    </div>
                  )}
                </div>

                <span className="nombre-usuario-suelto">
                  {usuario.nombre.split(' ')[0]}
                </span>
              </div>
            </div>
          ) : (
            <Link to="/login" className="btn-panel">
              Iniciar sesión
            </Link>
          )}
        </div>

        <div className="seccion-centro">
          <form className="buscador" onSubmit={manejarBusqueda}>
            <span className="icono-lupa-input" aria-hidden="true">
              🔍
            </span>
            <input
              type="text"
              placeholder="Buscar experiencias, talleres o destinos"
              value={terminoBusqueda}
              onChange={(e) => {
                const valor = e.target.value;
                setTerminoBusqueda(valor);
                if (valor.trim() === '') {
                  setBusquedaActiva('');
                }
              }}
            />
            {terminoBusqueda && (
              <button
                type="button"
                className="btn-limpiar-busqueda"
                onClick={() => {
                  setTerminoBusqueda('');
                  setBusquedaActiva('');
                }}
                title="Limpiar búsqueda"
              >
                ✕
              </button>
            )}
            <button type="submit" className="btn-buscar" aria-label="Buscar">
              Buscar
            </button>
          </form>

          {usuario && (
            <button
              type="button"
              className="btn-ia"
              onClick={() => setModalIA(true)}
            >
              ✨ Planificador IA
            </button>
          )}
        </div>

        <div className="seccion-derecha logo">
          <Link
            to="/"
            className="btn-pagina-principal"
            title="Ir a la portada principal"
          >
            🏛️ Página Principal
          </Link>

          <Link
            to="/inicio"
            className="logo-link-inicio"
            onClick={() => {
              limpiarTodosLosFiltros();
              setMenuAbierto(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <span className="logo-icono">🌿</span>
            <span>Komuni</span>
          </Link>
        </div>
      </nav>

      <main className="main-content">
        <div className="encabezado-seccion encabezado-con-controles">
          <div>
            <span className="etiqueta-komuni">
              {interesesUsuario.length > 0
                ? 'Recomendado según tus preferencias'
                : 'Comunidades anfitrionas'}
            </span>
            <h1>Descubre experiencias auténticas</h1>
          </div>

          {!hayFiltrosActivos && (
            <div className="controles-carrusel" aria-label="Controles del carrusel">
              <button
                type="button"
                className="btn-flecha-carrusel"
                onClick={() => desplazarCarrusel(-1)}
                title="Deslizar a la izquierda"
              >
                ‹
              </button>
              <button
                type="button"
                className="btn-flecha-carrusel"
                onClick={() => desplazarCarrusel(1)}
                title="Deslizar a la derecha"
              >
                ›
              </button>
            </div>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            marginBottom: '20px',
            paddingBottom: '14px',
            borderBottom: '1px solid #EAE2D3',
          }}
        >
          <div className="barra-filtros-inicio">
  {/* Vista clásica en laptop / escritorio */}
  <div className="filtro-cats-desktop">
    {categoriasDisponibles.map((cat) => (
      <button
        key={cat}
        type="button"
        style={estiloChipCategoria(categoriaActiva === cat)}
        onClick={() => setCategoriaActiva(cat)}
      >
        {cat}
      </button>
    ))}
  </div>

  {/* Vista acordeón animada en celular */}
  <div className="filtro-cats-movil">
    <div className="categorias-acordeon-wrap">
      <button
        type="button"
        className={`chip-cat-principal ${categoriasAbiertas ? 'abierto' : ''}`}
        onClick={() => setCategoriasAbiertas((prev) => !prev)}
        aria-expanded={categoriasAbiertas}
      >
        <span>{categoriaActiva}</span>
        <span className="chip-cat-flecha" aria-hidden="true">
          ▾
        </span>
      </button>

      <div
        className={`categorias-desplegable ${
          categoriasAbiertas ? 'abierto' : ''
        }`}
      >
        {otrasCategorias.map((cat) => (
          <button
            key={cat}
            type="button"
            className="chip-cat-opcion"
            tabIndex={categoriasAbiertas ? 0 : -1}
            onClick={() => {
              setCategoriaActiva(cat);
              setCategoriasAbiertas(false);
            }}
          >
            {cat}
          </button>
        ))}
      </div>
    </div>
  </div>

  {/* Un solo botón Mis Preferencias para ambas vistas */}
  {interesesUsuario.length > 0 && (
    <button
      type="button"
      className="btn-mis-preferencias-unificado"
      onClick={() => setSoloMisPreferencias((prev) => !prev)}
      style={{
        width: 'auto',
        margin: 0,
        padding: '7px 15px',
        borderRadius: '999px',
        border: '1.5px solid #C86D3B',
        backgroundColor: soloMisPreferencias ? '#C86D3B' : '#FFF8F3',
        color: soloMisPreferencias ? '#FFFFFF' : '#C86D3B',
        fontSize: '0.84rem',
        fontWeight: 600,
        lineHeight: 1.2,
        cursor: 'pointer',
        whiteSpace: 'nowrap',
      }}
    >
      ✨ Mis Preferencias
    </button>
  )}
</div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              flexWrap: 'wrap',
            }}
          >
            <select
              value={etiquetaActiva}
              onChange={(e) => setEtiquetaActiva(e.target.value)}
              aria-label="Filtrar por actividad"
              style={{
                width: 'auto',
                margin: 0,
                padding: '7px 34px 7px 14px',
                borderRadius: '999px',
                border: etiquetaActiva
                  ? '1.5px solid #1F4E3D'
                  : '1.5px solid #DDD4C4',
                backgroundColor: etiquetaActiva ? '#E8F2EE' : '#FFFFFF',
                color: '#1F2A24',
                fontSize: '0.84rem',
                fontWeight: 600,
                lineHeight: 1.2,
                cursor: 'pointer',
                outline: 'none',
                appearance: 'none',
                WebkitAppearance: 'none',
                backgroundImage: CHEVRON_SELECT_SVG,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 12px center',
                boxShadow: '0 1px 2px rgba(0, 0, 0, 0.04)',
              }}
            >
              <option value="">🏷️ Todas las actividades</option>
              {ETIQUETAS_FILTRO.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>

            {hayFiltrosActivos && (
              <button
                type="button"
                onClick={limpiarTodosLosFiltros}
                style={{
                  width: 'auto',
                  margin: 0,
                  padding: '7px 13px',
                  borderRadius: '999px',
                  border: '1px solid #D5CCC0',
                  backgroundColor: '#F2ECE1',
                  color: '#1F4E3D',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                ✕ Limpiar ({serviciosFiltrados.length})
              </button>
            )}
          </div>
        </div>

        {hayFiltrosActivos ? (
          <section className="seccion-filtrada-grid">
            {serviciosFiltrados.length === 0 ? (
              <p className="sin-resultados">
                No se encontraron experiencias con los filtros seleccionados. Prueba
                limpiando los filtros.
              </p>
            ) : (
              <div className="grid-resultados">
                {serviciosFiltrados.map(renderTarjetaServicio)}
              </div>
            )}
          </section>
        ) : (
          <div
            ref={visorCarruselRef}
            className={`visor-carrusel ${arrastrando ? 'arrastrando' : ''}`}
            onMouseEnter={() => setPausado(true)}
            onMouseLeave={() => {
              setPausado(false);
              terminarArrastre();
            }}
            onMouseDown={iniciarArrastre}
            onMouseMove={moverArrastre}
            onMouseUp={terminarArrastre}
          >
            <div className="track-carrusel">
              {serviciosRecomendados.map(renderTarjetaServicio)}
            </div>
          </div>
        )}

        <MapaServiciosMexico
          servicios={hayFiltrosActivos ? serviciosFiltrados : serviciosRecomendados}
          filtrado={hayFiltrosActivos}
          onVerServicio={(id) => navigate(`/servicio/${id}`)}
          imagenFallback={IMAGEN_FALLBACK}
        />
      </main>

     {usuario && modalIA && (
        <div className="modal-overlay">
          <div className="modal-ia">
            <button
              type="button"
              className="btn-cerrar-modal"
              onClick={() => {
                setModalIA(false);
                setErrorIA('');
                setItinerarioIA(null);
              }}
            >
              ✖
            </button>
            <h2>Planificador Inteligente</h2>
            <p>Cuéntanos tu plan y la IA creará tu itinerario ideal.</p>

            <form className="formulario-ia" onSubmit={enviarFormularioIA}>
              <div className="campo-form">
                <label>¿En qué estado o región estarás?</label>
                <input
                  type="text"
                  name="destino"
                  placeholder="Ej. Oaxaca, Chiapas..."
                  required
                />
              </div>

              <div className="fila-form">
                <div className="campo-form">
                  <label>Duración (Días)</label>
                  <input
                    type="number"
                    name="dias"
                    min="1"
                    placeholder="Ej. 3"
                    required
                  />
                </div>
                <div className="campo-form">
                  <label>Presupuesto Máximo (MXN)</label>
                  <input
                    type="number"
                    name="presupuesto"
                    step="100"
                    placeholder="Ej. 4000"
                    required
                  />
                </div>
              </div>

              <div className="fila-form">
                <div className="campo-form">
                  <label>Número de personas</label>
                  <input
                    type="number"
                    name="personas"
                    min="1"
                    placeholder="Ej. 2"
                    required
                  />
                </div>
                <div className="campo-form checkbox-form">
                  <label>¿Viajan niños?</label>
                  <input type="checkbox" name="ninos" />
                </div>
              </div>

              <button
                type="submit"
                className="btn-generar-ia"
                disabled={cargandoIA}
              >
                {cargandoIA ? 'Generando...' : 'Generar itinerario'}
              </button>
            </form>

            {cargandoIA && (
              <p style={{ marginTop: '14px' }}>
                Generando itinerario optimizado con IA...
              </p>
            )}

            {errorIA && (
              <p style={{ marginTop: '14px', color: '#c0392b', fontWeight: 600 }}>
                {errorIA}
              </p>
            )}

            {itinerarioIA && (
              <div
                style={{
                  marginTop: '16px',
                  padding: '12px',
                  borderRadius: '8px',
                  backgroundColor: '#f5f2eb',
                  maxHeight: '260px',
                  overflowY: 'auto',
                }}
              >
                {typeof itinerarioIA === 'string' ? (
                  <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{itinerarioIA}</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', textAlign: 'left' }}>
                    <h3 style={{ margin: 0, color: '#1F4E3D' }}>
                      {itinerarioIA.titulo || 'Itinerario Sugerido'}
                    </h3>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: '#3b4a43' }}>
                      <strong>Destino:</strong> {itinerarioIA.destino} ·{' '}
                      <strong>Duración:</strong> {itinerarioIA.duracion_dias} día(s) ·{' '}
                      <strong>Presupuesto estimado:</strong> $
                      {Number(itinerarioIA.presupuesto_estimado || 0).toLocaleString('es-MX')} MXN
                    </p>
                    {Array.isArray(itinerarioIA.dias) &&
                      itinerarioIA.dias.map((d) => (
                        <div
                          key={d.dia}
                          style={{
                            background: '#ffffff',
                            border: '1px solid #d8e5de',
                            borderRadius: '10px',
                            padding: '10px 12px',
                          }}
                        >
                          <strong style={{ color: '#043f35', display: 'block', marginBottom: '6px' }}>
                            Día {d.dia}
                          </strong>
                          {(d.actividades || []).map((act, idx) => (
                            <div key={idx} style={{ marginBottom: '6px', fontSize: '0.88rem' }}>
                              <strong>{act.nombre}</strong> — $
                              {Number(act.costo_estimado || 0).toLocaleString('es-MX')} MXN
                              <p style={{ margin: '2px 0 0', color: '#4f635b' }}>{act.descripcion}</p>
                            </div>
                          ))}
                        </div>
                      ))}
                    {Array.isArray(itinerarioIA.observaciones) &&
                      itinerarioIA.observaciones.length > 0 && (
                        <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.85rem', color: '#3b4a43' }}>
                          {itinerarioIA.observaciones.map((obs, idx) => (
                            <li key={idx}>{obs}</li>
                          ))}
                        </ul>
                      )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Inicio;
