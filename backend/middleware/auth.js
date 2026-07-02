const jwt = require('jsonwebtoken');
const { error } = require('../utils/response');

const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return error(res, 'No token provided, authorization denied', 401);
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretkeyforsipilahapp');
        req.user = { id: decoded.id };
        next();
    } catch (err) {
        return error(res, 'Token is not valid', 401);
    }
};

module.exports = authMiddleware;
