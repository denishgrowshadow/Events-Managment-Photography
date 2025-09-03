const Users = require('../Model/userModel')
const jwt = require('jsonwebtoken');
const authToken = {};

authToken.AdminToken = async (req, res, next) => {
    try {
        const auth1 = req.cookies["admin"];
        const findAdmin = await jwt.verify(auth1, process.env.SECRET_TOKEN);
        if (findAdmin) {
            return next();
        } else {
            res.status(400).json({ error: 'Not Admin......!' });
        }
    } catch (error) {

        return res.redirect("/");
    }
};

authToken.UserToken = async (req, res, next) => {
    try {
        const token = req.cookies.User;
        if (!token) return res.redirect("/");

        const decoded = jwt.verify(token, process.env.SECRET_TOKEN);
        req.user = { userId: decoded.userId };
        next();
    } catch (err) {
        console.error("JWT auth error:", err.message);
        return res.redirect("/login");
    }
};
module.exports = authToken;