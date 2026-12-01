import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutGrid,
  MapPinned,
  CalendarCheck,
  MessageCircle,
  Plus,
  Compass,
  LogOut,
  MapPin,
  Users,
  Pencil,
  Trash2,
  AlertTriangle,
  Check,
  X,
  Leaf,
  Heart,
  Star,
} from 'lucide-react';
import '../styles/DashboardLocatario.css';
import { ETIQUETAS_TODAS as PREFERENCIAS_DISPONIBLES } from '../utils/etiquetasPreferencias';
import EstrellasReputacion from './EstrellasReputacion';
import SelectorMapa from './SelectorMapa';

const CATEGORIAS_SERVICIO = [
  'Hospedaje',
  'Taller Artesanal',
  'Recorrido Guiado',
  'Gastronomía',
  'Aventura',
];

// Secciones de la barra lateral. La sección activa vive en la URL (#servicios, #reservas...)
// para que al volver desde el chat se regrese al mismo lugar.
const SECCIONES = [
  { id: 'resumen', etiqueta: 'Resumen', Icono: LayoutGrid },
  { id: 'servicios', etiqueta: 'Mis servicios', Icono: MapPinned },
  { id: 'favoritos', etiqueta: 'Favoritos', Icono: Heart },
  { id: 'reservas', etiqueta: 'Reservas', Icono: CalendarCheck },
  { id: 'mensajes', etiqueta: 'Mensajes', Icono: MessageCircle },
];

// Centro de México (CDMX): punto de partida del mapa cuando un servicio aún no tiene ubicación
const COORD_DEFECTO = { lat: 19.4326, lng: -99.1332 };

const normalizarTexto = (txt = '') =>
  String(txt)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

