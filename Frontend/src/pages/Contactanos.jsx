import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function Contactanos() {
  const [enviado, setEnviado] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const manejarSubmit = (e) => {
    e.preventDefault();
    setEnviado(true);
    e.target.reset();
  };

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
          <span style={{ color: '#C86D3B', fontWeight: 700, fontSize: '0.82rem', textTransform: 'uppercase' }}>Estemos en contacto</span>
          <h1 style={{ margin: '6px 0 12px', color: '#1F4E3D' }}>Contáctanos</h1>
          <p style={{ color: '#55635C', lineHeight: 1.6, marginBottom: '24px' }}>
            ¿Tienes dudas sobre una reservación, quieres sumar tu cooperativa comunitaria o colaborar con nosotros? Escríbenos.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '28px' }}>
            <form onSubmit={manejarSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input type="text" placeholder="Nombre completo" required style={{ padding: '11px', borderRadius: '8px', border: '1px solid #D5CCC0' }} />
              <input type="email" placeholder="Correo electrónico" required style={{ padding: '11px', borderRadius: '8px', border: '1px solid #D5CCC0' }} />
              <select defaultValue="turista" style={{ padding: '11px', borderRadius: '8px', border: '1px solid #D5CCC0' }}>
                <option value="turista">Soy viajero / turista</option>
                <option value="comunidad">Represento una comunidad o locatario</option>
                <option value="academico">Contacto institucional / ESCOM - IPN</option>
              </select>
              <textarea rows="4" placeholder="Escribe tu mensaje..." required style={{ padding: '11px', borderRadius: '8px', border: '1px solid #D5CCC0' }} />
              <button
                type="submit"
                style={{ backgroundColor: '#C86D3B', color: '#FFF', border: 'none', padding: '12px', borderRadius: '999px', fontWeight: 700, cursor: 'pointer' }}
              >
                Enviar mensaje
              </button>
              {enviado && (
                <p style={{ color: '#1F4E3D', fontWeight: 600, margin: '4px 0 0' }}>
                  ✅ ¡Gracias por escribirnos! Te responderemos muy pronto.
                </p>
              )}
            </form>

            <div style={{ backgroundColor: '#FAF7F2', padding: '22px', borderRadius: '14px', lineHeight: 1.8 }}>
              <h3 style={{ marginTop: 0, color: '#1F4E3D' }}>Canales directos</h3>
              <p style={{ margin: '0 0 10px' }}>📍 Ciudad de México · Red de Turismo Comunitario</p>
              <p style={{ margin: '0 0 10px' }}>✉️ contacto@mexicorecomienda.mx</p>
              <p style={{ margin: '0 0 10px' }}>🎓 Proyecto desarrollado en ESCOM - IPN</p>
              <p style={{ margin: 0 }}>🌿 Atención de lunes a sábado de 9:00 a 18:00 hrs</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}