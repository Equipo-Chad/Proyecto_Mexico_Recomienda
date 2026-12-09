import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function RedSierraBosque() {
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div style={{ minHeight: '75vh', backgroundColor: '#FAF7F2', color: '#1F2A24', paddingBottom: '48px' }}>
      <header
        style={{
          backgroundColor: '#1F4E3D',
          color: '#FAF7F2',
          padding: '16px 28px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <Link to="/" style={{ color: '#FAF7F2', textDecoration: 'none', fontWeight: 700, fontSize: '1.1rem' }}>
          🌿 México Recomienda
        </Link>

        <nav style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <Link to="/red-sierra-bosque" style={{ padding: '6px 13px', borderRadius: '999px', textDecoration: 'none', fontSize: '0.82rem', fontWeight: 600, backgroundColor: '#C86D3B', color: '#FAF7F2' }}>
            🌲 Red Sierra y Bosque
          </Link>
          <Link to="/rutas-artesanales" style={{ padding: '6px 13px', borderRadius: '999px', textDecoration: 'none', fontSize: '0.82rem', fontWeight: 600, backgroundColor: 'rgba(255,255,255,0.12)', color: '#FAF7F2' }}>
            🏺 Rutas Artesanales
          </Link>
          <Link to="/colectivo-manglar" style={{ padding: '6px 13px', borderRadius: '999px', textDecoration: 'none', fontSize: '0.82rem', fontWeight: 600, backgroundColor: 'rgba(255,255,255,0.12)', color: '#FAF7F2' }}>
            🛶 Colectivo Manglar
          </Link>
          <Link to="/sabores-tierra" style={{ padding: '6px 13px', borderRadius: '999px', textDecoration: 'none', fontSize: '0.82rem', fontWeight: 600, backgroundColor: 'rgba(255,255,255,0.12)', color: '#FAF7F2' }}>
            ☕ Sabores de la Tierra
          </Link>
        </nav>
      </header>

      <main style={{ maxWidth: '920px', margin: '0 auto', padding: '36px 20px' }}>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '22px' }}>
          <button
            type="button"
            onClick={() => navigate(-1)}
            style={{ background: 'none', border: '1.5px solid #1F4E3D', color: '#1F4E3D', padding: '7px 15px', borderRadius: '999px', cursor: 'pointer', fontWeight: 600 }}
          >
            ← Regresar
          </button>
          <Link
            to="/"
            style={{ backgroundColor: '#EAE2D3', color: '#1F4E3D', padding: '7px 15px', borderRadius: '999px', textDecoration: 'none', fontWeight: 600 }}
          >
            🏛️ Página Principal
          </Link>
        </div>

        <article style={{ backgroundColor: '#FFFFFF', borderRadius: '18px', padding: '32px', border: '1px solid #EAE2D3', boxShadow: '0 6px 22px rgba(31, 78, 61, 0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '18px', flexWrap: 'wrap' }}>
            <div style={{ width: '72px', height: '72px', borderRadius: '50%', backgroundColor: '#FAF7F2', border: '2px solid #EAE2D3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.2rem' }}>
              🌲
            </div>
            <div>
              <span style={{ color: '#C86D3B', fontWeight: 700, fontSize: '0.8rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                Alianza de Turismo Comunitario
              </span>
              <h1 style={{ margin: '4px 0', color: '#1F4E3D', fontSize: '1.9rem' }}>Red Sierra y Bosque</h1>
              <p style={{ margin: 0, color: '#55635C', fontWeight: 500 }}>
                Conservación forestal, cabañas ecológicas y senderismo comunitario
              </p>
            </div>
          </div>

          <p style={{ lineHeight: 1.75, fontSize: '1.02rem', margin: '22px 0' }}>
            Integra comunidades forestales y familias anfitrionas que protegen bosques templados y de niebla mediante hospedaje sustentable, energía solar, captación pluvial y caminatas interpretativas con guías locales.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px', marginTop: '20px' }}>
            <div style={{ backgroundColor: '#FAF7F2', padding: '20px', borderRadius: '14px' }}>
              <h3 style={{ marginTop: 0, color: '#1F4E3D' }}>📍 Destinos y comunidades</h3>
              <ul style={{ margin: 0, paddingLeft: '18px', lineHeight: 1.8 }}>
                <li>Sierra Gorda, Querétaro</li>
                <li>Mazamitla, Jalisco</li>
                <li>Sierra Norte, Oaxaca</li>
              </ul>
            </div>

            <div style={{ backgroundColor: '#FAF7F2', padding: '20px', borderRadius: '14px' }}>
              <h3 style={{ marginTop: 0, color: '#1F4E3D' }}>🌿 Experiencias de esta red</h3>
              <ul style={{ margin: 0, paddingLeft: '18px', lineHeight: 1.8 }}>
                <li>Cabañas ecoturísticas rodeadas de pinos y bosque de niebla</li>
                <li>Senderismo guiado y educación ambiental con guardabosques</li>
                <li>Glamping comunitario de bajo impacto y fogatas ecológicas</li>
              </ul>
            </div>
          </div>

          <div style={{ marginTop: '28px' }}>
            <button
              type="button"
              onClick={() => navigate('/inicio')}
              style={{ backgroundColor: '#C86D3B', color: '#FFFFFF', border: 'none', padding: '12px 24px', borderRadius: '999px', fontWeight: 700, cursor: 'pointer' }}
            >
              Ver experiencias de Hospedaje en el catálogo →
            </button>
          </div>
        </article>
      </main>
    </div>
  );
}