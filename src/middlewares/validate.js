
// valida los errores en el form

const { validationResult} = require('express-validator');

function validar(req, res, next) {
  const errores = validationResult(req);

  if (!errores.isEmpty()) {
    return res.status(400).json({
      mensaje: 'datos invalidos',
      errores: errores.array().map(e => ({
        campo: e.path,
        mensaje: e.msg,
      })),
    });
  }

  next();
}

module.exports = { validar };