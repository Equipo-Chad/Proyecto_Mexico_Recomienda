import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import "../styles/register.css";

export default function Register() {
  const navigate = useNavigate();

  // Estados del formulario
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [rol, setRol] = useState('Turista'); // Valor por defecto
  const [error, setError] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const res = await fetch('/api/registro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, correo, password, rol })
      });

      const data = await res.json();

      if (res.ok) {
        // 1. Determinamos el rol y lo guardamos junto con el usuario en la sesión local
        const usuarioGuardado = data.usuario || { nombre, correo, rol };
        const rolFinal = usuarioGuardado.rol || rol;
        localStorage.setItem('usuario', JSON.stringify({ ...usuarioGuardado, rol: rolFinal }));

        // 2. Revisamos el rol para decidir la ruta de navegación

        if (rolFinal === 'Turista') {
          navigate('/preferencias'); // 🚀 Va a la pantalla de cuestionario/chips
        } else if (rolFinal === 'Locatario') {
          navigate('/locatario'); // 🏺 Va directo a su panel (layout propio)
        } else {
          navigate('/'); // Redirección general por defecto
        }

      } else {
        setError(data.error || 'Ocurrió un error al registrarte');
      }
    } catch (err) {
      console.error('Error de conexión:', err);
      
      // Fallback local en caso de que el backend esté apagado en pruebas
      const usuarioSimulado = { nombre, correo, rol };
      localStorage.setItem('usuario', JSON.stringify(usuarioSimulado));

      if (rol === 'Turista') {
        navigate('/preferencias');
      } else {
        navigate('/locatario');
      }
    }
  };

  return (
    <div className="register-container">
      <form onSubmit={handleRegister}>
        <h2>Crear Cuenta</h2>
        {error && <p style={{ color: 'red' }}>{error}</p>}

        <input 
          type="text" 
          placeholder="Nombre completo" 
          value={nombre} 
          onChange={(e) => setNombre(e.target.value)} 
          required 
        />

        <input 
          type="email" 
          placeholder="Correo electrónico" 
          value={correo} 
          onChange={(e) => setCorreo(e.target.value)} 
          required 
        />

        <input 
          type="password" 
          placeholder="Contraseña" 
          value={password} 
          onChange={(e) => setPassword(e.target.value)} 
          required 
        />

        {/* Selección de Rol */}
        <label>Tipo de Usuario:</label>
        <select value={rol} onChange={(e) => setRol(e.target.value)}>
          <option value="Turista">Turista</option>
          <option value="Locatario">Locatario / Prestador de Servicio</option>
        </select>

        <button type="submit">Registrarse</button>
      </form>
    </div>
  );
}