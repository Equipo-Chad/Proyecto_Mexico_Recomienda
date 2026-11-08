import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/login.css";

export default function Login() {
  const navigate = useNavigate();

  const [error, setError] = useState("");
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");

  // =========================================================================
  // 📌 INSTRUCCIONES PARA EL BACKEND (Express / Sequelize):
  // 
  // ENDPOINT ESPERADO: POST /api/login
  // BODY ENVIADO (req.body):
  // {
  //    "correo": "usuario@ejemplo.com",
  //    "password": "contraseña123"
  // }
  //
  // RESPUESTA ESPERADA DEL BACKEND (res.status(200).json):
  // {
  //    "mensaje": "Inicio de sesión exitoso",
  //    "usuario": {
  //       "id_usuario": 1,
  //       "nombre": "Rodrigo Monroy",
  //       "correo": "usuario@ejemplo.com",
  //       "rol": "Turista" | "Locatario" | "Administrador"
  //    },
  //    "token": "JWT_TOKEN_OPCIONAL_SI_USAN_AUTENTICACION"
  // }
  // =========================================================================

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      // 🔄 Petición oficial a la API de Express
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json" 
        },
        body: JSON.stringify({ correo, password }),
      });

      const datosUsuario = await response.json();

      if (response.ok) {
        // 💾 Guardamos la sesión localmente
        localStorage.setItem("usuario", JSON.stringify(datosUsuario.usuario));
        if (datosUsuario.token) {
          localStorage.setItem("token", datosUsuario.token);
        }

        // 🔀 Redirección según el ROL retornado por Sequelize
        if (datosUsuario.usuario.rol === "Locatario") {
          navigate("/locatario");
        } else if (datosUsuario.usuario.rol === "Administrador") {
          navigate("/admin");
        } else {
          navigate("/turista");
        }
      } else {
        // Muestra error si las credenciales no coinciden en MySQL
        setError(datosUsuario.error || "Credenciales inválidas");
      }
    } catch (err) {
      console.error("Error al conectar con la API de Login:", err);
      setError("Error de conexión con el servidor de Express");
    }
  };

  return (
    <div className="login-container">
      <div className="login-card" style={{ maxWidth: "420px", margin: "40px auto", padding: "30px", borderRadius: "12px", boxShadow: "0 4px 15px rgba(0,0,0,0.15)", textAlign: "center", backgroundColor: "#fff" }}>
        
        <h1 style={{ color: "#16a085", margin: "0 0 5px 0", fontSize: "26px" }}>Turismo Sustentable</h1>
        <h2 style={{ fontSize: "18px", color: "#e67e22", marginBottom: "20px" }}>Iniciar sesión</h2>

        {error && <p style={{ color: "#e74c3c", fontSize: "13px", fontWeight: "bold" }}>{error}</p>}

        {/* Formulario Principal */}
        <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <input
            type="email"
            placeholder="Correo electrónico"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            required
            style={{ padding: "10px", borderRadius: "5px", border: "1px solid #ccc" }}
          />

          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ padding: "10px", borderRadius: "5px", border: "1px solid #ccc" }}
          />

          <button type="submit" style={{ padding: "12px", backgroundColor: "#16a085", color: "white", border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold", fontSize: "15px" }}>
            Entrar
          </button>
        </form>

        <hr style={{ margin: "20px 0", border: "none", borderTop: "1px solid #eee" }} />

        {/* Botones de simulación para pruebas en vivo */}
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <button 
            type="button"
            onClick={() => {
              localStorage.setItem("usuario", JSON.stringify({ id_usuario: 1, nombre: "Turista Invitado", rol: "Turista" }));
              navigate("/turista");
            }}
            style={{ padding: "10px", backgroundColor: "#ecf0f1", color: "#2c3e50", border: "1px solid #bdc3c7", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" }}
          >
            ✈️ Explorar en Modo Invitado / Turista
          </button>

          <button 
            type="button" 
            onClick={() => {
              localStorage.setItem("usuario", JSON.stringify({ id_usuario: 2, nombre: "Locatario Demo", rol: "Locatario" }));
              navigate("/locatario");
            }}
            style={{ padding: "10px", backgroundColor: "#2c3e50", color: "#1abc9c", border: "1px solid #1abc9c", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" }}
          >
            🏺 Ir Directo al Panel del Locatario
          </button>
        </div>

        <p style={{ marginTop: "20px", fontSize: "14px", color: "#555" }}>
          ¿No tienes cuenta?{" "}
          <span onClick={() => navigate("/register")} style={{ color: "#16a085", cursor: "pointer", fontWeight: "bold", textDecoration: "underline" }}>
            Regístrate aquí
          </span>
        </p>
      </div>
    </div>
  );
}
