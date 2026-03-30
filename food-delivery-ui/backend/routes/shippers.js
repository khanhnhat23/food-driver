const express = require("express");
const router = express.Router();
const db = require("../db");
const { verifyToken, requireAdmin } = require("../middleware/admin");

// GET all shippers
router.get("/", verifyToken, requireAdmin, (req, res) => {
  db.query("SELECT * FROM shippers ORDER BY created_at DESC", (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json(results);
  });
});

// CREATE shipper
router.post("/", verifyToken, requireAdmin, (req, res) => {
  const { name, phone, vehicle_type, status } = req.body;
  if (!name) return res.status(400).json({ message: "Name is required" });

  db.query(
    "INSERT INTO shippers (name, phone, vehicle_type, status) VALUES (?, ?, ?, ?)",
    [name, phone || null, vehicle_type || null, status || "available"],
    (err, result) => {
      if (err) return res.status(500).json({ message: "Database error" });
      res.json({ message: "Shipper created", id: result.insertId });
    }
  );
});

// UPDATE shipper
router.put("/:id", verifyToken, requireAdmin, (req, res) => {
  const { name, phone, vehicle_type, status } = req.body;
  if (!name) return res.status(400).json({ message: "Name is required" });

  db.query(
    "UPDATE shippers SET name = ?, phone = ?, vehicle_type = ?, status = ? WHERE id = ?",
    [name, phone || null, vehicle_type || null, status || "available", req.params.id],
    (err, result) => {
      if (err) return res.status(500).json({ message: "Database error" });
      if (result.affectedRows === 0) return res.status(404).json({ message: "Not found" });
      res.json({ message: "Shipper updated" });
    }
  );
});

// DELETE shipper
router.delete("/:id", verifyToken, requireAdmin, (req, res) => {
  db.query("DELETE FROM shippers WHERE id = ?", [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0) return res.status(404).json({ message: "Not found" });
    res.json({ message: "Shipper deleted" });
  });
});

module.exports = router;
