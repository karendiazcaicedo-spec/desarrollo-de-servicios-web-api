
const { Router } = require('express')
const { body , param, query } = require('express-validator')

const { verificarToken } = require('../middlewares/auth')

const { validar } = require('../middlewares/validate')

const { getPanela , crearPanela, obtenerPanela , editarPanela, obtenerAlertas, registrarMovimiento, listarMovimientos } = require('./inventory.controller')

const { rolRequerido } = require('../middlewares/rol')


const router = Router()

// todas las rutas de inventario requieren token 
router.use(verificarToken)

// peticion get trae todas las panelas , acceso a todos los roles 
router.get('/inventario', getPanela)


router.get('/inventario/:id', [
  param('id').isUUID().withMessage('ID no valido'),
  validar
], obtenerPanela )


router.post(
  '/panela',
  rolRequerido('admin', 'bodeguero'),
  [
    body('nombre')
      .trim()
      .notEmpty().withMessage('el nombre es requerido')
      .isLength({ max: 100 }).withMessage('maximo 100 caracteres'),
    body('tipo')
      .trim()
      .notEmpty().withMessage('El tipo es requerido')
      .isLength({ max: 100 }).withMessage('maximo 100 caracteres'),

    body('stock_actual')
      .isFloat({ min: 0 }).withMessage('stock actual debe ser >= 0'),

    body('stock_minimo')
      .isFloat({ min: 0 }).withMessage('stock minimo debe ser >= 0'),

    body('precio')
      .isFloat({ min: 0.01 }).withMessage('precio debe ser mayor a 0'),

    validar,
  ],
  crearPanela
);

router.put(
  '/panela/:id',
  rolRequerido('admin'),
  [
    param('id').isUUID().withMessage('ID inválido'),
    body('nombre')
      .optional()
      .trim()
      .notEmpty().withMessage('el nombre es requerido'),
    body('tipo')
      .optional()
      .trim()
      .notEmpty().withMessage('El tipo no puede estar vacío'),

    body('stock_minimo')
      .optional()
      .isFloat({ min: 0 }).withMessage('stock_minimo debe ser >= 0'),

    body('precio_kg')
      .optional()
      .isFloat({ min: 0.01 }).withMessage('precio_kg debe ser mayor a 0'),

    validar,
  ],
  editarPanela
);

router.get(
  '/alertas',
  rolRequerido('admin', 'bodeguero'),
  obtenerAlertas
);

router.post(
  '/movimientos',
  rolRequerido('admin', 'bodeguero'),
  [
    body('panelaId')
      .isUUID().withMessage('panelaId debe ser un UUID válido'),

    body('nombre')
      .optional()
      .trim(),

    body('tipo')
      .isIn(['entrada', 'salida']).withMessage('tipo debe ser "entrada" o "salida"'),

    body('cantidad')
      .isFloat({ min: 0.01 }).withMessage('cantidad debe ser mayor a 0'),

    body('observacion')
      .optional()
      .trim()
      .isLength({ max: 500 }).withMessage('La observación no puede superar 500 caracteres'),

    validar,
  ],
  registrarMovimiento
);

router.get(
  '/movimientos',
  rolRequerido('admin'),
  [
    query('page')
      .optional()
      .isInt({ min: 1 }).withMessage('page debe ser un entero mayor a 0'),

    query('panelaId')
      .optional()
      .isUUID().withMessage('panelaId debe ser un UUID valido'),

    validar,
  ],
  listarMovimientos
);

module.exports = router;




