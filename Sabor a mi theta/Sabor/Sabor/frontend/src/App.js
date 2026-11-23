import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import DashboardTurista from "./pages/DashboardTurista";
import Inicio from "./pages/Inicio";
import DetalleServicio from "./pages/DetalleServicio";
import Chat from "./pages/Chat";
import PreferenciasTurista from './pages/PreferenciasTurista';
import NuevoServicio from './pages/NuevoServicio';

// Panel del locatario (layout propio + páginas hijas)
import LocatarioLayout from "./layouts/LocatarioLayout";
import Resumen from "./pages/locatario/Resumen";
import MisServicios from "./pages/locatario/MisServicios";
import Reservas from "./pages/locatario/Reservas";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/inicio" element={<Inicio />} />
        <Route path="/turista" element={<DashboardTurista />} />
        <Route path="/servicio/:id" element={<DetalleServicio />} />
        <Route path="/preferencias" element={<PreferenciasTurista />} />
        {/* Ruta del chat actualizada para recibir el ID o nombre del locatario */}
        <Route path="/chat/:idLocatario" element={<Chat />} />

        {/* ---- Panel del locatario: /locatario/* comparte LocatarioLayout ---- */}
        <Route path="/locatario" element={<LocatarioLayout />}>
          <Route index element={<Resumen />} />
          <Route path="servicios" element={<MisServicios />} />
          <Route path="servicios/nuevo" element={<NuevoServicio />} />
          <Route path="reservas" element={<Reservas />} />
        </Route>

        {/* Rutas antiguas -> nuevas (así no se rompen enlaces viejos) */}
        <Route path="/nuevo-servicio" element={<Navigate to="/locatario/servicios/nuevo" replace />} />
        <Route path="/dashboard-locatario" element={<Navigate to="/locatario" replace />} />
      </Routes>
    </BrowserRouter>
  );
}