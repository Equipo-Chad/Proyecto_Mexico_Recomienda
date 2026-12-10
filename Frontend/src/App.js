import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import DashboardLocatario from "./pages/DashboardLocatario";
import DashboardTurista from "./pages/DashboardTurista";
import Inicio from "./pages/Inicio";
import DetalleServicio from "./pages/DetalleServicio";
import Chat from "./pages/Chat";
import PreferenciasTurista from "./pages/PreferenciasTurista";
import NuevoServicio from "./pages/NuevoServicio";
import Portada from "./pages/Portada";
import PiePagina from "./pages/PiePagina";
import Favoritos from "./pages/Favoritos";
import MisReservas from './pages/MisReservas';
import MisMensajes from './pages/MisMensajes';
import RedComunitaria from './pages/RedComunitaria';
import Contactanos from './pages/Contactanos';
import PreguntasFrecuentes from './pages/PreguntasFrecuentes';
import PoliticaCookies from './pages/PoliticaCookies';
import PoliticaPrivacidad from './pages/PoliticaPrivacidad';
import RedSierraBosque from './pages/RedSierraBosque';
import RutasArtesanales from './pages/RutasArtesanales';
import ColectivoManglar from './pages/ColectivoManglar';
import SaboresTierra from './pages/SaboresTierra';
import DetalleItinerario from './pages/DetalleItinerario';
import DashboardAdmin from './pages/DashboardAdmin';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Portada />} />
        <Route path="/explorar" element={<Inicio />} />
        <Route path="/inicio" element={<Inicio />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/locatario" element={<DashboardLocatario />} />
        <Route path="/turista" element={<DashboardTurista />} />
        <Route path="/servicio/:id" element={<DetalleServicio />} />
        <Route path="/redes/:slug" element={<RedComunitaria />} />
        <Route path="/contactanos" element={<Contactanos />} />
        <Route path="/preguntas-frecuentes" element={<PreguntasFrecuentes />} />
        <Route path="/politica-de-cookies" element={<PoliticaCookies />} />
        <Route path="/politica-de-privacidad" element={<PoliticaPrivacidad />} />
        <Route path="/preferencias" element={<PreferenciasTurista />} />
        <Route path="/nuevo-servicio" element={<NuevoServicio />} />
        <Route path="/favoritos" element={<Favoritos />} />
        <Route path="/mis-reservas" element={<MisReservas />} />
        <Route path="/red-sierra-bosque" element={<RedSierraBosque />} />
        <Route path="/rutas-artesanales" element={<RutasArtesanales />} />
        <Route path="/colectivo-manglar" element={<ColectivoManglar />} />
        <Route path="/itinerario/:id" element={<DetalleItinerario />} />
        <Route path="/itinerario" element={<DetalleItinerario />} />
        <Route path="/sabores-tierra" element={<SaboresTierra />} />
        <Route path="/admin" element={<DashboardAdmin />} />

        <Route path="/mis-mensajes" element={<MisMensajes />} />
        {/* Ruta del chat actualizada para recibir el ID o nombre del locatario */}
        <Route path="/chat/:idLocatario" element={<Chat />} />
      </Routes>

      <PiePagina />
    </BrowserRouter>
  );
}