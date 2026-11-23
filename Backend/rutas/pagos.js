const { Router } = require('express');
const crypto = require('crypto');
const { Reserva, ServicioTuristico } = require('../models');

const router = Router();

const PORCENTAJE_ANTICIPO = 0.30; // 30% en línea, 70% en efectivo al llegar
const COMISION_PLATAFORMA = 0.15; // 15% según arquitectura del proyecto

// Validación real de número de tarjeta (Algoritmo de Luhn)
function validarTarjetaLuhn(numero) {
  const limpio = String(numero).replace(/\D/g, '');
  if (limpio.length < 13 || limpio.length > 19) return false;

  let suma = 0;
  let alternar = false;
  for (let i = limpio.length - 1; i >= 0; i--) {
    let n = parseInt(limpio.charAt(i), 10);
    if (alternar) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    suma += n;
    alternar = !alternar;
  }
  return suma % 10 === 0;
}

// POST /api/pagos/procesar
router.post('/procesar', async (req, res) => {
  try {
    const {
      id_servicio,
      id_usuario,
      modalidad = 'total', // 'total' | 'anticipo' | 'efectivo_sitio'
      metodo_pago = 'tarjeta', // 'tarjeta' | 'transferencia' | 'efectivo'
      personas = 1,
      fecha_actividad,
      tarjeta = {}
    } = req.body;

    if (!id_servicio || !id_usuario) {
      return res.status(400).json({ error: 'Faltan id_servicio o id_usuario' });
    }

    // 1. Buscar servicio real en la base de datos
    const servicio = await ServicioTuristico.findByPk(id_servicio);
    if (!servicio) {
      return res.status(404).json({ error: 'Servicio turístico no encontrado' });
    }

    const cantPersonas = Math.max(1, Number(personas) || 1);

    // 2. Validar límite de carga turística (CONANP / SEMARNAT)
    if (servicio.limite_carga && cantPersonas > Number(servicio.limite_carga)) {
      return res.status(400).json({
        error: `El grupo (${cantPersonas}) supera el límite ecológico permitido (${servicio.limite_carga} personas).`
      });
    }

    // 3. Validar datos de tarjeta si paga en línea con tarjeta
    let ultimos4 = null;
    if (metodo_pago === 'tarjeta') {
      const { numero, titular, expiracion, cvc } = tarjeta;
      if (!numero || !titular || !expiracion || !cvc) {
        return res.status(400).json({ error: 'Completa todos los datos de la tarjeta.' });
      }
      if (!validarTarjetaLuhn(numero)) {
        return res.status(400).json({ error: 'El número de tarjeta no es válido.' });
      }
      if (!/^\d{3,4}$/.test(String(cvc))) {
        return res.status(400).json({ error: 'El código CVC debe tener 3 o 4 dígitos.' });
      }
      const limpio = String(numero).replace(/\D/g, '');
      ultimos4 = limpio.slice(-4);
    }

    // 4. Calcular montos reales en el servidor
    const precioUnitario = Number(servicio.precio);
    const montoTotal = Number((precioUnitario * cantPersonas).toFixed(2));

    let montoEnLinea = montoTotal;
    if (modalidad === 'anticipo') {
      montoEnLinea = Number((montoTotal * PORCENTAJE_ANTICIPO).toFixed(2));
    } else if (metodo_pago === 'efectivo') {
      montoEnLinea = 0;
    }

    const montoPendienteEfectivo = Number((montoTotal - montoEnLinea).toFixed(2));
    const comisionPlataforma = Number((montoTotal * COMISION_PLATAFORMA).toFixed(2));

    // 5. Registrar reserva en la base de datos
    const estadoInicial = montoEnLinea > 0 ? 'Confirmada' : 'Pendiente';
    const reserva = await Reserva.create({
      id_usuario,
      id_servicio,
      estado: estadoInicial,
      fecha_actividad: fecha_actividad || new Date(),
      monto_total: montoTotal
    });

    // 6. Generar comprobante único de transacción
    const folio = `MXR-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    res.json({
      ok: true,
      mensaje:
        montoEnLinea > 0
          ? 'Pago aprobado y reservación confirmada.'
          : 'Reservación apartada para pago en efectivo al llegar.',
      comprobante: {
        folio,
        id_reserva: reserva.id_reserva || reserva.id,
        estado_reserva: estadoInicial,
        servicio: servicio.nombre || servicio.titulo,
        metodo_pago,
        modalidad,
        ultimos4,
        personas: cantPersonas,
        monto_total: montoTotal,
        monto_pagado_linea: montoEnLinea,
        monto_pendiente_efectivo: montoPendienteEfectivo,
        comision_plataforma: comisionPlataforma,
        moneda: 'MXN',
        fecha_pago: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error procesando pago:', error);
    res.status(500).json({ error: 'Error interno al procesar el pago.' });
  }
});

module.exports = router;