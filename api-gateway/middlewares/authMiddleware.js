const jwt = require("jsonwebtoken");

// Middleware untuk verifikasi token
function verifyToken(req, res, next) {
     const authHeader = req.headers["authorization"];
     const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

     if (!token) return res.status(401).json({ message: "Access token missing" });

     jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
          if (err) return res.status(403).json({ message: "Token Kadaluarsa, Silakan Login Kembali" });
          req.user = user; // simpan info user dari payload JWT
          next();
     });
}

// Middleware untuk hanya admin
function verifyAdmin(req, res, next) {
     if (!req.user || req.user.role !== "admin") {
          return res.status(403).json({ message: "Admin access only" });
     }
     next();
}

module.exports = { verifyToken, verifyAdmin };
