const express = require('express');
const path = require('path');
const app = express();
const puerto = process.env.PORT || 3000;

// Importamos la conexión a la BD
const { sequelize } = require("./models"); 

// --- MIDDLEWARES GLOBALES ---
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir la carpeta de archivos estáticos (Build de React)
app.use(express.static(path.join(__dirname, 'public')));

// --- IMPORTAR RUTAS OFICIALES ---
const authRutas = require('./rutas/auth');
const serviciosRutas = require('./rutas/servicios');
const itinerariosRutas = require('./rutas/itinerarios');
const iaRoutes = require('./rutas/ia');
const pagosRutas = require('./rutas/pagos');

// Asegúrate de tener esto antes de las rutas
app.use(express.json());

// Registrar ruta IA
app.use('/api/ia', iaRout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
es);

// --- DEFINIR LAS RUTAS BASE DE LA API ---
app.use('/api', authRutas);                     // POST /api/login, POST /api/registro
app.use('/api/servicios', serviciosRutas);      // GET/POST /api/servicios
app.use('/api/itinerarios', itinerariosRutas);  // POST /api/itinerarios/generar, /reservar
app.use('/api/pagos', pagosRutas);              // POST /api/pagos/procesar

// --- MANEJO DE RUTAS DE REACT (COMPATIBILIDAD CON REACT ROUTER) ---
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// --- INICIO DEL SERVIDOR ---
(async () => {
  try {
    await sequelize.authenticate();
    console.log('--- CONEXION EXITOSA A LA BD DE TURISMO SUSTENTABLE ---');

    // Sincroniza los modelos con la base de datos
    await sequelize.sync({ alter: true }); 

    app.listen(puerto, () => {
      console.log(`Servidor corriendo en puerto :${puerto}`);
    });
  } catch (error) {
    console.error('ERROR CRÍTICO AL INICIAR:', error);
  }
})();
