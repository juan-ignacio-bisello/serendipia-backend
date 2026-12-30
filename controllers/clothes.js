// Controlador para manejar las operaciones relacionadas con la ropa
// Este controlador se encarga de las operaciones CRUD para la ropa

const { response } = require('express');
const Clothes = require('../models/ClothesModel');
const { cloudinariUploadImages, cloudinariDeleteImages } = require('../helpers/cloudinariUploadImage');
const { handleError } = require('../helpers/handleError');



const getClothes = async (req, res = response) => {
    try {
        const clothes = await Clothes.find();
        res.status(200).json({
            ok: true,
            clothes
        });
    } catch (error) {
        handleError(res, error, 'Error al obtener la ropa');
    }
}

const getClotheById = async (req, res) => {
  const { id } = req.params;

  try {
    const clothes = await Clothes.findById(id);

    if (!clothes) {
      return res.status(404).json({ msg: 'Producto no encontrado' });
    }

    res.status(200).json(clothes);

  } catch (error) {
    handleError(res, error, 'Error al obtener la ropa');
  }
};

const getClothesByCategory = async (req, res = response) => {

  const { category } = req.params;

  try {
    
    const clothes = await Clothes.find({ category });

    res.status(200).json({
      ok: true,
      clothes
    });
    
  } catch (error) {
    handleError(res, error, 'Error al obtener la ropa');
  }
}

const createClothes = async (req, res = response) => {

  let images = [];

  try {
    const { name, description, price, stock, category, size } = req.body;

    if ( req.images.length === 0 ) {
      return res.status(400).json({
        ok: false,
        msg: 'Debe subir al menos una imagen'
      });
    }

    const newClothes = new Clothes({ name, description, price, stock, category, size });

    // Validar antes de subir, para no dejar imágenes huérfanas en Cloudinary
    await newClothes.validate();

    images = await cloudinariUploadImages( req.images );
    newClothes.images = images;

    await newClothes.save();

    return res.status(201).json({
      ok: true,
      clothes: newClothes
    });

  } catch (error) {
    await cloudinariDeleteImages( images );
    return handleError(res, error, 'Error al crear la ropa');
  }
};



const updateClothes = async (req, res = response) => {
  const { id } = req.params;
  const { name, description, price, stock, category, size } = req.body || {};

  let newImages = [];

  try {
    const clothes = await Clothes.findById(id);
    if (!clothes) {
      return res.status(404).json({
        ok: false,
        msg: 'Ropa no encontrada'
      });
    }

    // Actualizar campos
    clothes.name = name || clothes.name;
    clothes.description = description || clothes.description;
    clothes.price = price ?? clothes.price;
    clothes.stock = stock ?? clothes.stock;
    clothes.category = category || clothes.category;
    clothes.size = size || clothes.size;

    await clothes.validate();

    // Si se suben imágenes nuevas reemplazan a las anteriores
    const oldImages = clothes.images.map( ({ url, public_id }) => ({ url, public_id }) );

    if ( req.images.length > 0 ) {
      newImages = await cloudinariUploadImages( req.images );
      clothes.images = newImages;
    }

    await clothes.save();

    // Las anteriores se borran recién cuando el producto ya quedó guardado
    if ( newImages.length > 0 ) {
      await cloudinariDeleteImages( oldImages );
    }

    return res.status(200).json({
      ok: true,
      clothes
    });

  } catch (error) {
    await cloudinariDeleteImages( newImages );
    return handleError(res, error, 'Error al actualizar la prenda');
  }
};



const deleteClothes = async (req, res = response) => {

    const { id } = req.params;

    try {
        const clothes = await Clothes.findByIdAndDelete(id);
        if (!clothes) {
            return res.status(404).json({
                ok: false,
                msg: 'Ropa no encontrada'
            });
        }

        await cloudinariDeleteImages( clothes.images );

        res.status(200).json({
            ok: true,
            msg: 'Ropa eliminada correctamente'
        });

    } catch (error) {
        handleError(res, error, 'Error al eliminar la ropa');
    }
}



module.exports = {
    getClothes,
    createClothes,
    getClotheById,
    getClothesByCategory,
    updateClothes,
    deleteClothes 
};