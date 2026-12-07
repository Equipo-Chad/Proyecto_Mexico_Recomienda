import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function PoliticaPrivacidad() {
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
          <span style={{ color: '#C86D3B', fontWeight: 700, fontSize: '0.82rem', textTransform: 'uppercase' }}>Protección de datos</span>
          <h1 style={{ margin: '6px 0 18px', color: '#1F4E3D' }}>Política de Privacidad</h1>

          <p>
            <strong>México Recomienda</strong> resguarda la información personal de turistas, locatarios y comunidades anfitrionas bajo principios de confidencialidad, comercio justo y uso responsable.
          </p>
          <h3 style={{ color: '#1F4E3D' }}>1. Datos que recopilamos</h3>
          <p>
            Únicamente solicitamos los datos necesarios para operar tu cuenta (nombre, correo electrónico, rol de usuario, preferencias de viaje y registros de reservaciones o servicios publicados).
          </p>
          <h3 style={{ color: '#1F4E3D' }}>2. Finalidad del tratamiento</h3>
          <p>
            Tus datos se utilizan para gestionar reservaciones, habilitar la comunicación directa entre viajeros y anfitriones locales, y personalizar recomendaciones mediante nuestro planificador inteligente.
          </p>
          <h3 style={{ color: '#1F4E3D' }}>3. Alcance académico</h3>
          <p>
            Plataforma desarrollada en la <strong>Escuela Superior de Cómputo (ESCOM) del Instituto Politécnico Nacional (IPN)</strong> enfocada en el impulso al turismo sustentable y de impacto local.
          </p>
        </article>
      </main>
    </div>
  );
}