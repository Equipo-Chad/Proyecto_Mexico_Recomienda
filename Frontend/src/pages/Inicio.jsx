import React, { useState, useEffect, useMemo, useRef } from 'react';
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
    descripcion: 'Estancia rodeada de pinos con prácticas sustentables, desayuno artesanal y senderismo guiado.',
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
    categoria: 'Artesanía',
    descripcion: 'Moldea y decora piezas de barro guiado por maestros artesanos de la comunidad.',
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
    categoria: 'Aventura',
    descripcion: 'Navegación tranquila entre manglares protegidos y avistamiento de aves costeras.',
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
    categoria: 'Hospedaje',
    descripcion: 'Alojamiento comunitario con energía solar, comida casera de temporada y senderismo.',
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
    categoria: 'Gastronomía',
    descripcion: 'Recorrido por cafetales de sombra, degustación orgánica local y visita a cascadas.',
    precio: 650,
    limiteCarga: 10,
    etiquetas: ['☕ Comida Tradicional'],
    imagen: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=500&q=80',
    rating: '4.9',
  },
];

const parsearEtiquetas = (raw) => {
  if (Array.isArray(raw)) return raw;
  if (!raw) return [];
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return raw.split(',').map((s) => s.trim()).filter(Boolean);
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
    categoria,
    descripcion: descripcionLimpia,
    precio: Number(item.precio ?? 0),
    limiteCarga: item.limite_carga ?? 15,
    etiquetas: parsearEtiquetas(item.etiquetas),
    imagen: imagenValida,
    rating: Number(item.calificacion_promedio ?? item.rating ?? defaultRef?.rating ?? 4.9).toFixed(1),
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

  useEffect(() => {
    let activo = true;

    const cargarServicios = async () => {
      try {
        const res = await fetch('/api/servicios');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const lista = Array.isArray(data) ? data : data.servicios || [];

        if (!activo) return;
        setServicios(lista.length > 0 ? lista.map(normalizarServicioBD) : SERVICIOS_DEFAULT);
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

  const pasoCarrusel = esMovil
    ? (typeof window !== 'undefined' ? window.innerWidth - 20 : 340)
    : 340;

  // Avance automático suave cada 3s cuando el usuario no está interactuando
  useEffect(() => {
    if (pausado || arrastrando || servicios.length <= 1) return;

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
  }, [pausado, arrastrando, servicios.length, pasoCarrusel]);

  const desplazarCarrusel = (direccion) => {
    const el = visorCarruselRef.current;
    if (!el) return;
    el.scrollBy({
      left: direccion * pasoCarrusel,
      behavior: 'smooth',
    });
  };

  // Arrastre horizontal con clic del mouse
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
    visorCarruselRef.current.scrollLeft = scrollLeftStartRef.current - distancia * 1.25;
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
  };

  const verDetalle = (id) => {
    if (hasDraggedRef.current) return;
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
    return servicios.filter(
      (srv) =>
        normalizarTexto(srv.titulo).includes(q) ||
        normalizarTexto(srv.descripcion).includes(q) ||
        normalizarTexto(srv.categoria).includes(q)
    );
  }, [servicios, busquedaActiva]);

  const renderTarjetaServicio = (servicio) => (
    <div
      key={servicio.id}
      className="tarjeta-carrusel"
      onClick={() => verDetalle(servicio.id)}
    >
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
      <div className="info-servicio">
        <div className="info-header">
          <h3>{servicio.ubicacion}</h3>
          <span>★ {servicio.rating}</span>
        </div>

        <p className="titulo-servicio">{servicio.titulo}</p>

        <p className="descripcion-servicio">{servicio.descripcion}</p>

        <div className="meta-servicio-tarjeta">
          <span className="chip-cupo-tarjeta">👥 Máx. {servicio.limiteCarga} pers.</span>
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

  return (
    <div className="inicio-contenedor">
      {/* Barra de Navegación Principal */}
      <nav className="navbar">
        {/* LADO IZQUIERDO */}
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

        {/* CENTRO */}
        <div className="seccion-centro">
          <form className="buscador" onSubmit={manejarBusqueda}>
            <span className="icono-lupa-input" aria-hidden="true">🔍</span>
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

        {/* LADO DERECHO */}
        <div className="seccion-derecha logo">
          <Link to="/" className="btn-pagina-principal" title="Ir a la portada principal">
            🏛️ Página Principal
          </Link>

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

      {/* Resultados de búsqueda */}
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
              No se encontró ningún servicio con ese término en la base de datos.
            </p>
          ) : (
            <div className="grid-resultados">
              {resultadosBusqueda.map(renderTarjetaServicio)}
            </div>
          )}
        </section>
      )}

      {/* Contenido Principal con Carrusel Deslizable */}
      <main className="main-content">
        <div className="encabezado-seccion encabezado-con-controles">
          <div>
            <span className="etiqueta-komuni">Comunidades anfitrionas</span>
            <h1>Descubre experiencias auténticas</h1>
          </div>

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
        </div>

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
            {servicios.map(renderTarjetaServicio)}
          </div>
        </div>
      </main>

      {/* MODAL PLANIFICADOR IA */}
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