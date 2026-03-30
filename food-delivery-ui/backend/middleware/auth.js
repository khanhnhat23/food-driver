const express = require("express");
const jwt = require("jsonwebtoken");

const router = express.Router();

// ✅ Middleware xác thực token
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers["authorization"];

  if (!authHeader) return res.sendStatus(401);

  const token = authHeader.split(" ")[1];

  jwt.verify(token, "access_secret_key", (err, user) => {
    if (err) return res.sendStatus(403);

    req.user = user;
    next();
  });
};

// ✅ Route protected
router.get("/profile", authMiddleware, (req, res) => {
  res.json({
    message: "Protected data",
    user: req.user,
  });
});

module.exports = router;