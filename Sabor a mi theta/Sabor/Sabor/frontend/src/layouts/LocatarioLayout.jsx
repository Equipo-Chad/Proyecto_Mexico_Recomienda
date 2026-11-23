import React, { useMemo } from 'react';
import { NavLink, Link, Outlet, Navigate, useNavigate } from 'react-router-dom';
import { LayoutGrid, Map, CalendarCheck, Plus, ExternalLink, LogOut, Home } from 'lucide-react';
import '../styles/locatario.css';

// Lee la sesión guardada por Login.jsx (localStorage -> "usuario")
function leerSesion() {
  try {
    const crudo = localStorage.getItem('usuario');
    if (!crudo) return null;
    const parsed = JSON.parse(crudo);
    const usuario = parsed.usuario || parsed;
    return usuario && typeof usuario === 'object' ? usuario : null;
  } catch (e) {
    console.error('Error leyendo la sesión del locatario:', e);
    return null;
  }
}

const ENLACES = [
  { to: '/locatario', etiqueta: 'Resumen', Icono: LayoutGrid, end: true },
  { to: '/locatario/servicios', etiqueta: 'Mis servicios', Icono: Map, end: true },
  { to: '/locatario/reservas', etiqueta: 'Reservas', Icono: CalendarCheck, end: true }
];

export default function LocatarioLayout() {
  const navigate = useNavigate();
  const usuario = useMemo(() => leerSesion(), []);

  // Sin sesión -> a iniciar sesión
  if (!usuario) return <Navigate to="/login" replace />;

  // Si la sesión trae un rol y no es de locatario/proveedor, lo mandamos al panel del turista.
  // (Si tu API guarda el rol con otro nombre de campo, agrégalo en esta línea.)
  const rol = String(usuario.rol || usuario.tipo || usuario.tipo_usuario || '').toLowerCase();
  if (rol && !rol.includes('locatario') && !rol.includes('proveedor')) {
    return <Navigate to="/turista" replace />;
  }

  const idLocatario = usuario.id_usuario ?? usuario.id ?? null;
  const nombre = usuario.nombre || 'Locatario';
  const inicial = nombre.trim().charAt(0).toUpperCase();

  const cerrarSesion = () => {
    localStorage.removeItem('usuario');
    localStorage.removeItem('token');
    navigate('/');
  };

  // Abre este mismo panel en otra pestaña (la sesión se comparte porque es el mismo sitio)
  const abrirEnPestanaNueva = () => {
    window.open(window.location.href, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="loc-app">
      <aside className="loc-lateral">
        <Link to="/locatario" className="loc-logo">
          {/* Reemplaza este recuadro por <img src={logo} alt="Logo" /> cuando tengas tu logo */}
          <span className="loc-logo-caja">logo</span>
          <span className="loc-logo-texto">Turismo Sustentable</span>
        </Link>

        <nav className="loc-nav" aria-label="Panel del locatario">
          {ENLACES.map(({ to, etiqueta, Icono, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `loc-nav-enlace${isActive ? ' activo' : ''}`}
            >
              <Icono size={20} aria-hidden="true" />
              {etiqueta}
            </NavLink>
          ))}

          <NavLink to="/locatario/servicios/nuevo" className="loc-nav-publicar">
            <Plus size={20} aria-hidden="true" />
            Publicar servicio
          </NavLink>
        </nav>

        <div className="loc-lateral-pie">
          <div className="loc-usuario">
            <span className="loc-avatar" aria-hidden="true">{inicial}</span>
            <div>
              <p className="loc-usuario-nombre">{nombre}</p>
              <p className="loc-usuario-rol">Locatario</p>
            </div>
          </div>

          <button type="button" className="loc-lateral-accion" onClick={abrirEnPestanaNueva}>
            <ExternalLink size={18} aria-hidden="true" />
            Abrir en pestaña nueva
          </button>
          <Link to="/" className="loc-lateral-accion">
            <Home size={18} aria-hidden="true" />
            Ver sitio de turistas
          </Link>
          <button type="button" className="loc-lateral-accion" onClick={cerrarSesion}>
            <LogOut size={18} aria-hidden="true" />
            Salir
          </button>
        </div>
      </aside>

      <main className="loc-principal">
        <Outlet context={{ usuario, idLocatario }} />
      </main>
    </div>
  );
}
