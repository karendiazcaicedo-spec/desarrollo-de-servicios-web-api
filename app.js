// app.js
// Servicio web de registro e inicio de sesión
// Evidencia GA7-220501096-AA5-EV01
// Autor: NOMBRE_APELLIDO

// Importar librerías
const express = require('express');   // Framework para crear el servidor
const morgan = require('morgan'); // paquete para manejar HTTP request 
const rateLimit = require('express-rate-limit'); // paquete para poner un limite de peticiones
const helmet = require('helmet'); // paquete que ayuda en la seguridad de node js

const authRoutes = require('./src/auth/auth.routes');
const inventarioRoutes = require('./src/inventory/inventory.routes')


const app = express();                // Inicializar aplicación

// Seguridad cabeceras HTTP
// helmet añade cabeceras que protegen contra ataques 
app.use(helmet()); 


app.use(express.json({ limit: '10kb' }));              // no permite que se carguen archivos js de mas de 10kb

// "Base de datos" en memoria (solo para ejemplo)
let usuarios = [];

app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin',  process.env.ALLOWED_ORIGIN || '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  
    // Responder OK a las peticiones OPTIONS (preflight de CORS)
    if (req.method === 'OPTIONS') return res.sendStatus(200);
    next();
  });


// paquete para poder poner un control en las peticiones 15 min maximo 100 peticiones 
app.use(rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: { mensaje: 'Demasiadas peticiones, intenta más tarde' },
    standardHeaders: true,
    legacyHeaders: false,
}))


const loginLimite = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: { mensaje: 'Demasiadas intentos, espera 15 minutos' },
})

// paquete para que se escuche el servidor
app.use(morgan('dev'))

const baseUrl = '/api';


app.use(`${baseUrl}/auth` , loginLimite , authRoutes)
app.use(`${baseUrl}/inventario`, inventarioRoutes)


app.get((req, res, next)=> {
    res.json({
     proyecto: 'API inventario de Panela',
     version: '1.0.0',
     endpoints: {
      auth:      `${baseUrl}/auth`,
      inventory: `${baseUrl}/inventory`,
      users:     `${baseUrl}/users`,
    },
    })
})


app.use((req, res) => {
    res.status(404).json({ mensaje: `ruta ${req.path} no encontrada` });
  });



  app.use((err, req, res, next) => {
    console.error('❌ Error no manejado:', err);
    res.status(err.status || 500).json({
      mensaje: err.message || 'Error interno del servidor',
    });
  });


// ------------------ INICIAR SERVIDOR ------------------
app.listen(3000, () => {
    console.log("Servidor corriendo en http://localhost:3000");
});

module.exports = app;