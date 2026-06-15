

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken')
const pool = require('../config/db')


// registro 

async function registrar({ nombre, email, password, rol }) {
  // verifico si ya esta creado en base de datos 
  const resultQuery =   await pool.query(
            'SELECT id FROM users WHERE email = $1',
            [email]
          )

          // verifico si resultQuery trae algo
  if(resultQuery.length > 0) {
    // devuelvo el error
    const error = new Error('email ya registrado')
    error.status = 409;
    
    throw error;

  }

  // hash la contraseña para no  guardar contraseña en texto plano

  const hash = await bcrypt.hash(password, 10)

  // insertar los datos y devolver el resultado

  const resultadoCrearUsuario = await pool.query(
    `INSERT INTO users (nombre, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, nombre, email, role, created_at`,
    [nombre, email, hash, rol || 'vendedor']
  )

  // devuelvo el usuario creado
  return resultadoCrearUsuario.rows[0];

}

async function login({email ,password}) {

  // consultar el usuario por medio de email
  const resultadoConsultaUsuario = await pool.query(
    'SELECT * FROM users WHERE email = $1',
    [email]
  )

  // asignar el usuario a una variable 
  const usuario = resultadoConsultaUsuario.rows[0];
  
  // si el usuario no existe se valida con un hash generico
  const hashUsuario = usuario ? usuario.password : "invalidhashfortimingreference";

  const coincidio = await bcrypt.compare(password, hashUsuario)

  // si no hay usuario o no coincide el hash devuelve el error
  if (!usuario || !coincidio) {
    const error = new Error('Credenciales inválidas');
    error.status = 401;
    throw error;
  }


  // generar token jwt para la sesion 

  const jwtToken = jwt.sign(
    { id: usuario.id, email: usuario.email, rol: usuario.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  )

  // retornar el token
  return {
    jwtToken,
    usuario: {
      id: usuario.id,
      nombre: usuario.nombre,
      email:  usuario.email,
      rol:    usuario.role,
    }
  }

}

module.exports = { registrar , login }