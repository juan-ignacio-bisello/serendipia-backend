//  Rutas de usuarios /api/clothes
//      host + /api/clothes

const { Router } = require('express');
const { check } = require('express-validator');
const { getClothes, createClothes, updateClothes, deleteClothes, getClothesByCategory, getClotheById } = require('../controllers/clothes');
const { validationfields } = require('../middlewares/field-validator');
const { validateJWT } = require('../middlewares/validate-jwt');
const { validateAdminRole } = require('../middlewares/validate-admin-role');
const { uploadImages } = require('../middlewares/upload-images');

const router = Router();

router.get('/', getClothes);

router.get(
    '/category/:category',
    [
        check('category', 'La categoría es obligatoria').not().isEmpty(),
        validationfields
    ],
    getClothesByCategory
);

router.get(
    '/:id', 
    [
        check('id', 'El ID no es válido').isMongoId(),
        validationfields
    ],
    getClotheById
);

router.post(
    '/',
    validateJWT,
    validateAdminRole,
    uploadImages,
    [
        
        check('name', 'El nombre es obligatorio').not().isEmpty(),
        check('description', 'La descripción es obligatoria').not().isEmpty(),
        check('price', 'El precio debe ser un número').isNumeric(),
        check('stock', 'El stock debe ser un número').isNumeric(),
        check('category', 'La categoría es obligatoria').not().isEmpty(),
        check('size', 'El talle es obligatorio').not().isEmpty(),
        validationfields
    ],
    createClothes
);

router.put(
    '/:id',
    validateJWT,
    validateAdminRole,
    uploadImages,
    [
        check('id', 'El ID no es válido').isMongoId(),
        check('price', 'El precio debe ser un número').optional().isNumeric(),
        check('stock', 'El stock debe ser un número').optional().isNumeric(),
        validationfields
    ],
    updateClothes
);

router.delete(
    '/:id',
    validateJWT,
    validateAdminRole,
    [
        
        check('id', 'El ID no es válido').isMongoId(),
        validationfields
    ],
    deleteClothes
);

module.exports = router;