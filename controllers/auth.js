const { response } = require("express");
const bcrypt = require('bcryptjs');
const User = require('../models/UserModel');
const { generateJWT } = require("../helpers/jwt");
const { handleError } = require("../helpers/handleError");
// Controlador de autenticación para manejar el registro, inicio de sesión y renovación de token
// Este controlador se encarga de las operaciones relacionadas con la autenticación de usuarios
// como el registro, inicio de sesión y renovación de token JWT.


const createUser = async(req, res = response ) => {

    const { name, email, password } = req.body;

    try {

        // Validar si el usuario ya existe
        let user  = await User.findOne({ email });
        if (user) {
            return res.status(400).json({
                ok: false,
                msg: 'El usuario ya existe con ese email'
            });
        }

        user = new User({ name, email, password });

        // Encriptar la contraseña
        const salt = bcrypt.genSaltSync();
        user.password = bcrypt.hashSync(password, salt);

        // Guardar el usuario en la base de datos
        await user.save();

        // Generar un token JWT
        const token = await generateJWT(user.id, user.name, user.role);
        
        return res.status(201).json({
            ok: true,
            uid: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            token
        });

    } catch (error) {
        handleError(res, error, 'Error al crear el usuario');
    }
    
};

const loginUser = async(req, res = response) => {

    const { email, password } = req.body;

    try {

        // Validar si el usuario existe
        let user  = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({
                ok: false,
                msg: 'El usuario o contraseña no son correctos'
            });
        }

        // Validar la contraseña
        const validPassword = bcrypt.compareSync(password, user.password);
        if (!validPassword) {
            return res.status(400).json({
                ok: false,
                msg: 'El usuario o contraseña no son correctos'
            });
        }

        // Generar un token JWT
        const token = await generateJWT(user.id, user.name, user.role || 'USER');
        return res.status(200).json({
            ok: true,
            uid: user.id,
            email: user.email,
            name: user.name,
            role: user.role || 'USER',
            token
        });
        
    } catch (error) {
        handleError(res, error, 'Error al iniciar sesión');
    }
    
};

const renewToken = async(req, res) => {

    try {

        // Se lee el usuario de la base para no renovar roles viejos ni usuarios eliminados
        const user = await User.findById( req.uid );
        if (!user) {
            return res.status(401).json({
                ok: false,
                msg: 'El usuario ya no existe'
            });
        }

        const role = user.role || 'USER';
        const token = await generateJWT(user.id, user.name, role);

        res.status(200).json({
            ok: true,
            uid: user.id,
            email: user.email,
            name: user.name,
            role,
            token
        });

    } catch (error) {
        handleError(res, error, 'Error al renovar la sesión');
    }
};

module.exports = {
    createUser,
    loginUser,
    renewToken,
}