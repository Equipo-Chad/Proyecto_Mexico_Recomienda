import React, { useState } from 'react';
import '../styles/MetodosPago.css';

export default function MetodosPago({ servicio, usuarioId: propUsuarioId }) {
  const usuarioGuardado = (() => {
    try {
      return JSON.parse(localStorage.getItem('usuario') || 'null');
    } catch {
      return null;
    }
  })();

  const usuarioId =
    propUsuarioId || usuarioGuardado?.id_usuario || usuarioGuardado?.id || null;

  const [metodoPago, setMetodoPago] = useState('tarjeta'); // 'tarjeta' | 'transferencia' | 'efectivo'
  const [modalidad, setModalidad] = useState('total'); // 'total' | 'anticipo'
  const [personas, setPersonas] = useState(1);
  const [fechaActividad, setFechaActividad] = useState('');

  // Campos de tarjeta
  const [titular, setTitular] = useState('');
  const [numero, setNumero] = useState('');
  const [expiracion, setExpiracion] = useState('');
  const [cvc, setCvc] = useState('');

  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [comprobante, setComprobante] = useState(null);

  const precioUnitario = Number(servicio?.precio || 0);
  const montoTotal = precioUnitario * personas;

  let montoEnLinea = montoTotal;
  if (metodoPago === 'efectivo') {
    montoEnLinea = 0;
  } else if (modalidad === 'anticipo') {
    montoEnLinea = montoTotal * 0.30;
  }
  const montoEfectivo = montoTotal - montoEnLinea;

  const llenarTarjetaPrueba = () => {
    setTitular('Lino Romero');
    setNumero('4532 0151 1283 0366');
    setExpiracion('11/29');
    setCvc('742');
  };

  const formatearTarjeta = (valor) => {
    const digitos = valor.replace(/\D/g, '').slice(0, 16);
    return digitos.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const procesarPago = async (e) => {
    e.preventDefault();
    setError('');
    setComprobante(null);

    if (!usuarioId) {
      setError('Debes iniciar sesión como Turista para reservar y pagar.');
      return;
    }

    setCargando(true);
    try {
      const resp = await fetch('/api/pagos/procesar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_servicio: servicio.id_servicio || servicio.id,
          id_usuario: usuarioId,
          metodo_pago: metodoPago,
          modalidad: metodoPago === 'efectivo' ? 'efectivo_sitio' : modalidad,
          personas,
          fecha_actividad: fechaActividad || new Date().toISOString().split('T')[0],
          tarjeta: { titular, numero, expiracion, cvc }
        })
      });

      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'No se pudo completar la operación');
      }

      setComprobante(data.comprobante);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="caja-pagos">
      <h3>Reservar y Pagar Experiencia</h3>

      <form onSubmit={procesarPago} className="form-pagos">
        <div className="fila-doble">
          <label>
            Fecha de visita:
            <input
              type="date"
              value={fechaActividad}
              onChange={(e) => setFechaActividad(e.target.value)}
              required
            />
          </label>

          <label>
            Personas:
            <input
              type="number"
              min="1"
              max={servicio?.limite_carga || 50}
              value={personas}
              onChange={(e) => setPersonas(Math.max(1, Number(e.target.value)))}
            />
          </label>
        </div>

        {/* Selección de Método de Pago */}
        <div className="grupo-opciones">
          <p className="subtitulo">1. Selecciona tu método de pago:</p>
          <div className="botones-metodo">
            <button
              type="button"
              className={metodoPago === 'tarjeta' ? 'activo' : ''}
              onClick={() => setMetodoPago('tarjeta')}
            >
              💳 Tarjeta Crédito / Débito
            </button>
            <button
              type="button"
              className={metodoPago === 'transferencia' ? 'activo' : ''}
              onClick={() => setMetodoPago('transferencia')}
            >
              🏦 Transferencia SPEI
            </button>
            <button
              type="button"
              className={metodoPago === 'efectivo' ? 'activo' : ''}
              onClick={() => setMetodoPago('efectivo')}
            >
              💵 Efectivo al llegar
            </button>
          </div>
        </div>

        {/* Selección de Modalidad (solo si paga en línea) */}
        {metodoPago !== 'efectivo' && (
          <div className="grupo-opciones">
            <p className="subtitulo">2. Esquema de cobro justo:</p>
            <label className="radio-opcion">
              <input
                type="radio"
                name="modalidad"
                checked={modalidad === 'total'}
                onChange={() => setModalidad('total')}
              />
              <span>
                <strong>Liquidación total en línea:</strong> ${montoTotal.toFixed(2)} MXN
              </span>
            </label>

            <label className="radio-opcion">
              <input
                type="radio"
                name="modalidad"
                checked={modalidad === 'anticipo'}
                onChange={() => setModalidad('anticipo')}
              />
              <span>
                <strong>Anticipo 30% en línea</strong> (${(montoTotal * 0.30).toFixed(2)} MXN) +{' '}
                <strong>70% en efectivo al locatario</strong> (${(montoTotal * 0.70).toFixed(2)} MXN)
              </span>
            </label>
          </div>
        )}

        {/* Formulario dinámico según método elegido */}
        {metodoPago === 'tarjeta' && (
          <div className="datos-tarjeta">
            <div className="encabezado-tarjeta">
              <span>Datos de la tarjeta</span>
              <button type="button" className="btn-demo" onClick={llenarTarjetaPrueba}>
                Autocompletar tarjeta de prueba
              </button>
            </div>

            <input
              type="text"
              placeholder="Nombre del titular"
              value={titular}
              onChange={(e) => setTitular(e.target.value)}
              required
            />
            <input
              type="text"
              placeholder="Número de tarjeta (16 dígitos)"
              value={numero}
              onChange={(e) => setNumero(formatearTarjeta(e.target.value))}
              required
            />
            <div className="fila-doble">
              <input
                type="text"
                placeholder="MM/AA"
                maxLength="5"
                value={expiracion}
                onChange={(e) => setExpiracion(e.target.value)}
                required
              />
              <input
                type="password"
                placeholder="CVC"
                maxLength="4"
                value={cvc}
                onChange={(e) => setCvc(e.target.value)}
                required
              />
            </div>
          </div>
        )}

        {metodoPago === 'transferencia' && (
          <div className="info-spei">
            <p><strong>CLABE Interbancaria (STP / México Recomienda):</strong> 646180110400000009</p>
            <p><strong>Beneficiario:</strong> Fondo Comercio Justo Turismo Sustentable</p>
            <p>Tu reservación se confirmará automáticamente al registrar la referencia.</p>
          </div>
        )}

        {metodoPago === 'efectivo' && (
          <div className="info-spei">
            <p>Apartas tu lugar hoy sin cargo en línea y liquidas el 100% directamente con el prestador comunitario el día de tu visita.</p>
          </div>
        )}

        {/* Resumen Financiero */}
        <div className="resumen-cobro">
          <div><span>Total de la experiencia:</span> <strong>${montoTotal.toFixed(2)} MXN</strong></div>
          <div><span>A pagar hoy en línea:</span> <strong>${montoEnLinea.toFixed(2)} MXN</strong></div>
          {montoEfectivo > 0 && (
            <div><span>Pendiente en efectivo en destino:</span> <strong>${montoEfectivo.toFixed(2)} MXN</strong></div>
          )}
        </div>

        <button type="submit" className="btn-pagar" disabled={cargando}>
          {cargando
            ? 'Procesando transacción...'
            : montoEnLinea > 0
            ? `Confirmar y Pagar $${montoEnLinea.toFixed(2)} MXN`
            : 'Confirmar Apartado en Efectivo'}
        </button>
      </form>

      {error && <div className="alerta-error">{error}</div>}

      {comprobante && (
        <div className="ticket-confirmacion">
          <h4>✅ ¡Reservación Confirmada!</h4>
          <p><strong>Folio:</strong> {comprobante.folio}</p>
          <p><strong>ID Reserva:</strong> #{comprobante.id_reserva} ({comprobante.estado_reserva})</p>
          <p><strong>Método:</strong> {comprobante.metodo_pago.toUpperCase()} {comprobante.ultimos4 ? `(**** ${comprobante.ultimos4})` : ''}</p>
          <p><strong>Pagado en línea:</strong> ${comprobante.monto_pagado_linea.toFixed(2)} MXN</p>
          {comprobante.monto_pendiente_efectivo > 0 && (
            <p><strong>Por liquidar al locatario:</strong> ${comprobante.monto_pendiente_efectivo.toFixed(2)} MXN</p>
          )}
        </div>
      )}
    </div>
  );
}