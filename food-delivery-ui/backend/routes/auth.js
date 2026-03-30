const express = require("express");
const router = express.Router();

const db = require("../db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const jwtUtils = require("../utils/jwt");


// ================= REGISTER =================
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  // ✅ validate
  if (!name || !email || !password) {
    return res.status(400).json({ message: "Please fill all fields" });
  }

  try {
    // ✅ check email tồn tại
    db.query(
      "SELECT * FROM users WHERE email = ?",
      [email],
      async (err, results) => {
        if (err) {
          console.error("DB error:", err);
          return res.status(500).json({ message: "Database error" });
        }

        if (results.length > 0) {
          return res.status(400).json({ message: "Email already exists" });
        }

        // ✅ hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // ✅ insert user
        db.query(
          "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
          [name, email, hashedPassword],
          (err, result) => {
            if (err) {
              console.error("Insert error:", err);
              return res.status(500).json({ message: "Insert failed" });
            }

            res.json({ message: "Register success" });
          }
        );
      }
    );
  } catch (error) {
    console.error("Server error:", error);
    res.status(500).json({ message: "Server error" });
  }
});


// ================= LOGIN (JWT) =================
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  // ✅ check dữ liệu
  if (!email || !password) {
    return res.status(400).json({ message: "Please fill all fields" });
  }

  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    async (err, results) => {
      if (err) {
        console.error("DB error:", err);
        return res.status(500).json({ message: "Database error" });
      }

      if (results.length === 0) {
        return res.status(400).json({ message: "User not found" });
      }

      const user = results[0];

      // ✅ so sánh password
      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        return res.status(400).json({ message: "Wrong password" });
      }

      // ✅ tạo token
      const payload = {
        id: user.id,
        email: user.email,
      };

      const accessToken = jwtUtils.generateAccessToken(payload);
      const refreshToken = jwtUtils.generateRefreshToken(payload);

      res.json({
        message: "Login success",
        accessToken,
        refreshToken,
        role: user.role || "user",
      });
    }
  );
});

// ================= REFRESH TOKEN =================
router.post("/refresh", (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) return res.sendStatus(401);

  jwt.verify(refreshToken, "refresh_secret_key", (err, user) => {
    if (err) return res.sendStatus(403);

    const newAccessToken = jwt.sign(
      { id: user.id, email: user.email },
      "access_secret_key",
      { expiresIn: "15m" }
    );

    res.json({ accessToken: newAccessToken });
  });
});


// ================= EXPORT =================
module.exports = router;