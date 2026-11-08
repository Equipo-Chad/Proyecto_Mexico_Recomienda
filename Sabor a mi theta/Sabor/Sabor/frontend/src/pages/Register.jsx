import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/register.css";

export default function Register() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  
  const [form, setForm] = useState({
    nombre: "",
    correo: "",
    password: "",
    rol: "Turista", // Valor predeterminado
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // =========================================================================
  // 📌 INSTRUCCIONES PARA EL BACKEND (Express / Sequelize):
  // 
  // ENDPOINT ESPERADO: POST /api/registro
  // BODY ENVIADO (req.body):
  // {
  //    "nombre": "Juan Pérez",
  //    "correo": "juan@gmail.com",
  //    "password": "miPasswordSeguro123",
  //    "rol": "Turista" | "Locatario" | "Administrador"
  // }
  //
  // ACCIÓN EN BACKEND:
  // 1. Hashear la contraseña (ej. bcrypt).
  // 2. Insertar en tabla `usuario` (Modelo Usuario en Sequelize).
  // 3. Si `rol === 'Locatario'`, crear opcionalmente el registro en la tabla `locatario`.
  //
  // RESPUESTA ESPERADA DEL BACKEND (res.status(201).json):
  // {
  //    "mensaje": "Usuario creado exitosamente",
  //    "id_usuario": 10
  // }
  // =========================================================================

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch("/api/registro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (response.ok) {
        alert("¡Cuenta creada con éxito! Ahora puedes iniciar sesión.");
        navigate("/");
      } else {
        setError(data.error || "Error al registrar el usuario en el servidor");
      }
    } catch (err) {
      console.error("Error al conectar con la API de Registro:", err);
      setError("No se pudo conectar con el servidor Express");
    }
  };

  return (
    <div className="register-container">
      <div className="register-card" style={{ maxWidth: "420px", margin: "40px auto", padding: "30px", borderRadius: "12px", boxShadow: "0 4px 15px rgba(0,0,0,0.15)", backgroundColor: "#fff" }}>
        
        <h1 style={{ color: "#16a085", textAlign: "center", margin: "0 0 5px 0" }}>Crear cuenta</h1>
        <p style={{ textAlign: "center", color: "#7f8c8d", marginBottom: "20px", fontSize: "14px" }}>
          Únete a la plataforma de turismo sustentable
        </p>

        {error && <p style={{ color: "#e74c3c", fontSize: "13px", textAlign: "center", fontWeight: "bold" }}>{error}</p>}

        <form onSubmit={handleRegister} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
          
          <div>
            <label style={{ fontSize: "12px", color: "#555", fontWeight: "bold" }}>Nombre Completo</label>
            <input 
              type="text" 
              name="nombre" 
              placeholder="Ej. Juan Pérez" 
              value={form.nombre}
              onChange={handleChange} 
              required 
              style={{ width: "100%", padding: "10px", marginTop: "4px", borderRadius: "5px", border: "1px solid #ccc" }} 
            />
          </div>

          <div>
            <label style={{ fontSize: "12px", color: "#555", fontWeight: "bold" }}>Correo Electrónico</label>
            <input 
              type="email" 
              name="correo" 
              placeholder="correo@ejemplo.com" 
              value={form.correo}
              onChange={handleChange} 
              required 
              style={{ width: "100%", padding: "10px", marginTop: "4px", borderRadius: "5px", border: "1px solid #ccc" }} 
            />
          </div>

          <div>
            <label style={{ fontSize: "12px", color: "#555", fontWeight: "bold" }}>Contraseña</label>
            <input 
              type="password" 
              name="password" 
              placeholder="••••••••" 
              value={form.password}
              onChange={handleChange} 
              required 
              style={{ width: "100%", padding: "10px", marginTop: "4px", borderRadius: "5px", border: "1px solid #ccc" }} 
            />
          </div>

          <div>
            <label style={{ fontSize: "12px", color: "#555", fontWeight: "bold" }}>Tipo de Perfil (Rol)</label>
            <select 
              name="rol" 
              value={form.rol}
              onChange={handleChange} 
              required 
              style={{ width: "100%", padding: "10px", marginTop: "4px", border: "1px solid #ccc", borderRadius: "5px" }}
            >
              <option value="Turista">Soy Turista (Quiero explorar destinos)</option>
              <option value="Locatario">Soy Locatario / Prestador de Servicios</option>
              <option value="Administrador">Acceso Administrativo (Backoffice)</option>
            </select>
          </div>

          <button type="submit" style={{ padding: "12px", backgroundColor: "#27ae60", color: "white", border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold", fontSize: "15px", marginTop: "10px" }}>
            Registrarme en la plataforma
          </button>
        </form>

        <p onClick={() => navigate("/")} style={{ textAlign: "center", marginTop: "20px", fontSize: "14px", color: "#555", cursor: "pointer" }}>
          ¿Ya tienes cuenta? <span style={{ color: "#16a085", fontWeight: "bold", textDecoration: "underline" }}>Inicia sesión aquí</span>
        </p>
      </div>
    </div>
  );
}
