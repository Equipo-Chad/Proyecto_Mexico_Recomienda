import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/Inicio.css';

const IMAGEN_FALLBACK =
  'https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=500&q=80';

const SERVICIOS_DEFAULT = [
  {
    id: 1,
    titulo: 'Cabaña Ecoturística en el Bosque',
    ubicacion: 'Mazamitla, Jalisco',
    categoria: 'Ecoturismo',
    descripcion: 'Estancia rodeada de pinos con prácticas sustentables y atención local.',
    precio: 1200,
    imagen: 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=500&q=80',
    rating: 4.8,
  },
  {
    id: 2,
    titulo: 'Taller de Alfarería Tradicional',
    ubicacion: 'Tzintzuntzan, Michoacán',
    categoria: 'Artesanía',
    descripcion: 'Moldea y decora piezas de barro guiado por artesanos de la comunidad.',
    precio: 400,
    imagen: 'https://images.unsplash.com/photo-1610719875537-c812163b0b75?w=500&q=80',
    rating: 4.9,
  },
  {
    id: 3,
    titulo: 'Recorrido en Kayak por Manglares',
    ubicacion: 'Celestún, Yucatán',
    categoria: 'Aventura',
    descripcion: 'Navegación tranquila entre manglares y observación de aves costeras.',
    precio: 850,
    imagen: 'https://images.unsplash.com/photo-1455729571761-46ce36e67dbd?w=500&q=80',
    rating: 4.7,
  },
  {
    id: 4,
    titulo: 'Hospedaje Sustentable Comunitario',
    ubicacion: 'Sierra Gorda, Querétaro',
    categoria: 'Hospedaje',
    descripcion: 'Alojamiento comunitario con comida casera de temporada y senderismo.',
    precio: 950,
    imagen: 'https://images.unsplash.com/photo-1449844908441-8829872d2607?w=500&q=80',
    rating: 5.0,
  },
  {
    id: 5,
    titulo: 'Ruta del Café y Cascadas',
    ubicacion: 'Cuetzalan, Puebla',
    categoria: 'Gastronomía',
    descripcion: 'Recorrido por cafetales de sombra, degustación local y pozas naturales.',
    precio: 650,
    imagen: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=500&q=80',
    rating: 4.9,
  },
];

const normalizarServicioBD = (item, index) => {
  const defaultRef = SERVICIOS_DEFAULT[index % SERVICIOS_DEFAULT.length];
  const imagenValida =
    item.imagen && String(item.imagen).trim() !== ''
      ? item.imagen
      : defaultRef?.imagen || IMAGEN_FALLBACK;

  return {
    id: item.id_servicio ?? item.id ?? `bd-${index}`,
    titulo: item.nombre || item.titulo || 'Experiencia comunitaria',
    ubicacion: item.ubicacion || item.categoria || 'Comunidad local',
    categoria: item.categoria || 'Experiencia',
    descripcion: item.descripcion || 'Servicio registrado en Mexico Recomienda.',
    precio: Number(item.precio ?? 0),
    limiteCarga: item.limite_carga ?? null,
    imagen: imagenValida,
    rating: Number(item.calificacion_promedio ?? item.rating ?? defaultRef?.rating ?? 4.9).toFixed(1),
  };
};

