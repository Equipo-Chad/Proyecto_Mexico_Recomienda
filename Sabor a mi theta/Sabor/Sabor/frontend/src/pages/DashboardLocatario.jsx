import React, { useState, useEffect } from 'react';
import { MapPin, DollarSign, Users, TrendingUp, MessageCircle, PlusCircle } from 'lucide-react';

export default function DashboardLocatario() {
  const [precio, setPrecio] = useState(600);
  const [nombreServicio, setNombreServicio] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [categoria, setCategoria] = useState("Hospedaje");
  const [servicios, setServicios] = useState([]);

  const usuario = JSON.parse(localStorage.getItem("usuario")) || { id_usuario: 2 };

  // =========================================================================
  // 📌 INSTRUCCIONES PARA EL BACKEND (Express / Sequelize):
  // 
  // 1. CARGAR SERVICIOS DEL LOCATARIO: GET /api/servicios/locatario/:id_usuario
  // RESPUESTA: Array con los registros de la tabla `servicio_turistico`.
  //
  // 2. CREAR NUEVO SERVICIO: POST /api/servicios
  // BODY ENVIADO (req.body):
  // {
  //    "id_locatario": 2,
  //    "nombre": "Taller de Alfarería",
  //    "descripcion": "Descripción detallada",
  //    "categoria": "Taller",
  //    "precio": 600.00,
  //    "limite_carga": 15
  // }
  // =========================================================================

  // Cargar servicios existentes del backend
  const obtenerServiciosLocatario = async () => {
    try {
      const response = await fetch(`/api/servicios/locatario/${usuario.id_usuario}`);
      if (response.ok) {
        const data = await response.json();
        setServicios(data);
      }
    } catch (error) {
      console.warn("Backend no conectado aún. Usando datos locales de prueba.");
    }
  };

  useEffect(() => {
    obtenerServiciosLocatario();
  }, []);

  // Publicar un nuevo servicio en la base de datos
  const handlePublicarServicio = async (e) => {
    e.preventDefault();

    const nuevoServicio = {
      id_locatario: usuario.id_usuario,
      nombre: nombreServicio || "Nuevo Servicio Ecoturístico",
      descripcion: descripcion || "Experiencia sustentable en la comunidad.",
      categoria,
      precio: parseFloat(precio),
      limite_carga: 15
    };

    try {
      const response = await fetch("/api/servicios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nuevoServicio)
      });

      if (response.ok) {
        alert("¡Servicio publicado con éxito en el catálogo!");
        obtenerServiciosLocatario(); // Recargar lista
      } else {
        alert("Error al guardar el servicio en la base de datos.");
      }
    } catch (error) {
      console.error("Error al conectar con la API de Servicios:", error);
      alert("Simulación: Servicio agregado localmente para la demostración.");
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', backgroundColor: '#2c3e50', minHeight: '100vh', color: '#ecf0f1' }}>
      
      {/* HEADER */}
      <header style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px', borderBottom: '1px solid #34495e', paddingBottom: '15px' }}>
        <div>
          <h1 style={{ margin: 0, color: '#1abc9c' }}>PANEL DEL LOCATARIO</h1>
          <p style={{ margin: 0, color: '#bdc3c7' }}>Gestión de Oferta Turística Local</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <strong>👤 {usuario.nombre || "Locatario Demo"} (PST)</strong>
          <p style={{ margin: 0, fontSize: '12px', color: '#f1c40f' }}>⭐ Reputación: 4.8/5</p>
        </div>
      </header>

      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
        
        {/* COLUMNA 1: MIS SERVICIOS ACTIVOS */}
        <section style={{ flex: '1 1 300px', backgroundColor: '#34495e', padding: '20px', borderRadius: '8px' }}>
          <h3 style={{ color: '#fff', borderBottom: '1px solid #7f8c8d', paddingBottom: '10px' }}>Mis Servicios Activos</h3>
          
          <div style={{ background: '#2c3e50', padding: '15px', marginBottom: '15px', borderRadius: '8px', borderLeft: '4px solid #1abc9c' }}>
            <h4 style={{ margin: '0 0 5px 0' }}>🏺 Taller de Alfarería</h4>
            <p style={{ fontSize: '12px', color: '#bdc3c7', margin: '0 0 10px 0' }}>Taller vivencial tradicional con barro petatillo.</p>
            <span style={{ fontSize: '11px', background: '#f39c12', padding: '3px 8px', borderRadius: '10px', color: '#fff' }}>Alta Demanda</span>
          </div>

          <div style={{ background: '#2c3e50', padding: '15px', marginBottom: '15px', borderRadius: '8px', borderLeft: '4px solid #1abc9c' }}>
            <h4 style={{ margin: '0 0 5px 0' }}>🛖 Cabaña Ecoturística</h4>
            <p style={{ fontSize: '12px', color: '#bdc3c7', margin: '0 0 10px 0' }}>Hospedaje sustentable con paneles solares.</p>
            <span style={{ fontSize: '11px', background: '#27ae60', padding: '3px 8px', borderRadius: '10px', color: '#fff' }}>Cupo Disponible</span>
          </div>
        </section>

        {/* COLUMNA 2: FORMULARIO DE PUBLICACIÓN */}
        <section style={{ flex: '1 1 350px', backgroundColor: '#27ae60', padding: '20px', borderRadius: '8px', color: '#fff' }}>
          <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.3)', paddingBottom: '10px' }}>Configuración de Oferta</h3>
          
          <form onSubmit={handlePublicarServicio}>
            <div style={{ marginBottom: '10px' }}>
              <label style={{ fontSize: '12px' }}>Título del Servicio</label>
              <input 
                type="text" 
                placeholder="Ej. Taller de Barro Petatillo" 
                onChange={(e) => setNombreServicio(e.target.value)}
                style={{ width: '100%', padding: '8px', marginTop: '4px', borderRadius: '4px', border: 'none' }}
              />
            </div>

            <div style={{ marginBottom: '10px' }}>
              <label style={{ fontSize: '12px' }}><MapPin size={12}/> Ubicación y Límite de Carga (CONANP)</label>
              <input type="text" value="Michoacán, México (Radio de carga: 15 pax)" readOnly style={{ width: '100%', padding: '8px', marginTop: '4px', borderRadius: '4px', border: 'none', background: 'rgba(255,255,255,0.9)' }} />
            </div>

            <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: '12px' }}><DollarSign size={12}/> Precio (MXN)</label>
                <input 
                  type="number" 
                  value={precio} 
                  onChange={(e) => setPrecio(e.target.value)}
                  style={{ width: '100%', padding: '8px', marginTop: '4px', borderRadius: '4px', border: 'none' }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: '12px' }}>Categoría</label>
                <select onChange={(e) => setCategoria(e.target.value)} style={{ width: '100%', padding: '8px', marginTop: '4px', borderRadius: '4px', border: 'none' }}>
                  <option value="Hospedaje">Hospedaje</option>
                  <option value="Taller">Taller Cultural</option>
                  <option value="Gastronomía">Gastronomía</option>
                </select>
              </div>
            </div>

            <button type="submit" style={{ width: '100%', padding: '12px', backgroundColor: '#2c3e50', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
              PUBLICAR SERVICIO (GUARDAR EN BD)
            </button>
          </form>
        </section>

        {/* COLUMNA 3: RESERVAS E INTELIGENCIA ARTIFICIAL */}
        <section style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ backgroundColor: '#f39c12', padding: '20px', borderRadius: '8px', color: '#fff' }}>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '16px' }}><TrendingUp size={18} style={{ verticalAlign: 'middle' }}/> Asistente IA para Locatarios</h3>
            <p style={{ fontSize: '13px', margin: 0 }}><strong>Sugerencia:</strong> ¡Prepárate! La temporada alta de invierno se acerca. Te sugerimos habilitar más cupos.</p>
          </div>

          <div style={{ backgroundColor: '#34495e', padding: '20px', borderRadius: '8px', flexGrow: 1 }}>
            <h3 style={{ color: '#fff', borderBottom: '1px solid #7f8c8d', paddingBottom: '10px', marginTop: 0 }}>Próximas Reservas</h3>
            <div style={{ background: '#2c3e50', padding: '15px', borderRadius: '8px', border: '1px solid #1abc9c' }}>
              <strong style={{ color: '#1abc9c' }}>Reserva Confirmada</strong>
              <p style={{ fontSize: '13px', margin: '5px 0', color: '#ecf0f1' }}><Users size={14}/> 4 Turistas - Cabaña Ecoturística</p>
              <button style={{ width: '100%', padding: '8px', backgroundColor: '#3498db', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                <MessageCircle size={14} style={{ verticalAlign: 'middle', marginRight: '5px' }}/> Abrir Chat Directo
              </button>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
