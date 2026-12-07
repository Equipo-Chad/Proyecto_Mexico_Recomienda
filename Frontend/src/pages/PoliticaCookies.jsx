import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function PoliticaCookies() {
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
        <article style={{ backgroundColor: '#FFFFFF', borderRadius: '18px', padding: '32px', border: '1px solid #EAE2D3', boxShadow: '0 6px 22px rgba(31,78,61,0.08)', lineHeight: 1.75 }}>
          <span style={{ color: '#C86D3B', fontWeight: 700, fontSize: '0.82rem', textTransform: 'uppercase' }}>Transparencia digital</span>
          <h1 style={{ margin: '6px 0 18px', color: '#1F4E3D' }}>Política de Cookies</h1>

          <p>
            En <strong>México Recomienda</strong> utilizamos cookies técnicas y almacenamiento local del navegador (<code>localStorage</code>) exclusivamente para garantizar el funcionamiento correcto de la plataforma.
          </p>
          <h3 style={{ color: '#1F4E3D' }}>1. Cookies y almacenamiento esencial</h3>
          <p>
            Permiten mantener activa tu sesión como turista o locatario, recordar tus preferencias de actividades sustentables y conservar tu lista de experiencias favoritas mientras navegas.
          </p>
          <h3 style={{ color: '#1F4E3D' }}>2. Sin rastreo publicitario</h3>
          <p>
            No empleamos cookies de publicidad ni vendemos datos de navegación a terceros. Puedes eliminar las cookies o limpiar el almacenamiento local en cualquier momento desde la configuración de tu navegador.
          </p>
        </article>
      </main>
    </div>
  );
}