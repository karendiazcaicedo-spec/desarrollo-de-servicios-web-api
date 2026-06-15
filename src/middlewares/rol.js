

function rolRequerido(...roles) {

 return (req, res, next) => {
   if(!req.usuario) {

    return res.status(401).json({ mensaje: "no autenticado" })

   }

   if(!roles.includes(req.usuario.rol)) {
    return res.status(403).json({
      mensaje: "acceso denegado"
    })
   }

   next()
 }
}


module.exports = {rolRequerido};