const parsearEtiquetasServicio = (rawEtiquetas) => {
  if (Array.isArray(rawEtiquetas)) return rawEtiquetas;
  if (!rawEtiquetas) return [];
  if (typeof rawEtiquetas === 'string') {
    try {
      const parsed = JSON.parse(rawEtiquetas);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return rawEtiquetas
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return [];
};

// Number(null) vale 0, así que se valida aparte para no mandar el mapa al punto (0, 0)
const aNumeroValido = (valor) => {
  if (valor === null || valor === undefined || valor === '') return null;
  const n = Number(valor);
  return Number.isFinite(n) ? n : null;
};

const obtenerIconoCategoria = (categoria = '') => {
  const cat = categoria.toLowerCase();
  if (cat.includes('hospedaje') || cat.includes('cabaña')) return '🏡';
  if (cat.includes('taller') || cat.includes('artesan')) return '🏺';
  if (
    cat.includes('recorrido') ||
    cat.includes('guia') ||
    cat.includes('aventura')
  )
    return '🌿';
  if (cat.includes('gastronom')) return '🍲';
  return '✨';
};

const obtenerTonoCategoria = (categoria = '') => {
  const cat = normalizarTexto(categoria);
  if (cat.includes('hospedaje') || cat.includes('cabana')) return 'hospedaje';
  if (cat.includes('taller') || cat.includes('artesan')) return 'taller';
  if (cat.includes('gastronom')) return 'gastronomia';
  if (
    cat.includes('recorrido') ||
    cat.includes('guia') ||
    cat.includes('aventura')
  )
    return 'aventura';
  return 'otro';
};

const claseEstadoServicio = (estado = 'Activo') => {
  if (estado === 'En mantenimiento') return 'loc-pill--alerta';
  if (estado === 'Desactivado') return 'loc-pill--off';
  return 'loc-pill--ok';
};

const claseEstadoReserva = (estado = '') => {
  if (estado === 'Confirmada') return 'loc-pill--ok';
  if (estado === 'Cancelada') return 'loc-pill--off';
  return 'loc-pill--alerta';
};

// Calificación mostrable: solo si el servicio ya tiene reseñas
const calificacionDe = (srv) => {
  const resenas = Number(srv?.total_resenas ?? 0);
  if (resenas > 0 && srv?.calificacion_promedio != null) {
    return { valor: Number(srv.calificacion_promedio), resenas };
  }
  return { valor: null, resenas };
};

const reservaPendiente = (r) =>
  r.estado !== 'Confirmada' && r.estado !== 'Cancelada';

const formatearMonto = (n) =>
  Number(n || 0).toLocaleString('es-MX', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const DashboardLocatario = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const hashActual = (location.hash || '').replace('#', '');
  const seccion = SECCIONES.some((s) => s.id === hashActual)
    ? hashActual
    : 'resumen';

  const irASeccion = (id) => {
    navigate({ pathname: '/locatario', hash: `#${id}` }, { replace: true });
    window.scrollTo({ top: 0 });
  };

  const [usuario, setUsuario] = useState({
  id_usuario: null,
  nombre: 'Locatario',
  reputacion: 0,
});

  const [conversaciones, setConversaciones] = useState([]);
  const [reservas, setReservas] = useState([]);
  const [servicioAEliminar, setServicioAEliminar] = useState(null);
  const [eliminandoServicio, setEliminandoServicio] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState('');
  const [cargandoReservas, setCargandoReservas] = useState(true);
  const [servicios, setServicios] = useState([]);
  const [cargandoServicios, setCargandoServicios] = useState(true);
  const [errorServicios, setErrorServicios] = useState('');

  // Favoritos: servicios que el locatario guardó con el corazón
  const [favoritos, setFavoritos] = useState([]);
  const [cargandoFavoritos, setCargandoFavoritos] = useState(true);
  const [errorFavoritos, setErrorFavoritos] = useState('');
  const [quitandoFavorito, setQuitandoFavorito] = useState(null);
  // Criterio del ranking de mis servicios: 'reservas' | 'calificacion'
  const [criterioRanking, setCriterioRanking] = useState('reservas');

  // Estados del modal de edición completa del servicio
  const [servicioEditando, setServicioEditando] = useState(null);
  const [nombreEdit, setNombreEdit] = useState('');
  const [categoriaEdit, setCategoriaEdit] = useState('Hospedaje');
  const [precioEdit, setPrecioEdit] = useState('');
  const [limiteCargaEdit, setLimiteCargaEdit] = useState('15');
  const [descripcionEdit, setDescripcionEdit] = useState('');
  const [estadoEdit, setEstadoEdit] = useState('Activo');
  const [etiquetasEdit, setEtiquetasEdit] = useState([]);
  const [busquedaEtiquetaEdit, setBusquedaEtiquetaEdit] = useState('');
  const [archivoImagenEdit, setArchivoImagenEdit] = useState(null);
  const [previewImagenEdit, setPreviewImagenEdit] = useState('');
  const [guardandoEdicion, setGuardandoEdicion] = useState(false);
  const [errorEdicion, setErrorEdicion] = useState('');

  // Ubicación del servicio en edición.
  // "modificada" evita sobrescribir la ubicación guardada si la persona no toca el mapa.
  const [ubicacionEdit, setUbicacionEdit] = useState({
    ubicacion: '',
    latitud: COORD_DEFECTO.lat,
    longitud: COORD_DEFECTO.lng,
    tienePrevia: false,
    modificada: false,
  });

  useEffect(() => {
  const sesionGuardada = localStorage.getItem('usuario');
  if (!sesionGuardada) return;

  try {
    const parsed = JSON.parse(sesionGuardada);
    const datos = parsed?.usuario || parsed;
    if (!datos || !datos.nombre) return;

    const idUsuario = datos.id_usuario || datos.id;
    const repLocal =
      datos.reputacion !== undefined && datos.reputacion !== null
        ? Number(datos.reputacion)
        : 0;

    setUsuario((prev) => ({
      ...prev,
      ...datos,
      id_usuario: idUsuario || prev.id_usuario,
      reputacion: repLocal,
    }));

    // Consultar al backend para tener siempre la reputación real actualizada
    if (idUsuario) {
      fetch(`/api/usuarios/${idUsuario}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((perfil) => {
          if (!perfil) return;
          const repBackend =
            perfil.reputacion !== undefined && perfil.reputacion !== null
              ? Number(perfil.reputacion)
              : 0;

          setUsuario((prev) => ({
            ...prev,
            ...perfil,
            id_usuario: idUsuario,
            reputacion: repBackend,
          }));

          const actualizado = parsed?.usuario
            ? { ...parsed, usuario: { ...datos, ...perfil, reputacion: repBackend } }
            : { ...datos, ...perfil, reputacion: repBackend };
          localStorage.setItem('usuario', JSON.stringify(actualizado));
        })
        .catch(() => {});
    }
  } catch (e) {
    console.error('Error leyendo sesión del locatario:', e);
  }
}, []);

  useEffect(() => {
    const idLocatario =
      usuario?.id_usuario || usuario?.usuario?.id_usuario || usuario?.id;
    if (!idLocatario) return;

    const cargarServicios = async () => {
      setCargandoServicios(true);
      setErrorServicios('');

      try {
        const res = await fetch(`/api/servicios?id_locatario=${idLocatario}`);
        if (!res.ok) {
          throw new Error('No se pudieron cargar los servicios.');
        }
        const data = await res.json();
        const lista = Array.isArray(data) ? data : data.servicios || [];
        setServicios(lista);

        fetch(`/api/chat/locatario/${idLocatario}`)
          .then((r) => (r.ok ? r.json() : []))
          .then((chats) => setConversaciones(Array.isArray(chats) ? chats : []))
          .catch(() => setConversaciones([]));
      } catch (err) {
        console.warn('Error al cargar servicios:', err);
        setErrorServicios(
          'No se pudieron cargar los servicios desde la base de datos.'
        );
        setServicios([]);
      } finally {
        setCargandoServicios(false);
      }
    };

    cargarServicios();
  }, [usuario]);

  const solicitarEliminarServicio = (srv) => {
    setErrorEliminar('');
    setServicioAEliminar(srv);
  };

  const cancelarEliminarServicio = () => {
    if (eliminandoServicio) return;
    setServicioAEliminar(null);
    setErrorEliminar('');
  };

  const confirmarEliminarServicio = async () => {
    if (!servicioAEliminar || eliminandoServicio) return;
    const idSrv = servicioAEliminar.id_servicio || servicioAEliminar.id;
    if (!idSrv) return;

    setEliminandoServicio(true);
    setErrorEliminar('');
    try {
      const idLoc =
        usuario?.id_usuario || usuario?.usuario?.id_usuario || usuario?.id || '';
      const res = await fetch(
        `/api/servicios/${idSrv}?id_locatario=${encodeURIComponent(idLoc)}`,
        { method: 'DELETE' }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorEliminar(data.error || 'No se pudo eliminar el servicio.');
        return;
      }

      setServicios((prev) =>
        prev.filter((item) => (item.id_servicio || item.id) !== idSrv)
      );
      setReservas((prev) =>
        prev.filter((r) => Number(r.id_servicio) !== Number(idSrv))
      );
      if (
        servicioEditando &&
        (servicioEditando.id_servicio || servicioEditando.id) === idSrv
      ) {
        setServicioEditando(null);
      }
      setServicioAEliminar(null);
    } catch (err) {
      console.error('Error al eliminar servicio:', err);
      setErrorEliminar('Error de conexión al intentar eliminar el servicio.');
    } finally {
      setEliminandoServicio(false);
    }
  };

  const cambiarEstadoReserva = async (idReserva, nuevoEstado) => {
    try {
      const res = await fetch(`/api/reservas/${idReserva}/estado`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevoEstado }),
      });
      if (!res.ok) return;
      setReservas((prev) =>
        prev.map((r) =>
          r.id_reserva === idReserva ? { ...r, estado: nuevoEstado } : r
        )
      );
    } catch (err) {
      console.error('Error actualizando reserva:', err);
    }
  };

  useEffect(() => {
    const idLoc =
      usuario?.id_usuario || usuario?.usuario?.id_usuario || usuario?.id;
    if (!idLoc) return;
    setCargandoReservas(true);
    fetch(`/api/reservas/locatario/${idLoc}`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setReservas(Array.isArray(data) ? data : []))
      .catch(() => setReservas([]))
      .finally(() => setCargandoReservas(false));
  }, [usuario]);

  const idUsuarioActual = usuario?.id_usuario || usuario?.id;

  useEffect(() => {
    if (!idUsuarioActual) return;
    let activo = true;
    setCargandoFavoritos(true);
    setErrorFavoritos('');

    fetch(`/api/servicios/favoritos/${idUsuarioActual}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (!activo) return;
        setFavoritos(Array.isArray(data) ? data : data.favoritos || []);
      })
      .catch(() => {
        if (activo) {
          setFavoritos([]);
          setErrorFavoritos('No se pudieron cargar tus favoritos. Intenta de nuevo en un momento.');
        }
      })
      .finally(() => {
        if (activo) setCargandoFavoritos(false);
      });

    return () => {
      activo = false;
    };
  }, [idUsuarioActual]);

  // El endpoint alterna el corazón: como la lista solo muestra favoritos, aquí siempre se quita.
  const quitarFavorito = async (idServicio) => {
    if (!idUsuarioActual || quitandoFavorito) return;
    setQuitandoFavorito(idServicio);
    setErrorFavoritos('');

    try {
      const res = await fetch(`/api/servicios/${idServicio}/favorito`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_usuario: idUsuarioActual }),
      });
      if (!res.ok) throw new Error('No se pudo quitar el favorito.');
      const data = await res.json().catch(() => ({}));

      setFavoritos((prev) =>
        prev.filter((s) => Number(s.id_servicio || s.id) !== Number(idServicio))
      );

      // Mantiene sincronizada la lista de favoritos guardada en la sesión
      if (Array.isArray(data.favoritos)) {
        try {
          const raw = JSON.parse(localStorage.getItem('usuario') || 'null');
          const datos = raw?.usuario || raw;
          if (datos) {
            localStorage.setItem(
              'usuario',
              JSON.stringify({ ...datos, favoritos: data.favoritos })
            );
          }
        } catch (e) {
          console.warn('No se pudo actualizar la sesión local:', e);
        }
      }
    } catch (err) {
      setErrorFavoritos(err.message || 'No se pudo quitar el favorito.');
    } finally {
      setQuitandoFavorito(null);
    }
  };

  const cerrarSesion = () => {
    localStorage.removeItem('usuario');
    localStorage.removeItem('token');
    navigate('/');
  };

  const abrirChat = (idTurista, nombreTurista) => {
    navigate(
      `/chat/${usuario.id_usuario}?turista=${idTurista}&nombre=${encodeURIComponent(
        nombreTurista || ''
      )}`
    );
  };

  /* ---------- Edición de servicio ---------- */

  const abrirModalEdicion = (srv) => {
    setServicioEditando(srv);
    setNombreEdit(srv.nombre || srv.titulo || '');
    setCategoriaEdit(srv.categoria || 'Hospedaje');
    setPrecioEdit(
      srv.precio !== undefined && srv.precio !== null ? String(srv.precio) : ''
    );
    setLimiteCargaEdit(
      srv.limite_carga !== undefined && srv.limite_carga !== null
        ? String(srv.limite_carga)
        : '15'
    );
    setDescripcionEdit(srv.descripcion || '');
    const estRaw = String(srv.estado || 'Activo').trim().toLowerCase();
    setEstadoEdit(
      estRaw === 'en mantenimiento' || estRaw === 'mantenimiento'
        ? 'En mantenimiento'
        : estRaw === 'desactivado' || estRaw === 'pausado'
        ? 'Desactivado'
        : 'Activo'
    );
    setEtiquetasEdit(parsearEtiquetasServicio(srv.etiquetas));
    setBusquedaEtiquetaEdit('');
    setArchivoImagenEdit(null);
    setPreviewImagenEdit(srv.imagen || '');
    setErrorEdicion('');

    const latPrevia = aNumeroValido(srv.latitud);
    const lngPrevia = aNumeroValido(srv.longitud);
    setUbicacionEdit({
      ubicacion: srv.ubicacion || '',
      latitud: latPrevia ?? COORD_DEFECTO.lat,
      longitud: lngPrevia ?? COORD_DEFECTO.lng,
      tienePrevia: latPrevia !== null && lngPrevia !== null,
      modificada: false,
    });
  };

  const cerrarModalEdicion = () => {
    if (previewImagenEdit && previewImagenEdit.startsWith('blob:')) {
      URL.revokeObjectURL(previewImagenEdit);
    }
    setServicioEditando(null);
    setArchivoImagenEdit(null);
    setPreviewImagenEdit('');
    setErrorEdicion('');
  };

  const manejarCambioUbicacion = ({ ubicacion, latitud, longitud }) => {
    setUbicacionEdit((prev) => ({
      ...prev,
      ubicacion,
      latitud,
      longitud,
      modificada: true,
    }));
  };

  const manejarImagenEdicion = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorEdicion(
        'Selecciona un archivo de imagen válido (JPG, PNG o WEBP).'
      );
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorEdicion('La imagen no debe superar los 5 MB.');
      return;
    }

    if (previewImagenEdit && previewImagenEdit.startsWith('blob:')) {
      URL.revokeObjectURL(previewImagenEdit);
    }

    setErrorEdicion('');
    setArchivoImagenEdit(file);
    setPreviewImagenEdit(URL.createObjectURL(file));
  };

  const opcionesEtiquetaFiltradas = useMemo(() => {
    const q = normalizarTexto(busquedaEtiquetaEdit);
    return PREFERENCIAS_DISPONIBLES.filter((item) => {
      const valorCompleto = `${item.emoji} ${item.etiqueta}`;
      if (etiquetasEdit.includes(valorCompleto)) return false;
      if (!q) return true;
      return (
        normalizarTexto(item.etiqueta).includes(q) ||
        normalizarTexto(item.id).includes(q) ||
        normalizarTexto(item.nivel).includes(q) ||
        (item.palabrasClave || []).some((kw) => normalizarTexto(kw).includes(q))
      );
    });
  }, [busquedaEtiquetaEdit, etiquetasEdit]);

  const agregarEtiquetaEdicion = (valorCompleto) => {
    if (!etiquetasEdit.includes(valorCompleto)) {
      setEtiquetasEdit((prev) => [...prev, valorCompleto]);
    }
    setBusquedaEtiquetaEdit('');
  };

  const quitarEtiquetaEdicion = (valorCompleto) => {
    setEtiquetasEdit((prev) => prev.filter((tag) => tag !== valorCompleto));
  };

  const guardarCambiosServicio = async (e) => {
    e.preventDefault();
    if (!servicioEditando) return;

    const idSrv = servicioEditando.id_servicio || servicioEditando.id;
    setGuardandoEdicion(true);
    setErrorEdicion('');

    try {
      const formData = new FormData();
      formData.append('nombre', nombreEdit.trim());
      formData.append('categoria', categoriaEdit.trim());
      formData.append('precio', String(Number(precioEdit)));
      formData.append(
        'limite_carga',
        String(limiteCargaEdit === '' ? 15 : Number(limiteCargaEdit))
      );
      formData.append('estado', estadoEdit);
      formData.append('descripcion', descripcionEdit.trim());
      formData.append('etiquetas', JSON.stringify(etiquetasEdit));

      // Solo se envía la ubicación si la persona la cambió en el mapa
      if (ubicacionEdit.modificada) {
        formData.append('ubicacion', ubicacionEdit.ubicacion || '');
        formData.append('latitud', String(ubicacionEdit.latitud));
        formData.append('longitud', String(ubicacionEdit.longitud));
      }

      if (archivoImagenEdit) {
        formData.append('imagen', archivoImagenEdit);
      }

      const res = await fetch(`/api/servicios/${idSrv}`, {
        method: 'PUT',
        body: formData,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data.error || 'No se pudieron guardar los cambios del servicio.'
        );
      }

      const actualizado = data.servicio || {
        ...servicioEditando,
        nombre: nombreEdit.trim(),
        categoria: categoriaEdit.trim(),
        precio: Number(precioEdit),
        limite_carga: limiteCargaEdit === '' ? 15 : Number(limiteCargaEdit),
        descripcion: descripcionEdit.trim(),
        estado: estadoEdit,
        etiquetas: etiquetasEdit,
        imagen: previewImagenEdit || servicioEditando.imagen,
        ...(ubicacionEdit.modificada
          ? {
              ubicacion: ubicacionEdit.ubicacion,
              latitud: ubicacionEdit.latitud,
              longitud: ubicacionEdit.longitud,
            }
          : {}),
      };

      setServicios((prev) =>
        prev.map((s) => ((s.id_servicio || s.id) === idSrv ? actualizado : s))
      );
      cerrarModalEdicion();
    } catch (err) {
      setErrorEdicion(err.message || 'Error al actualizar el servicio.');
    } finally {
      setGuardandoEdicion(false);
    }
  };

  const categoriasDisponiblesModal = useMemo(() => {
    if (categoriaEdit && !CATEGORIAS_SERVICIO.includes(categoriaEdit)) {
      return [categoriaEdit, ...CATEGORIAS_SERVICIO];
    }
    return CATEGORIAS_SERVICIO;
  }, [categoriaEdit]);

  /* ---------- Datos derivados ---------- */

  const reservasPendientes = useMemo(
    () => reservas.filter(reservaPendiente),
    [reservas]
  );
  const serviciosActivos = useMemo(
    () => servicios.filter((s) => (s.estado || 'Activo') === 'Activo').length,
    [servicios]
  );
  const montoConfirmado = useMemo(
    () =>
      reservas
        .filter((r) => r.estado === 'Confirmada')
        .reduce((acc, r) => acc + Number(r.monto_total || 0), 0),
    [reservas]
  );

  // Mis servicios ordenados por lo que más piden los turistas o por mejor puntuación.
  // Las reservas canceladas no cuentan. Si la reserva trae id_servicio se usa ese dato;
  // si no, se compara por nombre del servicio.
  const rankingServicios = useMemo(() => {
    const vigentes = reservas.filter((r) => r.estado !== 'Cancelada');

    const lista = servicios.map((srv) => {
      const id = srv.id_servicio || srv.id;
      const totalReservas = vigentes.filter((r) =>
        r.id_servicio !== undefined && r.id_servicio !== null
          ? Number(r.id_servicio) === Number(id)
          : r.servicio_nombre === srv.nombre
      ).length;
      const { valor, resenas } = calificacionDe(srv);
      return { srv, id, totalReservas, calificacion: valor, resenas };
    });

    lista.sort((a, b) => {
      if (criterioRanking === 'calificacion') {
        return (
          (b.calificacion ?? -1) - (a.calificacion ?? -1) ||
          b.resenas - a.resenas ||
          b.totalReservas - a.totalReservas
        );
      }
      return (
        b.totalReservas - a.totalReservas ||
        (b.calificacion ?? -1) - (a.calificacion ?? -1)
      );
    });

    return lista.slice(0, 5);
  }, [servicios, reservas, criterioRanking]);

  const primerNombre =
    String(usuario.nombre || 'Locatario').trim().split(' ')[0] || 'Locatario';
  const inicial = primerNombre.charAt(0).toUpperCase();

  const insignias = {
    reservas: reservasPendientes.length,
    mensajes: conversaciones.length,
  };

  /* ---------- Piezas de interfaz ---------- */

  const renderReserva = (r) => (
    <article key={r.id_reserva} className="loc-item">
      <div className="loc-item-cabecera">
        <span className={`loc-pill ${claseEstadoReserva(r.estado)}`}>
          {r.estado}
        </span>
        <span className="loc-item-fecha">
          {r.fecha_actividad
            ? new Date(r.fecha_actividad).toLocaleDateString('es-MX')
            : 'Sin fecha'}
        </span>
      </div>
      <h3>{r.nombre_turista}</h3>
      <p className="loc-item-texto">
        <strong>{r.servicio_nombre}</strong>
      </p>
      <p className="loc-item-monto">${formatearMonto(r.monto_total)} MXN</p>
      <div className="loc-item-acciones">
        {r.estado !== 'Confirmada' && (
          <button
            type="button"
            className="loc-btn loc-btn--primario loc-btn--chico"
            onClick={() => cambiarEstadoReserva(r.id_reserva, 'Confirmada')}
          >
            <Check size={14} aria-hidden="true" /> Confirmar
          </button>
        )}
        {r.estado !== 'Cancelada' && (
          <button
            type="button"
            className="loc-btn loc-btn--peligro loc-btn--chico"
            onClick={() => cambiarEstadoReserva(r.id_reserva, 'Cancelada')}
          >
            <X size={14} aria-hidden="true" /> Cancelar
          </button>
        )}
        <button
          type="button"
          className="loc-btn loc-btn--suave loc-btn--chico"
          onClick={() => abrirChat(r.id_usuario, r.nombre_turista)}
        >
          <MessageCircle size={14} aria-hidden="true" /> Chat
        </button>
      </div>
    </article>
  );

  const renderConversacion = (conv) => (
    <article key={conv.id_turista} className="loc-item">
      <div className="loc-item-cabecera">
        <h3 className="loc-item-titulo-inline">{conv.nombre_turista}</h3>
        <span className="loc-item-fecha">
          {conv.fecha
            ? new Date(conv.fecha).toLocaleDateString('es-MX')
            : 'Nuevo'}
        </span>
      </div>
      <p className="loc-item-cita">“{conv.ultimo_mensaje}”</p>
      <div className="loc-item-acciones">
        <button
          type="button"
          className="loc-btn loc-btn--suave loc-btn--chico"
          onClick={() => abrirChat(conv.id_turista, conv.nombre_turista)}
        >
          <MessageCircle size={14} aria-hidden="true" /> Abrir chat
        </button>
      </div>
    </article>
  );

  const renderServicio = (srv) => {
    const idKey = srv.id_servicio || srv.id;
    const limite = srv.limite_carga ?? 15;
    const estadoActual = srv.estado || 'Activo';
    const etiquetasActuales = parsearEtiquetasServicio(srv.etiquetas);
    const etiquetasVisibles = etiquetasActuales.slice(0, 3);
    const etiquetasExtra = etiquetasActuales.length - etiquetasVisibles.length;

    return (
      <article key={idKey} className="loc-card">
        <div
          className={`loc-card-portada loc-tono-${obtenerTonoCategoria(
            srv.categoria
          )}`}
        >
          <span className="loc-card-emoji" aria-hidden="true">
            {obtenerIconoCategoria(srv.categoria)}
          </span>
          {srv.imagen && (
            <img
              src={srv.imagen}
              alt={`Fotografía de ${srv.nombre}`}
              loading="lazy"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          )}
          <span
            className={`loc-pill loc-pill--sobre ${claseEstadoServicio(
              estadoActual
            )}`}
          >
            {estadoActual}
          </span>
        </div>

        <div className="loc-card-cuerpo">
          <span className="loc-card-categoria">{srv.categoria}</span>
          <h3>{srv.nombre}</h3>
          <p className="loc-card-descripcion">{srv.descripcion}</p>

          <p
            className={`loc-card-ubicacion ${
              srv.ubicacion ? '' : 'loc-card-ubicacion--vacia'
            }`}
          >
            <MapPin size={14} aria-hidden="true" />
            <span>{srv.ubicacion || 'Sin ubicación en el mapa'}</span>
          </p>

          {etiquetasActuales.length > 0 && (
            <div className="loc-card-tags">
              {etiquetasVisibles.map((tag) => (
                <span key={tag} className="chip-tag-locatario">
                  {tag}
                </span>
              ))}
              {etiquetasExtra > 0 && (
                <span className="chip-tag-locatario chip-tag-mas">
                  +{etiquetasExtra}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="loc-card-pie">
          <div>
            <strong className="loc-card-precio">
              ${formatearMonto(srv.precio)} MXN
            </strong>
            <span className="loc-card-cupo">Hasta {limite} personas</span>
          </div>
          <div className="loc-card-acciones">
            <button
              type="button"
              className="loc-btn loc-btn--contorno loc-btn--chico"
              onClick={() => abrirModalEdicion(srv)}
            >
              <Pencil size={14} aria-hidden="true" /> Editar
            </button>
            <button
              type="button"
              className="loc-btn loc-btn--peligro loc-btn--chico"
              onClick={() => solicitarEliminarServicio(srv)}
              aria-label={`Eliminar ${srv.nombre}`}
            >
              <Trash2 size={14} aria-hidden="true" /> Eliminar
            </button>
          </div>
        </div>
      </article>
    );
  };

  const renderListaReservas = (lista, vacio) => {
    if (cargandoReservas) {
      return <p className="loc-muted">Cargando reservas...</p>;
    }
    if (lista.length === 0) {
      return <p className="loc-muted">{vacio}</p>;
    }
    return <div className="loc-lista">{lista.map(renderReserva)}</div>;
  };

  const renderFavorito = (srv) => {
    const idSrv = srv.id_servicio || srv.id;
    const { valor, resenas } = calificacionDe(srv);

    return (
      <li key={idSrv} className="fav-card">
        <div className="fav-portada">
          <span className="fav-emoji" aria-hidden="true">
            {obtenerIconoCategoria(srv.categoria)}
          </span>
          {srv.imagen && (
            <img
              src={srv.imagen}
              alt=""
              loading="lazy"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          )}
          <span className="fav-categoria">{srv.categoria}</span>
          <button
            type="button"
            className="fav-corazon"
            disabled={quitandoFavorito === idSrv}
            onClick={() => quitarFavorito(idSrv)}
            aria-label={`Quitar ${srv.nombre} de favoritos`}
            title="Quitar de favoritos"
          >
            <Heart size={19} fill="currentColor" aria-hidden="true" />
          </button>
        </div>

        <div className="fav-cuerpo">
          <button
            type="button"
            className="fav-titulo"
            onClick={() => navigate(`/servicio/${idSrv}`)}
          >
            {srv.nombre}
          </button>
          {srv.ubicacion && (
            <p className="fav-ubicacion">
              <MapPin size={13} aria-hidden="true" />
              <span>{srv.ubicacion}</span>
            </p>
          )}
          <div className="fav-pie">
            <strong className="fav-precio">${formatearMonto(srv.precio)} MXN</strong>
            <span className={`fav-calif ${valor === null ? 'fav-calif--vacia' : ''}`}>
              <Star size={13} fill="currentColor" aria-hidden="true" />
              {valor !== null ? `${valor.toFixed(1)} (${resenas})` : 'Sin calificaciones'}
            </span>
          </div>
        </div>
      </li>
    );
  };

  const renderRanking = (item, indice) => {
    const { srv, id, totalReservas, calificacion, resenas } = item;
    const maxReservas = Math.max(1, ...rankingServicios.map((x) => x.totalReservas));
    const porCalificacion = criterioRanking === 'calificacion';
    const proporcion = porCalificacion
      ? (calificacion ?? 0) / 5
      : totalReservas / maxReservas;

    return (
      <li
        key={id}
        className={`fav-puesto ${indice === 0 ? 'fav-puesto--primero' : ''}`}
      >
        <span className="fav-posicion" aria-label={`Puesto ${indice + 1}`}>
          {indice + 1}
        </span>
        <div className="fav-puesto-info">
          <button
            type="button"
            className="fav-titulo fav-titulo--claro"
            onClick={() => navigate(`/servicio/${id}`)}
          >
            {srv.nombre}
          </button>
          <div className="fav-barra" aria-hidden="true">
            <i style={{ width: `${Math.round(proporcion * 100)}%` }} />
          </div>
          <div className="fav-puesto-datos">
            <span>
              {totalReservas === 1 ? '1 reserva' : `${totalReservas} reservas`}
            </span>
            <span className="fav-calif fav-calif--neon">
              <Star size={13} fill="currentColor" aria-hidden="true" />
              {calificacion !== null
                ? `${calificacion.toFixed(1)} (${resenas})`
                : 'Sin calificaciones'}
            </span>
          </div>
        </div>
      </li>
    );
  };

  /* ---------- Render ---------- */

  return (
    <div className="loc-shell">
      <aside className="loc-sidebar">
        <div className="loc-marca">
          <span className="loc-marca-icono" aria-hidden="true">
            <Leaf size={20} />
          </span>
          <div>
            <strong>Mexico Recomienda</strong>
            <small>Panel de locatario</small>
          </div>
        </div>

        <nav className="loc-nav" aria-label="Secciones del panel">
          {SECCIONES.map(({ id, etiqueta, Icono }) => {
            const activa = seccion === id;
            const cuenta = insignias[id];
            return (
              <button
                key={id}
                type="button"
                className={`loc-nav-item ${activa ? 'loc-nav-item--activa' : ''}`}
                aria-current={activa ? 'page' : undefined}
                onClick={() => irASeccion(id)}
              >
                <Icono size={18} aria-hidden="true" />
                <span>{etiqueta}</span>
                {cuenta > 0 && <span className="loc-nav-cuenta">{cuenta}</span>}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          className="loc-publicar"
          onClick={() => navigate('/nuevo-servicio')}
        >
          <Plus size={18} aria-hidden="true" />
          Publicar servicio
        </button>

        <div className="loc-pie-sidebar">
          <div className="loc-usuario">
            <span className="loc-avatar" aria-hidden="true">
              {inicial}
            </span>
            <div>
              <strong>{usuario.nombre}</strong>
              <small>Locatario</small>
            </div>
          </div>

          <button
            type="button"
            className="loc-enlace"
            onClick={() => navigate('/inicio')}
          >
            <Compass size={16} aria-hidden="true" />
            Ver sitio de turistas
          </button>
          <button type="button" className="loc-enlace" onClick={cerrarSesion}>
            <LogOut size={16} aria-hidden="true" />
            Salir
          </button>
        </div>
      </aside>

      <main className="loc-main">
        {seccion === 'resumen' && (
          <>
            <header className="loc-encabezado">
              <div>
                <h1>Hola, {primerNombre}</h1>
                <p>Así van tus servicios hoy.</p>
              </div>
              <EstrellasReputacion
                puntaje={servicios.length > 0 ? usuario.reputacion : 0}
              />
            </header>

            <div className="loc-cifras">
              <div className="loc-cifra">
                <strong>{serviciosActivos}</strong>
                <span>Servicios activos</span>
              </div>
              <div className="loc-cifra">
                <strong>{reservasPendientes.length}</strong>
                <span>Reservas por atender</span>
              </div>
              <div className="loc-cifra">
                <strong>{conversaciones.length}</strong>
                <span>Conversaciones</span>
              </div>
              <div className="loc-cifra">
                <strong>${formatearMonto(montoConfirmado)}</strong>
                <span>En reservas confirmadas</span>
              </div>
            </div>

            <div className="loc-dos-col">
              <section className="loc-panel">
                <div className="loc-panel-cabecera">
                  <h2>Reservas por atender</h2>
                  <button
                    type="button"
                    className="loc-link"
                    onClick={() => irASeccion('reservas')}
                  >
                    Ver todas
                  </button>
                </div>
                {renderListaReservas(
                  reservasPendientes.slice(0, 3),
                  'No tienes reservas pendientes. Cuando un turista reserve, aparecerá aquí.'
                )}
              </section>

              <section className="loc-panel">
                <div className="loc-panel-cabecera">
                  <h2>Mensajes recientes</h2>
                  <button
                    type="button"
                    className="loc-link"
                    onClick={() => irASeccion('mensajes')}
                  >
                    Ver todos
                  </button>
                </div>
                {conversaciones.length === 0 ? (
                  <p className="loc-muted">
                    Aún no tienes mensajes. Los turistas te escribirán desde la
                    página de tus servicios.
                  </p>
                ) : (
                  <div className="loc-lista">
                    {conversaciones.slice(0, 3).map(renderConversacion)}
                  </div>
                )}
              </section>
            </div>
          </>
        )}

        {seccion === 'servicios' && (
          <>
            <header className="loc-encabezado">
              <div>
                <h1>Mis servicios</h1>
                <p>
                  {servicios.length === 1
                    ? '1 servicio publicado.'
                    : `${servicios.length} servicios publicados.`}{' '}
                  Edita precios, fotos y ubicación cuando lo necesites.
                </p>
              </div>
            </header>

            {cargandoServicios && (
              <p className="loc-muted">Cargando servicios registrados...</p>
            )}

            {!cargandoServicios && errorServicios && (
              <p className="loc-error">{errorServicios}</p>
            )}

            {!cargandoServicios && !errorServicios && servicios.length === 0 && (
              <div className="loc-vacio">
                <h2>Publica tu primer servicio</h2>
                <p>
                  Cuéntales a los turistas qué ofreces, cuánto cuesta y dónde
                  encontrarte en el mapa.
                </p>
                <button
                  type="button"
                  className="loc-btn loc-btn--naranja"
                  onClick={() => navigate('/nuevo-servicio')}
                >
                  <Plus size={16} aria-hidden="true" /> Publicar servicio
                </button>
              </div>
            )}

            {!cargandoServicios && servicios.length > 0 && (
              <div className="loc-grid-servicios">
                {servicios.map(renderServicio)}
              </div>
            )}
          </>
        )}

        {seccion === 'favoritos' && (
          <>
            <header className="loc-encabezado">
              <div>
                <h1>Favoritos</h1>
                <p>
                  Los servicios que guardaste y los tuyos que más buscan los
                  turistas.
                </p>
              </div>
            </header>

            <div className="loc-favoritos">
              <section className="loc-panel fav-guardados" aria-labelledby="fav-guardados">
                <div className="loc-panel-cabecera">
                  <h2 id="fav-guardados" className="fav-titulo-panel">
                    <span className="fav-icono-titulo" aria-hidden="true">
                      <Heart size={16} fill="currentColor" />
                    </span>
                    Guardados por ti
                  </h2>
                  <span className="fav-contador">{favoritos.length}</span>
                </div>

                {errorFavoritos && <p className="loc-error">{errorFavoritos}</p>}

                {cargandoFavoritos ? (
                  <p className="loc-muted">Cargando tus favoritos...</p>
                ) : favoritos.length === 0 && !errorFavoritos ? (
                  <div className="fav-vacio">
                    <span className="fav-vacio-icono" aria-hidden="true">
                      <Heart size={26} />
                    </span>
                    <p className="loc-muted">
                      Aún no guardas ningún servicio. Toca el corazón en la
                      página de un servicio para verlo aquí.
                    </p>
                    <button
                      type="button"
                      className="loc-btn loc-btn--primario loc-btn--chico"
                      onClick={() => navigate('/inicio')}
                    >
                      <Compass size={14} aria-hidden="true" /> Explorar servicios
                    </button>
                  </div>
                ) : (
                  <ul className="fav-lista">{favoritos.map(renderFavorito)}</ul>
                )}
              </section>

              <section className="loc-panel fav-top" aria-labelledby="fav-frecuentados">
                <div className="loc-panel-cabecera">
                  <h2 id="fav-frecuentados">Lo que más buscan los turistas</h2>
                  <Star size={20} className="fav-top-estrella" fill="currentColor" aria-hidden="true" />
                </div>

                <div className="fav-selector" role="group" aria-label="Ordenar mis servicios por">
                  <button
                    type="button"
                    aria-pressed={criterioRanking === 'reservas'}
                    className={criterioRanking === 'reservas' ? 'activo' : ''}
                    onClick={() => setCriterioRanking('reservas')}
                  >
                    Más reservados
                  </button>
                  <button
                    type="button"
                    aria-pressed={criterioRanking === 'calificacion'}
                    className={criterioRanking === 'calificacion' ? 'activo' : ''}
                    onClick={() => setCriterioRanking('calificacion')}
                  >
                    Mejor calificados
                  </button>
                </div>

                {cargandoServicios || cargandoReservas ? (
                  <p className="fav-top-texto">Calculando tu ranking...</p>
                ) : rankingServicios.length === 0 ? (
                  <p className="fav-top-texto">
                    Cuando publiques servicios y los turistas los reserven o
                    califiquen, aquí verás cuáles destacan.
                  </p>
                ) : (
                  <ol className="fav-ranking">{rankingServicios.map(renderRanking)}</ol>
                )}
              </section>
            </div>
          </>
        )}

        {seccion === 'reservas' && (
          <>
            <header className="loc-encabezado">
              <div>
                <h1>Reservas</h1>
                <p>
                  {reservas.length === 1
                    ? '1 reserva recibida.'
                    : `${reservas.length} reservas recibidas.`}{' '}
                  Confirma o cancela cada una desde aquí.
                </p>
              </div>
            </header>
            <section className="loc-panel">
              {renderListaReservas(
                reservas,
                'Aún no tienes reservas en tus servicios.'
              )}
            </section>
          </>
        )}

        {seccion === 'mensajes' && (
          <>
            <header className="loc-encabezado">
              <div>
                <h1>Mensajes</h1>
                <p>
                  <Users size={15} className="loc-inline-icono" aria-hidden="true" />
                  {conversaciones.length === 1
                    ? ' 1 turista te ha escrito.'
                    : ` ${conversaciones.length} turistas te han escrito.`}
                </p>
              </div>
            </header>
            <section className="loc-panel">
              {conversaciones.length === 0 ? (
                <p className="loc-muted">Aún no tienes mensajes de turistas.</p>
              ) : (
                <div className="loc-lista">
                  {conversaciones.map(renderConversacion)}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      {/* Modal completo para editar todos los campos del servicio */}
      {servicioEditando && (
        <div className="modal-edicion-overlay">
          <div
            className="modal-edicion-card"
            role="dialog"
            aria-modal="true"
            aria-label="Editar servicio"
          >
            <div className="modal-edicion-header">
              <h2>Editar servicio: {servicioEditando.nombre}</h2>
              <button
                type="button"
                onClick={cerrarModalEdicion}
                className="btn-cerrar-edicion"
                aria-label="Cerrar"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            {errorEdicion && (
              <div className="modal-edicion-error">{errorEdicion}</div>
            )}

            <form onSubmit={guardarCambiosServicio} className="modal-edicion-form">
              <div>
                <label>Nombre del servicio *</label>
                <input
                  type="text"
                  maxLength={150}
                  value={nombreEdit}
                  onChange={(e) => setNombreEdit(e.target.value)}
                  required
                />
              </div>

              <div className="modal-edicion-grid2">
                <div>
                  <label>Categoría *</label>
                  <select
                    value={categoriaEdit}
                    onChange={(e) => setCategoriaEdit(e.target.value)}
                    required
                  >
                    {categoriasDisponiblesModal.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label>Estado del servicio</label>
                  <select
                    value={estadoEdit}
                    onChange={(e) => setEstadoEdit(e.target.value)}
                  >
                    <option value="Activo">Activo</option>
                    <option value="En mantenimiento">En mantenimiento</option>
                    <option value="Desactivado">Desactivado</option>
                  </select>
                </div>
              </div>

              <div className="modal-edicion-grid2">
                <div>
                  <label>Precio (MXN) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={precioEdit}
                    onChange={(e) => setPrecioEdit(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label>Límite de carga (personas)</label>
                  <input
                    type="number"
                    min="1"
                    value={limiteCargaEdit}
                    onChange={(e) => setLimiteCargaEdit(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label>Descripción *</label>
                <textarea
                  rows="3"
                  value={descripcionEdit}
                  onChange={(e) => setDescripcionEdit(e.target.value)}
                  required
                />
              </div>

              <div className="modal-ubicacion">
                <label>Ubicación en el mapa</label>
                <p className="modal-ubicacion-ayuda">
                  {ubicacionEdit.tienePrevia
                    ? 'Busca una dirección, haz clic en el mapa o arrastra el pin para moverlo.'
                    : 'Este servicio aún no tiene ubicación. Busca una dirección o haz clic en el mapa para fijarla.'}
                </p>
                <SelectorMapa
                  key={servicioEditando.id_servicio || servicioEditando.id}
                  editable={true}
                  direccion={ubicacionEdit.ubicacion}
                  latitud={ubicacionEdit.latitud}
                  longitud={ubicacionEdit.longitud}
                  tituloLugar={nombreEdit || 'Ubicación del servicio'}
                  onCambioUbicacion={manejarCambioUbicacion}
                />
                <p className="modal-ubicacion-actual">
                  <MapPin size={14} aria-hidden="true" />
                  <span>
                    {ubicacionEdit.ubicacion || 'Sin dirección guardada'}
                  </span>
                </p>
              </div>

              <div>
                <label>
                  Etiquetas de preferencia ({etiquetasEdit.length} seleccionadas)
                </label>
                <input
                  type="text"
                  placeholder="Buscar preferencia para agregar o quitar..."
                  value={busquedaEtiquetaEdit}
                  onChange={(e) => setBusquedaEtiquetaEdit(e.target.value)}
                />

                {etiquetasEdit.length > 0 && (
                  <div className="modal-tags-seleccionadas">
                    {etiquetasEdit.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => quitarEtiquetaEdicion(tag)}
                        className="chip-tag-activa"
                      >
                        {tag} ✕
                      </button>
                    ))}
                  </div>
                )}

                <div className="modal-tags-opciones">
                  {opcionesEtiquetaFiltradas.map((item) => {
                    const valorCompleto = `${item.emoji} ${item.etiqueta}`;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => agregarEtiquetaEdicion(valorCompleto)}
                        className="chip-tag-opcion"
                      >
                        + {valorCompleto}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label>
                  Fotografía del servicio (opcional: selecciona una nueva para
                  reemplazar)
                </label>
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/webp"
                  onChange={manejarImagenEdicion}
                />
                {previewImagenEdit && (
                  <img
                    src={previewImagenEdit}
                    alt="Vista previa del servicio"
                    className="modal-preview-img"
                  />
                )}
              </div>

              <div className="modal-edicion-footer">
                <button
                  type="button"
                  onClick={() => solicitarEliminarServicio(servicioEditando)}
                  className="btn-eliminar-en-modal"
                >
                  <Trash2 size={15} aria-hidden="true" /> Eliminar servicio
                </button>
                <div className="modal-edicion-footer-der">
                  <button
                    type="button"
                    onClick={cerrarModalEdicion}
                    className="btn-cancelar-modal"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={guardandoEdicion}
                    className="btn-guardar-modal"
                  >
                    {guardandoEdicion ? 'Guardando...' : 'Guardar cambios'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de confirmación para eliminar servicio */}
      {servicioAEliminar && (
        <div
          className="modal-edicion-backdrop modal-confirm-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-confirmar-eliminar"
          onClick={cancelarEliminarServicio}
        >
          <div
            className="modal-confirm-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-confirm-icono" aria-hidden="true">
              <AlertTriangle size={26} />
            </div>
            <h3 id="titulo-confirmar-eliminar">¿Eliminar este servicio?</h3>
            <p className="modal-confirm-texto">
              Estás a punto de eliminar{' '}
              <strong>"{servicioAEliminar.nombre}"</strong>. Esta acción no se
              puede deshacer y borrará también sus reservas y comentarios
              asociados.
            </p>

            {errorEliminar && (
              <p className="modal-confirm-error">{errorEliminar}</p>
            )}

            <div className="modal-confirm-acciones">
              <button
                type="button"
                className="btn-cancelar-modal"
                onClick={cancelarEliminarServicio}
                disabled={eliminandoServicio}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn-confirmar-eliminar"
                onClick={confirmarEliminarServicio}
                disabled={eliminandoServicio}
              >
                <Trash2 size={15} aria-hidden="true" />
                {eliminandoServicio ? 'Eliminando...' : 'Sí, eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardLocatario;