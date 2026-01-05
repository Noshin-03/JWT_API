const jwt = require("jsonwebtoken");

const SECRET_KEY = "your_super_secret_key_12345";

function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];

    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
    return res.status(401).json({ 
        error: "Access denied. No token provided." 
    });
    }

    jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) {
        return res.status(403).json({ 
        error: "Invalid or expired token." 
        });
    }

    req.user = decoded;

    next();
    });
}

module.exports = authenticateToken;