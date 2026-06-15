
const jwt = require('jsonwebtoken')

function verificarToken (req, res, next) {

  const authHeader = req.headers['authorization']

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ mensaje: 'Token requerido' });
  }
 
  // separa el token de "bearer"
  const token = authHeader.split(' ')[1];
 
  try {
    // verifica el token
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    // si sale todo bien devuelve el usuario y que todo siga con next

    req.usuario = payload; // { id, usuario, rol }
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ mensaje: 'inicia sesión nuevamente' });
    }
    return res.status(401).json({ mensaje: 'token invalido' });
  }
}

module.exports = { verificarToken };