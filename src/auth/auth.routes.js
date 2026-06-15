
const {Router} = require('express')
const { body} = require('express-validator')
const { validar } = require('../middlewares/validate.js')
const { registroController, loginController } =  require('./auth.controller')

const router = Router();

router.post('/registro', 
  [ 
    body('nombre')
      .trim()
      .notEmpty().withMessage('El nombre es requerido')
      .isLength({ min: 2, max: 50 }).withMessage('Nombre entre 2 y 50 caracteres'),

    body('email')
      .trim()
      .isEmail().withMessage('Email inválido')
      .normalizeEmail(),

    body('password')
      .isLength({ min: 8 }).withMessage('La contraseña debe tener minimo 8 caracteres')
      .matches(/[A-Z]/).withMessage('Debe tener al menos una mayúscula')
      .matches(/[0-9]/).withMessage('Debe tener al menos un número'),

    body('rol')
      .optional()
      .isIn(['admin', 'bodeguero', 'vendedor'])
      .withMessage('rol invalido,  opciones: admin, bodeguero, vendedor'),

    validar,
   ]
  ,
  registroController
);



// login - /api/auth/login
router.post('/login', 
  [
    body('email')
    .trim()
    .isEmail().withMessage('Email inválido')
    .normalizeEmail(),

    body('password')
    .notEmpty().withMessage('La contraseña es requerida'),
    validar,
  ]
  , loginController
);

module.exports = router;