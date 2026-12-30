const cloudinary = require('../api/cloudinary');

// Los archivos temporales los limpia el middleware upload-images al terminar la petición

const cloudinariDeleteImages = async (images = []) => {

  const publicIds = images.map( image => image.public_id ).filter( Boolean );

  // Si falla el borrado queda una imagen huérfana en Cloudinary, pero no se corta la operación
  const results = await Promise.allSettled(
    publicIds.map( publicId => cloudinary.uploader.destroy( publicId ) )
  );

  results.forEach( ( result, i ) => {
    if ( result.status === 'rejected' ) {
      console.error(`No se pudo borrar la imagen ${ publicIds[i] }:`, result.reason?.message || result.reason );
    }
  });
};

const cloudinariUploadImages = async (files = []) => {

  const uploaded = [];

  try {
    for ( const file of files ) {
      const result = await cloudinary.uploader.upload( file.tempFilePath, { folder: 'serendipia' });
      uploaded.push({ url: result.secure_url, public_id: result.public_id });
    }
    return uploaded;

  } catch (error) {
    await cloudinariDeleteImages( uploaded );
    throw new Error(`Error al subir imagen a Cloudinary: ${ error.message || 'sin detalle' }`);
  }
};

module.exports = {
  cloudinariUploadImages,
  cloudinariDeleteImages,
};
