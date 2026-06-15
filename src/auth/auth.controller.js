

const authService = require('./auth.service');


async function registro (req, res) {
  try {

    const usuario = await authServicio.registrar(req.body)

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


async function login (req, res) {
  try {
    const resultadoLogin = authService.login(req.body)

    res.status(200).json({
      mensaje : "autenticacion exitosa",
      resultadoLogin
    })

  } catch(err) {
    res.status(err.status || 500).json({ mensaje: err.menssage })
  }
}

module.exports = {registro, login}