
// pg es una paquete para conectarse con bases de datos PostgreSQL se crea un pool de conexion
const { Pool } = require('pg')

require('dotenv').config()

// crea la conexion
const pool = new Pool({
  // conexion a neon 
  connectionString: process.env.URLDATABASE,
  max: 10,                   // máximo de conexiones simultáneas
  idleTimeoutMillis: 30000,  // cerrar conexión inactiva tras 30s
  connectionTimeoutMillis: 7000, // error si no conecta en 2s
});

// Si la comunicacion con la base de datos falla de forma inesperada, loguear y salir
pool.on('error', (err) => {
  console.error('error inesperado:', err.message);
  process.exit(-1);
});

module.exports = pool;