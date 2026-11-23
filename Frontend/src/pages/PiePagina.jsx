import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/PiePagina.css';

const REDES_COMUNITARIAS = [
  {
    nombre: 'Red Sierra y Bosque',
    logo: '🌲',
    destino: '/explorar',
  },
  {
    nombre: 'Rutas Artesanales',
    logo: '🏺',
    destino: '/explorar',
  },
  {
    nombre: 'Colectivo Manglar',
    logo: '🛶',
    destino: '/explorar',
  },
  {
    nombre: 'Sabores de la Tierra',
    logo: '☕',
    destino: '/explorar',
  },
];

export default function PiePagina({ mostrarRedes = true }) {
  return (
    <div className="pie-global-wrapper">
      {mostrarRedes && (
        <div className="franja-redes-comunitarias">
          <div className="franja-redes-grid">
            {REDES_COMUNITARIAS.map((red) => (
              <div key={red.nombre} className="tarjeta-red-item">
                <div className="red-icono-circulo" aria-hidden="true">
                  {red.logo}
                </div>
                <span className="red-nombre">{red.nombre}</span>
                <Link to={red.destino} className="btn-conoce-red">
                  CONOCE ESTA RED
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      <footer className="footer-turismo-comunitario">
        <div className="footer-contenido-principal">
          <div className="footer-columna-izq">
            <ul className="footer-enlaces-lista">
              <li>
                <a href="/#contacto">CONTÁCTANOS</a>
              </li>
              <li>
                <Link to="/explorar">PREGUNTAS FRECUENTES</Link>
              </li>
              <li>
                <a href="#cookies" onClick={(e) => e.preventDefault()}>
                  POLÍTICA DE COOKIES
                </a>
              </li>
              <li>
                <a href="#privacidad" onClick={(e) => e.preventDefault()}>
                  POLÍTICA DE PRIVACIDAD
                </a>
              </li>
            </ul>

            <div className="footer-redes-sociales" aria-label="Redes sociales">
              <a href="#instagram" onClick={(e) => e.preventDefault()} aria-label="Instagram">
                IG
              </a>
              <a href="#facebook" onClick={(e) => e.preventDefault()} aria-label="Facebook">
                f
              </a>
              <a href="#twitter" onClick={(e) => e.preventDefault()} aria-label="Twitter">
                𝕏
              </a>
            </div>
          </div>

          <div className="footer-columna-der">
            <h3 className="footer-titulo-alianza">
              MÉXICO RECOMIENDA
              <span>RED DE TURISMO COMUNITARIO</span>
            </h3>

            <div className="footer-logos-aliados">
              <div className="aliado-badge">
                <strong>COMERCIO</strong>
                <span>JUSTO</span>
              </div>
              <div className="aliado-badge">
                <strong>IMPACTO</strong>
                <span>LOCAL</span>
              </div>
              <div className="aliado-badge">
                <strong>ESCOM</strong>
                <span>IPN</span>
              </div>
              <div className="aliado-badge">
                <strong>TURISMO</strong>
                <span>SUSTENTABLE</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}