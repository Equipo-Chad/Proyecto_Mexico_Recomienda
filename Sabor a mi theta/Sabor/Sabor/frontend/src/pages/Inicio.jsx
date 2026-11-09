import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/Inicio.css';

const Inicio = () => {
  const navigate = useNavigate();
  const [indiceActual, setIndiceActual] = useState(0);
  const [pausado, setPausado] = useState(false);
  const [usuario, setUsuario] = useState(null);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [modalIA, setModalIA] = useState(false);

  useEffect(() => {
    if (!pausado) {
      const intervalo = setInterval(() => {
        setIndiceActual((prev) => 
          prev === serviciosDefault.length - 3 ? 0 : prev + 1
        );
      }, 3000);
      return () => clearInterval(intervalo);
    }
  }, [pausado]);

  useEffect(() => {
    const sesionGuardada = localStorage.getItem('usuario');
    if (sesionGuardada) {
      setUsuario(JSON.parse(sesionGuardada));
    }
  }, []);

  const cerrarSesion = () => {
    localStorage.removeItem('usuario');
    setUsuario(null);
    setMenuAbierto(false);
  };

  // Agregamos locatarioId para identificar con quién se chatea
  const serviciosDefault = [
    { id: 1, titulo: 'Cabaña Ecoturística en el Bosque', ubicacion: 'Mazamitla, Jalisco', locatarioId: 'Don_Juan_Perez', precio: 1200, imagen: 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=500&q=80', rating: 4.8 },
    { id: 2, titulo: 'Taller de Alfarería Tradicional', ubicacion: 'Tzintzuntzan, Michoacán', locatarioId: 'Dona_Maria', precio: 400, imagen: 'https://media.istockphoto.com/id/2210252234/es/foto/dos-sillas-de-playa-vac%C3%ADas-en-un-d%C3%ADa-soleado-de-verano-en-la-playa-de-punta-cana-rep%C3%BAblica.jpg?s=612x612&w=0&k=20&c=iTzLFcH_lmKdMXGfhEMgJfMrfYHMb0vsciFW_TuDYew=', rating: 4.9 },
    { id: 3, titulo: 'Recorrido en Kayak por Manglares', ubicacion: 'Celestún, Yucatán', locatarioId: 'Don_Pedro_Guias', precio: 850, imagen: 'https://media.istockphoto.com/id/1453838542/es/foto/%C3%BAltima-luz-en-el-monte-sneffels.jpg?s=612x612&w=0&k=20&c=UkshSva1eblGAsQP_pduLIt6RtpHgCRHMzsNbLnUSm8=', rating: 4.7 },
    { id: 4, titulo: 'Hospedaje Sustentable Comunitario', ubicacion: 'Sierra Gorda, Querétaro', locatarioId: 'Cooperativa_Sierra', precio: 950, imagen: 'https://images.unsplash.com/photo-1449844908441-8829872d2607?w=500&q=80', rating: 5.0 },
    { id: 5, titulo: 'Ruta del Café y Cascadas', ubicacion: 'Cuetzalan, Puebla', locatarioId: 'Finca_Cuetzalan', precio: 650, imagen: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=500&q=80', rating: 4.9 },
  ];

  const [cargandoIA, setCargandoIA] = useState(false);
  const [errorIA, setErrorIA] = useState('');
  const [itinerario, setItinerario] = useState(null);

  const enviarFormularioIA = async (e) => {
    e.preventDefault();
    setCargandoIA(true);
    setErrorIA('');

    const formulario = new FormData(e.currentTarget);
    const preferencias = {
        destino: formulario.get('destino'),
        dias: Number(formulario.get('dias')),
        presupuesto_mxn: Number(formulario.get('presupuesto')),
        personas: Number(formulario.get('personas')),
        viajan_ninos: formulario.get('ninos') === 'on'
    };

    try {
        const respuesta = await fetch(
            'http://localhost:8080/api/ia/generar-itinerario',
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(preferencias)
            }
        );

        const textoRespuesta = await respuesta.text();

        let resultado;
        try {
            resultado = JSON.parse(textoRespuesta);
        } catch (error) {
            throw new Error("El servidor no devolvió JSON. Revisa la consola (F12).");
        }

        if (!respuesta.ok) {
            throw new Error(resultado.error || 'Error al generar itinerario');
        }

        setItinerario(resultado.itinerario_generado);
        setModalIA(false);

    } catch (error) {
        console.error(error);
        setErrorIA(error.message);
    } finally {
        setCargandoIA(false);
    }
  };

  return (
    <div className="inicio-contenedor">
      <nav className="navbar">
        <div className="seccion-izquierda">
          {usuario ? (
            <div className="usuario-sesion-activa">
              <div className="contenedor-dropdown">
                <button className="icono-solo" onClick={() => setMenuAbierto(!menuAbierto)}>
                  👤
                </button>
                {menuAbierto && (
                  <div className="menu-desplegable">
                    <Link to={usuario.rol === 'Locatario' ? '/locatario' : '/turista'} className="item-dropdown">
                      Mi Panel
                    </Link>
                    <button onClick={cerrarSesion} className="item-dropdown btn-salir">
                      Salir
                    </button>
                  </div>
                )}
              </div>
              <span className="nombre-usuario-suelto">{usuario.nombre.split(' ')[0]}</span>
            </div>
          ) : (
            <Link to="/" className="btn-panel">Iniciar sesión</Link>
          )}
        </div>

        <div className="seccion-centro">
          <div className="buscador">
            <input type="text" placeholder="¿A dónde quieres ir?" />
            <button className="btn-buscar">🔍</button>
          </div>
          <button className="btn-ia" onClick={() => setModalIA(true)}>✨ Planificador IA</button>
        </div>
        
        <div className="seccion-derecha logo">
          <h2>🌿 Mexico recomienda</h2>
        </div>
      </nav>

      <main className="main-content">
        <h1>Descubre experiencias auténticas</h1>
        <div className="visor-carrusel" onMouseEnter={() => setPausado(true)} onMouseLeave={() => setPausado(false)}>
          <div className="track-carrusel" style={{ transform: `translateX(-${indiceActual * 340}px)` }}>
            {serviciosDefault.map((servicio) => (
              <div key={servicio.id} className="tarjeta-carrusel" style={{ cursor: 'default' }}>
                <img src={servicio.imagen} alt={servicio.titulo} className="imagen-servicio" />
                <div className="info-servicio">
                  <div className="info-header">
                    <h3>{servicio.ubicacion}</h3>
                    <span>⭐ {servicio.rating}</span>
                  </div>
                  <p className="titulo-servicio">{servicio.titulo}</p>
                  <p className="precio-servicio"><strong>${servicio.precio} MXN</strong> / noche</p>
                  
                  {/* BOTONES PARA ABRIR EL DETALLE Y EL CHAT ESPECÍFICO */}
                  <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                    <button 
                      onClick={() => navigate(`/servicio/${servicio.id}`)}
                      style={{ flex: 1, padding: '7px 5px', backgroundColor: '#16a085', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}
                    >
                      Ver Detalle
                    </button>
                    <button 
                      onClick={() => navigate(`/chat/${servicio.locatarioId}`)}
                      style={{ flex: 1, padding: '7px 5px', backgroundColor: '#2980b9', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}
                    >
                      💬 Chat
                    </button>
                  </div>

                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* --- MODAL PLANIFICADOR IA --- */}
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

              {errorIA && (
                <p className="error-ia">{errorIA}</p>
              )}

              <button
                type="submit"
                className="btn-generar-ia"
                disabled={cargandoIA}
              >
                {cargandoIA ? 'Generando itinerario...' : 'Generar Itinerario'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inicio;