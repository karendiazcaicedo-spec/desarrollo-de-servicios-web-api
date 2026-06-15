

const { crearPanelaService, editarPanelaService, listarMovimientosService, listarPanelaService, obtenerAlertasService, obtenerPanelaService, registrarMovimientoService } = require('./inventory.service')

// funcion para traer todas las panelas
async function getPanela(req, res) {
  try {
    const resultadoPanela = await listarPanelaService()

    res.json({
      total: resultadoPanela.length, productos: resultadoPanela
    })
  } catch(err) {
    res.status(err.status || 500).json({
      mensaje: err.message
    })
  }
}

// funcion para traer una panela especificamente 
async function obtenerPanela(req, res) {
  try {
    const panela = await obtenerPanelaService(req.params.id)
    res.json(panela)
  } catch (err) {
    res.status(err.status || 500).json({ mensaje: err.message })
  }
}

// funcion para crear una panela

async function crearPanela(req, res) {
  try {
    const panela = await crearPanelaService(req.body);
    res.status(200).json({
      mensaje: 'panela creado' ,
      panela
    })
  } catch (err) {
    res.status(err.status || 500).json({ mensaje: "error al crear la panela"})
  }
}

// funcion para editar panela

async function editarPanela (req, res) {
  try{
    const buscarPanela = await editarPanelaService(req.params.id, req.body )
    res.json({ mensaje: "panela edita", buscarPanela})
  } catch(err) {
    res.status(err.status || 500).json({ mensaje: "error al editar panela"})
  }
}


async function obtenerAlertas(req, res) {
  try {
    const alertas = await obtenerAlertasService();
    const mensaje = alertas.length === 0
      ? 'Todo el inventario está en niveles normales'
      : `${alertas.length} productos con stock bajo`;
    res.json({ mensaje, total: alertas.length, alertas });
  } catch (err) {
    res.status(err.status || 500).json({ mensaje: err.message });
  }
}

async function registrarMovimiento(req, res) {
  try {
    const resultado = await registrarMovimientoService({
      ...req.body,
      usuarioId: req.usuario.id, // viene del jwt no del body
    });
    res.status(201).json({ mensaje: 'Movimiento registrado', ...resultado });
  } catch (err) {
    res.status(err.status || 500).json({ mensaje: err.message });
  }
}

async function listarMovimientos(req, res) {
  try {
    const { panelaId, page } = req.query;
    const data = await listarMovimientosService({
      panelaId,
      page: page ? Number(page) : 1,
    });
    res.json(data);
  } catch (err) {
    res.status(err.status || 500).json({ mensaje: err.message });
  }
}


module.exports = {
  getPanela,
  obtenerPanela,
  crearPanela,
  editarPanela,
  obtenerAlertas,
  registrarMovimiento,
  listarMovimientos
}