const { Schema, model } = require('mongoose');
// Este modelo define la estructura de los documentos de ropa en la base de datos MongoDB
// utilizando Mongoose. Incluye campos para nombre, descripción, precio, categoría, tamaño,
// URL de imagen y stock, con validaciones adecuadas para cada campo.

const ClothesSchema = Schema({
    name: {
        type: String,
        required: [true, 'El nombre es obligatorio'],
        trim: true
    },
    description: {
        type: String,
        required: [true, 'La descripción es obligatoria'],
        trim: true
    },
    price: {
        type: Number,
        required: [true, 'El precio es obligatorio'],
        min: [0, 'El precio no puede ser negativo']
    },
    category: {
        type: String,
        required: [true, 'La categoría es obligatoria'],
        enum: { values: ['Remeras', 'Pantalones', 'Buzos', 'Camperas'], message: 'La categoría no es válida' }, // categorías predefinidas
        trim: true
    },
    size: {
        type: String,
        required: [true, 'El talle es obligatorio'],
        enum: { values: ['XS', 'S', 'M', 'L', 'XL', 'XXL'], message: 'El talle no es válido' }, // tamaños predefinidos
        trim: true
    },
    images: [{
        url: String,
        public_id: String,
    }],
    stock: {
        type: Number,
        required: [true, 'El stock es obligatorio'],
        min: [0, 'El stock no puede ser negativo']
    },
},
    
    {
        timestamps: true
    },
);

module.exports = model('Clothes', ClothesSchema);