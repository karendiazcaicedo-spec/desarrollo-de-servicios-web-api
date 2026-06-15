

const { login, registrar } = require('./auth.service');


async function registroController (req, res) {
  try {

    const usuario = await registrar(req.body)

    res.status(201).json({
      mensaje: "usuario registrado correctamente",
      usuario
    })

  } catch(err) {
    res.status(err.status || 500).json({
      mensaje: err.message
    })
  }
}


async function loginController (req, res) {
  try {
    const resultadoLogin = await login(req.body)
    res.status(200).json({
      mensaje : "autenticacion exitosa",
      resultadoLogin
    })

  } catch(err) {
    res.status(err.status || 500).json({ mensaje: err.menssage })
  }
}

module.exports = {registroController, loginController}