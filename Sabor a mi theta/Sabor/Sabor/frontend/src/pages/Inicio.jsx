import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/Inicio.css'; // Ajusta la ruta a tu archivo CSS si está en otra carpeta

const Inicio = () => {
  const navigate = useNavigate();
  const [indiceActual, setIndiceActual] = useState(0);
  const [pausado, setPausado] = useState(false);
  const [usuario, setUsuario] = useState(null);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [modalIA, setModalIA] = useState(false);

  // Datos simulados (Mock Data) para el carrusel
  const serviciosDefault = [
    { id: 1, titulo: 'Cabaña Ecoturística en el Bosque', ubicacion: 'Mazamitla, Jalisco', precio: 1200, imagen: 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=500&q=80', rating: 4.8 },
    { id: 2, titulo: 'Taller de Alfarería Tradicional', ubicacion: 'Tzintzuntzan, Michoacán', precio: 400, imagen: 'https://images.unsplash.com/photo-1610719875537-c812163b0b75?w=500&q=80', rating: 4.9 },
    { id: 3, titulo: 'Recorrido en Kayak por Manglares', ubicacion: 'Celestún, Yucatán', precio: 850, imagen: 'https://images.unsplash.com/photo-1455729571761-46ce36e67dbd?w=500&q=80', rating: 4.7 },
    { id: 4, titulo: 'Hospedaje Sustentable Comunitario', ubicacion: 'Sierra Gorda, Querétaro', precio: 950, imagen: 'https://images.unsplash.com/photo-1449844908441-8829872d2607?w=500&q=80', rating: 5.0 },
    { id: 5, titulo: 'Ruta del Café y Cascadas', ubicacion: 'Cuetzalan, Puebla', precio: 650, imagen: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=500&q=80', rating: 4.9 },
  ];

  // Efecto para animar el carrusel cada 3 segundos
  useEffect(() => {
    if (!pausado) {
      const intervalo = setInterval(() => {
        setIndiceActual((prev) => 
          prev === serviciosDefault.length - 3 ? 0 : prev + 1
        );
      }, 3000);
      return () => clearInterval(intervalo);
    }
  }, [pausado, serviciosDefault.length]);

  // Leer sesión guardada en localStorage
  useEffect(() => {
  const sesionGuardada = localStorage.getItem('usuario');
    if (sesionGuardada) {
      try {
        const datosUsuario = JSON.parse(sesionGuardada);
        if (datosUsuario && datosUsuario.nombre) {
          setUsuario(datosUsuario);
        }
      } catch (e) {
        console.error("Error leyendo sesión:", e);
      }
    }
  }, []);

  const cerrarSesion = () => {
    localStorage.removeItem('usuario');
    localStorage.removeItem('token');
    setUsuario(null);
    setMenuAbierto(false);
  };

  // Redirección hacia el componente DetalleServicio de tu compañero
  const verDetalle = (id) => {
    navigate(`/servicio/${id}`);
  };

  const enviarFormularioIA = (e) => {
    e.preventDefault();
    alert("¡Frontend listo! Los datos del planificador se enviarán al backend de FastAPI/Gemini.");
    setModalIA(false);
  };

  return (
    <div className="inicio-contenedor">
      {/* Barra de Navegación Principal */}
      <nav className="navbar">
        
        {/* LADO IZQUIERDO: Perfil de usuario / Menú o Iniciar Sesión */}
        <div className="seccion-izquierda">
          {usuario ? (
            <div className="usuario-sesion-activa">
              
              {/* Botón ícono que abre el menú desplegable */}
              <div className="contenedor-dropdown">
                <button className="icono-solo" onClick={() => setMenuAbierto(!menuAbierto)}>
                  👤
                </button>
                
                {menuAbierto && (
                  <div className="menu-desplegable">
                    {usuario.rol === 'Locatario' ? (
                      // El panel del locatario se abre en una pestaña nueva
                      <a
                        href="/locatario"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="item-dropdown"
                        onClick={() => setMenuAbierto(false)}
                      >
                        Mi Panel
                      </a>
                    ) : (
                      <Link to="/turista" className="item-dropdown">
                        Mi Panel
                      </Link>
                    )}
                    <button onClick={cerrarSesion} className="item-dropdown btn-salir">
                      Salir
                    </button>
                  </div>
                )}
              </div>

              {/* Nombre de usuario suelto al lado del ícono */}
              <span className="nombre-usuario-suelto">{usuario.nombre.split(' ')[0]}</span>
              
            </div>
          ) : (
            <Link to="/login" className="btn-panel">Iniciar sesión</Link>
          )}
        </div>

        {/* CENTRO: Buscador + Botón Planificador IA */}
        <div className="seccion-centro">
          <div className="buscador">
            <input type="text" placeholder="¿A dónde quieres ir?" />
            <button className="btn-buscar">🔍</button>
          </div>
          <button className="btn-ia" onClick={() => setModalIA(true)}>
            ✨ Planificador IA
          </button>
        </div>
        
        {/* LADO DERECHO: Logo del proyecto */}
        <div className="seccion-derecha logo">
          <h2>🌿 Turismo Sustentable</h2>
        </div>

      </nav>

      {/* Contenido Principal con Carrusel */}
      <main className="main-content">
        <h1>Descubre experiencias auténticas</h1>
        
        <div 
          className="visor-carrusel" 
          onMouseEnter={() => setPausado(true)} 
          onMouseLeave={() => setPausado(false)}
        >
          <div 
            className="track-carrusel" 
            style={{ transform: `translateX(-${indiceActual * 340}px)` }}
          >
            {serviciosDefault.map((servicio) => (
              <div 
                key={servicio.id} 
                className="tarjeta-carrusel" 
                onClick={() => verDetalle(servicio.id)}
              >
                <img src={servicio.imagen} alt={servicio.titulo} className="imagen-servicio" />
                <div className="info-servicio">
                  <div className="info-header">
                    <h3>{servicio.ubicacion}</h3>
                    <span>⭐ {servicio.rating}</span>
                  </div>
                  <p className="titulo-servicio">{servicio.titulo}</p>
                  <p className="precio-servicio"><strong>${servicio.precio} MXN</strong> / noche</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* MODAL PLANIFICADOR IA (Ventana flotante) */}
      {modalIA && (
        <div className="modal-overlay">
          <div className="modal-ia">
            <button className="btn-cerrar-modal" onClick={() => setModalIA(false)}>✖</button>
            <h2>Planificador Inteligente</h2>
            <p>Cuéntanos tu plan y la IA creará tu itinerario ideal.</p>
            
            <form className="formulario-ia" onSubmit={enviarFormularioIA}>
              <div className="campo-form">
                <label>¿En qué estado o región estarás?</label>
                <input type="text" name="destino" placeholder="Ej. Oaxaca, Chiapas..." required />
              </div>
              
              <div className="fila-form">
                <div className="campo-form">
                  <label>Duración (Días)</label>
                  <input type="number" name="dias" min="1" placeholder="Ej. 3" required />
                </div>
                <div className="campo-form">
                  <label>Presupuesto Máximo (MXN)</label>
                  <input type="number" name="presupuesto" step="500" placeholder="Ej. 4000" required />
                </div>
              </div>

              <div className="fila-form">
                <div className="campo-form">
                  <label>Número de personas</label>
                  <input type="number" name="personas" min="1" placeholder="Ej. 2" required />
                </div>
                <div className="campo-form checkbox-form">
                  <label>¿Viajan niños?</label>
                  <input type="checkbox" name="ninos" />
                </div>
              </div>

              <button type="submit" className="btn-generar-ia">Generar Itinerario</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inicio;