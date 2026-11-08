import React, { useState, useEffect } from 'react';
import { MapPin, Calendar, DollarSign, Search, Heart, Compass, CheckCircle } from 'lucide-react';

export default function DashboardTurista() {
  const [presupuesto, setPresupuesto] = useState(4500);
  const [ubicacion, setUbicacion] = useState("Ciudad de México y alrededores");
  const [fechaInicio, setFechaInicio] = useState("2026-11-10");
  const [fechaFin, setFechaFin] = useState("2026-11-12");
  const [itinerarios, setItinerarios] = useState([]);
  const [cargando, setCargando] = useState(false);

  // Obtener datos del usuario guardado en sesión
  const usuario = JSON.parse(localStorage.getItem("usuario")) || { id_usuario: 1, nombre: "Turista Demo" };

  // =========================================================================
  // 📌 INSTRUCCIONES PARA EL BACKEND (Express / Sequelize / Microservicio IA):
  // 
  // 1. OBTENER PREFERENCIAS DEL TURISTA: GET /api/turista/preferencias/:id_usuario
  //
  // 2. GENERAR ITINERARIOS INTELIGENTES (IA / Algoritmo de Optimización Presupuestal):
  //    ENDPOINT: POST /api/itinerarios/generar
  //    BODY ENVIADO (req.body):
  //    {
  //       "usuario_id": 1,
  //       "preferencias": {
  //          "intereses": ["gastronomia_tradicional", "senderismo", "artesanias"],
  //          "presupuesto_max_mxn": 4500.00,
  //          "ubicacion": "Ciudad de México y alrededores",
  //          "fechas": { "inicio": "2026-11-10", "fin": "2026-11-12" }
  //       }
  //    }
  //
  //    RESPUESTA ESPERADA DEL BACKEND (res.status(200).json):
  //    {
  //       "estatus": "exitoso",
  //       "itinerarios": [
  //          {
  //             "id_itinerario": "itin_101",
  //             "titulo": "Exploración Cultural y Gastronómica: CDMX - Puebla",
  //             "duracion": "3 Días",
  //             "costo_total": 3800.00,
  //             "puntaje_sustentabilidad": 92.5,
  //             "descripcion": "Exploración cultural y comida tradicional sin saturar zonas protegidas."
  //          }
  //       ]
  //    }
  //
  // 3. GENERAR RESERVACIÓN: POST /api/reservas
  //    BODY ENVIADO (req.body):
  //    {
  //       "id_usuario": 1,
  //       "id_itinerario": "itin_101",
  //       "monto_total": 3800.00
  //    }
  // =========================================================================

  // Función para solicitar itinerarios recomendados al backend
  const handleGenerarItinerarios = async (e) => {
    e.preventDefault();
    setCargando(true);

    const datosSolicitud = {
      usuario_id: usuario.id_usuario,
      preferencias: {
        intereses: ["gastronomia_tradicional", "senderismo", "artesanias"],
        presupuesto_max_mxn: parseFloat(presupuesto),
        ubicacion,
        fechas: { inicio: fechaInicio, fin: fechaFin }
      }
    };

    try {
      const response = await fetch("/api/itinerarios/generar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datosSolicitud)
      });

      if (response.ok) {
        const data = await response.json();
        setItinerarios(data.itinerarios || []);
      } else {
        console.warn("Backend no disponible. Cargando simulación de IA.");
        cargarSimulacion();
      }
    } catch (error) {
      console.error("Error al conectar con el servidor de recomendaciones:", error);
      cargarSimulacion();
    } finally {
      setCargando(false);
    }
  };

  // Datos simulados para la presentación
  const cargarSimulacion = () => {
    setItinerarios([
      {
        id_itinerario: "itin_7788",
        titulo: "EXPLORACIÓN CULTURAL Y GASTRONÓMICA: CDMX - PUEBLA",
        duracion: "3 Días",
        costo_total: 3800.00,
        puntaje_sustentabilidad: 92.5,
        descripcion: "Tours gastronómicos directos con cocineras tradicionales y senderismo regulado."
      },
      {
        id_itinerario: "itin_9912",
        titulo: "AVENTURA NATURAL Y ARTESANAL: VALLE DE BRAVO",
        duracion: "2 Días",
        costo_total: 2900.00,
        puntaje_sustentabilidad: 95.0,
        descripcion: "Hospedaje ecológico en cooperativa local y talleres de alfarería."
      }
    ]);
  };

  useEffect(() => {
    cargarSimulacion(); // Cargar tarjetas por defecto al inicio
  }, []);

  const handleReservar = async (itinerario) => {
    try {
      const response = await fetch("/api/reservas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_usuario: usuario.id_usuario,
          id_itinerario: itinerario.id_itinerario,
          monto_total: itinerario.costo_total
        })
      });

      if (response.ok) {
        alert(`¡Reserva solicitada con éxito para ${itinerario.titulo}!`);
      } else {
        alert(`Simulación: Reserva registrada para ${itinerario.titulo}`);
      }
    } catch (err) {
      alert(`Simulación: Reserva registrada para ${itinerario.titulo}`);
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Segoe UI, sans-serif', backgroundColor: '#f4f6f7', minHeight: '100vh', color: '#2c3e50' }}>
      
      {/* HEADER PRINCIPAL */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', backgroundColor: '#fff', padding: '15px 25px', borderRadius: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
        <div>
          <h1 style={{ margin: 0, color: '#16a085', fontSize: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Compass size={28} /> MÉXICO RECOMIENDA
          </h1>
          <p style={{ margin: 0, color: '#7f8c8d', fontSize: '13px' }}>Plataforma Inteligente de Turismo Sustentable</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <strong>👤 {usuario.nombre || "Turista Demostración"}</strong>
          <p style={{ margin: 0, fontSize: '12px', color: '#27ae60', fontWeight: 'bold' }}>● Sesión Activa</p>
        </div>
      </header>

      {/* DISPOSICIÓN EN 3 COLUMNAS (MOCKUP DEL PDF) */}
      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
        
        {/* COLUMNA 1: MIS PREFERENCIAS DE VIAJE */}
        <section style={{ flex: '1 1 280px', backgroundColor: '#fff', padding: '20px', borderRadius: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
          <h3 style={{ marginTop: 0, color: '#16a085', fontSize: '18px', borderBottom: '2px solid #e8f8f5', paddingBottom: '10px' }}>
            Mis Preferencias
          </h3>
          
          <div style={{ background: '#f8f9fa', padding: '12px', marginBottom: '12px', borderRadius: '8px', borderLeft: '4px solid #16a085' }}>
            <strong style={{ fontSize: '14px' }}>🌮 Gastronomía Tradicional</strong>
            <p style={{ fontSize: '12px', color: '#555', margin: '4px 0 0 0' }}>Prioridad: <span style={{ color: '#d35400', fontWeight: 'bold' }}>Alta</span></p>
            <p style={{ fontSize: '11px', color: '#7f8c8d', margin: '2px 0 0 0' }}>Cocinas tradicionales, mole y mercados locales.</p>
          </div>

          <div style={{ background: '#f8f9fa', padding: '12px', marginBottom: '12px', borderRadius: '8px', borderLeft: '4px solid #27ae60' }}>
            <strong style={{ fontSize: '14px' }}>⛰️ Senderismo y Naturaleza</strong>
            <p style={{ fontSize: '12px', color: '#555', margin: '4px 0 0 0' }}>Prioridad: <span style={{ color: '#27ae60', fontWeight: 'bold' }}>Media</span></p>
            <p style={{ fontSize: '11px', color: '#7f8c8d', margin: '2px 0 0 0' }}>Rutas eco-amigables con guías comunitarios.</p>
          </div>

          <div style={{ background: '#f8f9fa', padding: '12px', borderRadius: '8px', borderLeft: '4px solid #f39c12' }}>
            <strong style={{ fontSize: '14px' }}>🏺 Artesanías Locales</strong>
            <p style={{ fontSize: '12px', color: '#555', margin: '4px 0 0 0' }}>Prioridad: <span style={{ color: '#d35400', fontWeight: 'bold' }}>Alta</span></p>
            <p style={{ fontSize: '11px', color: '#7f8c8d', margin: '2px 0 0 0' }}>Talleres vivenciales de alfarería y textiles.</p>
          </div>
        </section>

        {/* COLUMNA 2: CONFIGURACIÓN DEL ITINERARIO */}
        <section style={{ flex: '1 1 320px', backgroundColor: '#e8f8f5', padding: '20px', borderRadius: '10px', border: '1px solid #a3e4d7' }}>
          <h3 style={{ marginTop: 0, color: '#117864', fontSize: '18px', borderBottom: '2px solid #a3e4d7', paddingBottom: '10px' }}>
            Configuración de Viaje
          </h3>
          
          <form onSubmit={handleGenerarItinerarios}>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#117864' }}>
                <MapPin size={14} style={{ verticalAlign: 'middle' }}/> Destino y Ubicación
              </label>
              <input 
                type="text" 
                value={ubicacion} 
                onChange={(e) => setUbicacion(e.target.value)}
                style={{ width: '100%', padding: '10px', marginTop: '5px', borderRadius: '6px', border: '1px solid #a3e4d7', backgroundColor: '#fff' }} 
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#117864' }}><Calendar size={12}/> Fecha Inicio</label>
                <input 
                  type="date" 
                  value={fechaInicio} 
                  onChange={(e) => setFechaInicio(e.target.value)}
                  style={{ width: '100%', padding: '8px', marginTop: '4px', borderRadius: '6px', border: '1px solid #a3e4d7' }} 
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#117864' }}><Calendar size={12}/> Fecha Fin</label>
                <input 
                  type="date" 
                  value={fechaFin} 
                  onChange={(e) => setFechaFin(e.target.value)}
                  style={{ width: '100%', padding: '8px', marginTop: '4px', borderRadius: '6px', border: '1px solid #a3e4d7' }} 
                />
              </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#117864' }}>
                <DollarSign size={14} style={{ verticalAlign: 'middle' }}/> Presupuesto Máximo: <span style={{ fontSize: '16px', color: '#117864' }}>${presupuesto} MXN</span>
              </label>
              <input 
                type="range" 
                min="1000" 
                max="12000" 
                step="500"
                value={presupuesto} 
                onChange={(e) => setPresupuesto(e.target.value)}
                style={{ width: '100%', marginTop: '8px', accentColor: '#16a085' }}
              />
            </div>

            <button 
              type="submit" 
              disabled={cargando}
              style={{ width: '100%', padding: '12px', backgroundColor: '#16a085', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
            >
              <Search size={16}/> {cargando ? "PROCESANDO IA..." : "GENERAR ITINERARIOS"}
            </button>
          </form>
        </section>

        {/* COLUMNA 3: RECOMENDACIONES DE LA IA */}
        <section style={{ flex: '1 1 350px', backgroundColor: '#fff', padding: '20px', borderRadius: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
          <h3 style={{ marginTop: 0, color: '#d35400', fontSize: '18px', borderBottom: '2px solid #f2d7d5', paddingBottom: '10px' }}>
            Itinerarios Sugeridos (IA)
          </h3>
          
          {itinerarios.map((itin) => (
            <div key={itin.id_itinerario} style={{ backgroundColor: '#fffdf9', border: '1px solid #f5cba7', borderRadius: '8px', padding: '15px', marginBottom: '15px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h4 style={{ margin: '0 0 8px 0', color: '#7e5109', fontSize: '14px' }}>{itin.titulo}</h4>
                <span style={{ backgroundColor: '#e8f8f5', color: '#117864', fontSize: '11px', padding: '3px 6px', borderRadius: '4px', fontWeight: 'bold' }}>
                  🍃 {itin.puntaje_sustentabilidad}% Eco
                </span>
              </div>

              <p style={{ fontSize: '12px', color: '#666', margin: '0 0 10px 0' }}>{itin.descripcion}</p>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed #f5cba7', paddingTop: '10px' }}>
                <div>
                  <span style={{ fontSize: '12px', color: '#7f8c8d' }}>Duración: {itin.duracion}</span>
                  <br />
                  <strong style={{ fontSize: '15px', color: '#27ae60' }}>${itin.costo_total} MXN</strong>
                </div>

                <button 
                  onClick={() => handleReservar(itin)}
                  style={{ backgroundColor: '#27ae60', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <CheckCircle size={14} /> Reservar
                </button>
              </div>
            </div>
          ))}

        </section>

      </div>
    </div>
  );
}
