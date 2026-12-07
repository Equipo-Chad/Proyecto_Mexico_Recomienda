import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';

const PREGUNTAS = [
  {
    pregunta: '¿Qué es México Recomienda?',
    respuesta:
      'Es una plataforma de turismo sustentable y comunitario que conecta a viajeros con anfitriones locales, cooperativas, talleres artesanales y experiencias de naturaleza bajo principios de comercio justo.',
  },
  {
    pregunta: '¿Qué significa el límite de carga en cada experiencia?',
    respuesta:
      'Es el cupo máximo de personas permitido por actividad para proteger los ecosistemas, evitar la sobreexplotación turística y asegurar una experiencia auténtica con la comunidad.',
  },
  {
    pregunta: '¿Cómo funciona el Planificador Inteligente con IA?',
    respuesta:
      'Toma en cuenta tu destino, días de viaje, presupuesto máximo en MXN, número de personas y tus preferencias para sugerir una ruta optimizada con experiencias disponibles.',
  },
  {
    pregunta: '¿Cómo puedo publicar mis servicios si soy locatario o cooperativa?',
    respuesta:
      'Regístrate seleccionando el rol "Locatario / Prestador de Servicio", entra a tu panel y publica tus experiencias indicando ubicación, precio, descripción y límite de carga.',
  },
  {
    pregunta: '¿Cómo contacto directamente al anfitrión de una experiencia?',
    respuesta:
      'Dentro del detalle de cada servicio o desde la sección "Mis Mensajes" puedes abrir un chat directo con el locatario para resolver dudas antes o después de reservar.',
  },
];

export default function PreguntasFrecuentes() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div style={{ minHeight: '75vh', backgroundColor: '#FAF7F2', color: '#1F2A24', paddingBottom: '48px' }}>
      <header style={{ backgroundColor: '#1F4E3D', color: '#FAF7F2', padding: '16px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to="/inicio" style={{ color: '#FAF7F2', textDecoration: 'none', fontWeight: 700, fontSize: '1.1rem' }}>
          🌿 México Recomienda
        </Link>
        <Link to="/inicio" style={{ color: '#FAF7F2', textDecoration: 'none', fontSize: '0.9rem' }}>
          ← Volver a experiencias
        </Link>
      </header>

      <main style={{ maxWidth: '880px', margin: '0 auto', padding: '36px 20px' }}>
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '18px', padding: '32px', border: '1px solid #EAE2D3', boxShadow: '0 6px 22px rgba(31,78,61,0.08)' }}>
          <span style={{ color: '#C86D3B', fontWeight: 700, fontSize: '0.82rem', textTransform: 'uppercase' }}>Centro de ayuda</span>
          <h1 style={{ margin: '6px 0 22px', color: '#1F4E3D' }}>Preguntas Frecuentes</h1>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {PREGUNTAS.map((item) => (
              <div key={item.pregunta} style={{ backgroundColor: '#FAF7F2', padding: '20px', borderRadius: '14px', borderLeft: '4px solid #1F4E3D' }}>
                <h3 style={{ margin: '0 0 8px', color: '#1F4E3D', fontSize: '1.08rem' }}>{item.pregunta}</h3>
                <p style={{ margin: 0, lineHeight: 1.65 }}>{item.respuesta}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}