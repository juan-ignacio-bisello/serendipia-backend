const fs = require('fs');
const os = require('os');
const fileUpload = require('express-fileupload');

const MAX_SIZE_MB = 10;
const MAX_FILES = 10;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'];

const parseFiles = fileUpload({
  useTempFiles: true,
  tempFileDir: os.tmpdir(),
  abortOnLimit: true,
  responseOnLimit: JSON.stringify({ ok: false, msg: `Cada imagen puede pesar hasta ${ MAX_SIZE_MB } MB` }),
  limits: { fileSize: MAX_SIZE_MB * 1024 * 1024, files: MAX_FILES },
});

// Deja las imágenes en req.images (siempre un array) y borra los temporales al terminar la petición
const validateImages = (req, res, next) => {

  const allFiles = Object.values( req.files || {} ).flat();

  res.on('close', () => {
    allFiles.forEach( file => fs.rm( file.tempFilePath, { force: true }, () => {} ) );
  });

  req.images = [ req.files?.images || [] ].flat();

  if ( req.images.some( file => !ALLOWED_TYPES.includes( file.mimetype ) ) ) {
    return res.status(400).json({
      ok: false,
      msg: 'Las imágenes deben ser JPG, PNG, WEBP, AVIF o GIF'
    });
  }

  next();
};

module.exports = { uploadImages: [ parseFiles, validateImages ] };