const Inicio = () => {
  const navigate = useNavigate();
  const [servicios, setServicios] = useState(SERVICIOS_DEFAULT);
  const [indiceActual, setIndiceActual] = useState(0);
  const [pausado, setPausado] = useState(false);
  const [usuario, setUsuario] = useState(null);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [modalIA, setModalIA] = useState(false);
  const [terminoBusqueda, setTerminoBusqueda] = useState('');
  const [busquedaActiva, setBusquedaActiva] = useState('');
  const [esMovil, setEsMovil] = useState(
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );

  useEffect(() => {
    const alRedimensionar = () => setEsMovil(window.innerWidth <= 768);
    window.addEventListener('resize', alRedimensionar);
    return () => window.removeEventListener('resize', alRedimensionar);
  }, []);

  // Leer sesión guardada en localStorage (acepta cuentas reales aunque se llamen "turista")
  useEffect(() => {
    const sesionGuardada = localStorage.getItem('usuario');
    if (sesionGuardada) {
      try {
        const parsed = JSON.parse(sesionGuardada);
        const datosUsuario = parsed?.usuario || parsed;
        const esCuentaReal =
          datosUsuario &&
          datosUsuario.nombre &&
          Boolean(
            datosUsuario.id_usuario ||
            datosUsuario.id ||
            datosUsuario.correo ||
            datosUsuario.email
          );

        if (esCuentaReal) {
          setUsuario(datosUsuario);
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

  // Cargar servicios reales desde la BD
  useEffect(() => {
    let activo = true;

    const cargarServicios = async () => {
      try {
        const res = await fetch('/api/servicios');
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = await res.json();
        const lista = Array.isArray(data) ? data : data.servicios || [];

        if (!activo) return;

        if (lista.length > 0) {
          setServicios(lista.map(normalizarServicioBD));
          setIndiceActual(0);
        } else {
          setServicios(SERVICIOS_DEFAULT);
          setIndiceActual(0);
        }
      } catch (err) {
        console.warn('No se pudieron cargar servicios de la BD, usando default:', err);
        if (activo) {
          setServicios(SERVICIOS_DEFAULT);
          setIndiceActual(0);
        }
      }
    };

    cargarServicios();
    return () => {
      activo = false;
    };
  }, []);

  const maxIndice = useMemo(() => {
    const tarjetasVisibles = esMovil ? 1 : 3;
    return Math.max(0, servicios.length - tarjetasVisibles);
  }, [servicios.length, esMovil]);

  const pasoCarrusel = esMovil
    ? (typeof window !== 'undefined' ? window.innerWidth - 6 : 340)
    : 340;

  useEffect(() => {
    if (!pausado && maxIndice > 0) {
      const intervalo = setInterval(() => {
        setIndiceActual((prev) => (prev >= maxIndice ? 0 : prev + 1));
      }, 3000);
      return () => clearInterval(intervalo);
    }
  }, [pausado, maxIndice]);

  const cerrarSesion = () => {
    localStorage.removeItem('usuario');
    setUsuario(null);
    setMenuAbierto(false);
    setModalIA(false);
  };

  const verDetalle = (id) => {
    navigate(`/servicio/${id}`);
  };

  const enviarFormularioIA = (e) => {
    e.preventDefault();
    alert('¡Frontend listo! Los datos del planificador se enviarán al backend de FastAPI/Gemini.');
    setModalIA(false);
  };

  const normalizarTexto = (texto = '') =>
    String(texto)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();

  const manejarBusqueda = (e) => {
    e.preventDefault();
    setBusquedaActiva(terminoBusqueda.trim());
  };

  const limpiarBusqueda = () => {
    setTerminoBusqueda('');
    setBusquedaActiva('');
  };

  const resultadosBusqueda = useMemo(() => {
    if (!busquedaActiva) return [];
    const q = normalizarTexto(busquedaActiva);
    return servicios.filter((srv) =>
      normalizarTexto(srv.titulo).includes(q)
    );
  }, [servicios, busquedaActiva]);

  return (
    <div className="inicio-contenedor">
      {/* Barra de Navegación Principal */}
      <nav className="navbar">
        {/* LADO IZQUIERDO: Perfil de usuario / Menú o Iniciar Sesión */}
        <div className="seccion-izquierda">
          {usuario ? (
            <div className="usuario-sesion-activa">
              <div className="contenedor-dropdown">
                <button
                  type="button"
                  className="icono-solo"
                  onClick={() => setMenuAbierto(!menuAbierto)}
                >
                  👤
                </button>

                {menuAbierto && (
                  <div className="menu-desplegable">
                    <Link
                      to={usuario.rol === 'Locatario' ? '/locatario' : '/turista'}
                      className="item-dropdown"
                    >
                      Mi Panel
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

              <span className="nombre-usuario-suelto">{usuario.nombre.split(' ')[0]}</span>
            </div>
          ) : (
            <Link to="/login" className="btn-panel">
              Iniciar sesión
            </Link>
          )}
        </div>

        {/* CENTRO: Buscador moderno + Planificador IA */}
        <div className="seccion-centro">
          <form className="buscador" onSubmit={manejarBusqueda}>
            <span className="icono-lupa-input" aria-hidden="true">🔍</span>
            <input
              type="text"
              placeholder="Buscar experiencias, talleres o destinos..."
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
                onClick={limpiarBusqueda}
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

        {/* LADO DERECHO: Logo e ícono clicables hacia /inicio */}
        <div className="seccion-derecha logo">
          <Link
            to="/inicio"
            className="logo-link-inicio"
            onClick={() => {
              limpiarBusqueda();
              setMenuAbierto(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <span className="logo-icono">🌿</span>
            <span>Mexico Recomienda</span>
          </Link>
        </div>
      </nav>

      {/* Resultados de búsqueda por nombre */}
      {busquedaActiva && (
        <section className="resultados-busqueda">
          <div className="resultados-header">
            <h2>
              Resultados para “{busquedaActiva}” ({resultadosBusqueda.length})
            </h2>
            <button
              type="button"
              className="btn-limpiar-resultados"
              onClick={limpiarBusqueda}
            >
              Limpiar búsqueda
            </button>
          </div>

          {resultadosBusqueda.length === 0 ? (
            <p className="sin-resultados">
              No se encontró ningún servicio con ese nombre en la base de datos.
            </p>
          ) : (
            <div className="grid-resultados">
              {resultadosBusqueda.map((servicio) => (
                <div
                  key={servicio.id}
                  className="tarjeta-carrusel"
                  onClick={() => verDetalle(servicio.id)}
                >
                  <img
                    src={servicio.imagen}
                    alt={servicio.titulo}
                    className="imagen-servicio"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = IMAGEN_FALLBACK;
                    }}
                  />
                  <div className="info-servicio">
                    <div className="info-header">
                      <h3>{servicio.ubicacion}</h3>
                      <span>★ {servicio.rating}</span>
                    </div>
                    <p className="titulo-servicio">{servicio.titulo}</p>
                    <p className="descripcion-servicio">{servicio.descripcion}</p>
                    <p className="precio-servicio">
                      <strong>${servicio.precio} MXN</strong> / persona
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Contenido Principal con Carrusel */}
      <main className="main-content">
        <div className="encabezado-seccion">
          <span className="etiqueta-komuni">Comunidades anfitrionas</span>
          <h1>Descubre experiencias auténticas</h1>
        </div>

        <div
          className="visor-carrusel"
          onMouseEnter={() => setPausado(true)}
          onMouseLeave={() => setPausado(false)}
        >
          <div
            className="track-carrusel"
            style={{ transform: `translateX(-${indiceActual * pasoCarrusel}px)` }}
          >
            {servicios.map((servicio) => (
              <div
                key={servicio.id}
                className="tarjeta-carrusel"
                onClick={() => verDetalle(servicio.id)}
              >
                <img
                  src={servicio.imagen}
                  alt={servicio.titulo}
                  className="imagen-servicio"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = IMAGEN_FALLBACK;
                  }}
                />
                <div className="info-servicio">
                  <div className="info-header">
                    <h3>{servicio.ubicacion}</h3>
                    <span>★ {servicio.rating}</span>
                  </div>
                  <p className="titulo-servicio">{servicio.titulo}</p>
                  <p className="descripcion-servicio">{servicio.descripcion}</p>
                  <p className="precio-servicio">
                    <strong>${servicio.precio} MXN</strong> / persona
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* MODAL PLANIFICADOR IA (Solo accesible con sesión iniciada) */}
      {usuario && modalIA && (
        <div className="modal-overlay">
          <div className="modal-ia">
            <button
              type="button"
              className="btn-cerrar-modal"
              onClick={() => setModalIA(false)}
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
                    step="500"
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

              <button type="submit" className="btn-generar-ia">
                Generar Itinerario
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inicio;