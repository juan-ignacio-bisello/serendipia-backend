/*
    Rutas de usuarios /api/auth
    host + /api/auth
*/
const { Router } = require('express');
const { check } = require('express-validator');

const router = Router();

const { createUser, loginUser, renewToken } = require('../controllers/auth');
const { validationfields } = require('../middlewares/field-validator');
const { validateJWT } = require('../middlewares/validate-jwt');

router.get('/', (req, res) => {
    res.json({
        ok: true,
        msg: 'get auth',
    });
});

router.post('/',
    [
        check('email', 'El correo es obligatorio').not().isEmpty(),
        check('email', 'El correo no es válido').isEmail(),
        check('password', 'La contraseña es obligatoria').not().isEmpty(),
        validationfields
    ], 
    loginUser 
);

router.post(
    '/new', 
    [
        check('name', 'El nombre es obligatorio').not().isEmpty(),

        check('email', 'El correo no es válido').isEmail(),
        check('email', 'El correo es obligatorio').not().isEmpty(),

        check('password', 'La contraseña es obligatoria').not().isEmpty(),
        check('password')
            .isLength({ min: 8 }).withMessage('La contraseña debe tener al menos 8 caracteres')
            .matches(/[A-Z]/).withMessage('La contraseña debe tener al menos una mayúscula')
            .matches(/[a-z]/).withMessage('La contraseña debe tener al menos una minúscula')
            .matches(/[0-9]/).withMessage('La contraseña debe tener al menos un número')
            .matches(/[\W_]/).withMessage('La contraseña debe tener al menos un carácter especial'),
            
        validationfields
    ],
    createUser 
);


router.get(
    '/renew', validateJWT, renewToken
);


module.exports = router;