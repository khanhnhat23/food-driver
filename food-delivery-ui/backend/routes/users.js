const express = require("express");
const router = express.Router();
const db = require("../db");
const bcrypt = require("bcrypt");
const { verifyToken, requireAdmin } = require("../middleware/admin");

// GET all users
router.get("/", verifyToken, requireAdmin, (req, res) => {
  db.query(
    "SELECT id, name, email, phone, address, role, created_at FROM users ORDER BY created_at DESC",
    (err, results) => {
      if (err) return res.status(500).json({ message: "Database error" });
      res.json(results);
    }
  );
});

// GET single user
router.get("/:id", verifyToken, requireAdmin, (req, res) => {
  db.query(
    "SELECT id, name, email, phone, address, role, created_at FROM users WHERE id = ?",
    [req.params.id],
    (err, results) => {
      if (err) return res.status(500).json({ message: "Database error" });
      if (results.length === 0) return res.status(404).json({ message: "User not found" });
      res.json(results[0]);
    }
  );
});

// UPDATE user (role, name, phone, address)
router.put("/:id", verifyToken, requireAdmin, (req, res) => {
  const { name, phone, address, role } = req.body;
  if (!name) return res.status(400).json({ message: "Name is required" });

  db.query(
    "UPDATE users SET name = ?, phone = ?, address = ?, role = ? WHERE id = ?",
    [name, phone || null, address || null, role || "user", req.params.id],
    (err, result) => {
      if (err) return res.status(500).json({ message: "Database error" });
      if (result.affectedRows === 0) return res.status(404).json({ message: "User not found" });
      res.json({ message: "User updated" });
    }
  );
});

// DELETE user
router.delete("/:id", verifyToken, requireAdmin, (req, res) => {
  // Prevent admin from deleting themselves
  if (Number(req.params.id) === req.user.id) {
    return res.status(400).json({ message: "Cannot delete your own account" });
  }
  db.query("DELETE FROM users WHERE id = ?", [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0) return res.status(404).json({ message: "User not found" });
    res.json({ message: "User deleted" });
  });
});

// RESET password
router.put("/:id/reset-password", verifyToken, requireAdmin, (req, res) => {
  const { password } = req.body;
  if (!password || password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters" });
  }
  bcrypt.hash(password, 10, (err, hashed) => {
    if (err) return res.status(500).json({ message: "Server error" });
    db.query(
      "UPDATE users SET password = ? WHERE id = ?",
      [hashed, req.params.id],
      (err2, result) => {
        if (err2) return res.status(500).json({ message: "Database error" });
        if (result.affectedRows === 0) return res.status(404).json({ message: "User not found" });
        res.json({ message: "Password reset successfully" });
      }
    );
  });
});

module.exports = router;
