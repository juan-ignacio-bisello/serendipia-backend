const { response, request } = require("express");
const jwt = require('jsonwebtoken');

const validateJWT = (req = request, res = response, next) => {
    
    const token = req.header('x-token');

    if (!token) {
        return res.status(401).json({
            ok: false,
            msg: 'Tenés que iniciar sesión'
        });
    }

    try {

        const { uid, name, role } = jwt.verify(token, process.env.JWT_SECRET);
        req.uid = uid;
        req.name = name;
        req.role = role;

        next();

    } catch {
        return res.status(401).json({
            ok: false,
            msg: 'La sesión venció, volvé a ingresar'
        });
    }
}

module.exports = {
    validateJWT
};