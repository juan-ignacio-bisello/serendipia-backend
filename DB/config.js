const mongoose = require('mongoose');

const dbConnection = async() => {
    try {
        await mongoose.connect( process.env.DB_CNN );

        console.log('DB Online');

    } catch (error) {
        throw new Error(`No se pudo conectar a la base de datos: ${ error.message }`);
    }
}


module.exports = {
    dbConnection,
};