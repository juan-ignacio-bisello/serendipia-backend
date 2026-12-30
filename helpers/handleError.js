// Responde 400 si los datos son inválidos y 500 en el resto de los casos.
// El detalle de los errores internos queda en el log del servidor, no se envía al cliente.
const handleError = (res, error, msg) => {

  if ( error.name === 'ValidationError' ) {
    const [ firstError ] = Object.values( error.errors );
    return res.status(400).json({ ok: false, msg: firstError?.message || msg });
  }

  console.error( `${ msg }:`, error );
  return res.status(500).json({ ok: false, msg });
};

module.exports = { handleError };
