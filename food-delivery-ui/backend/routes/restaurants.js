const express = require("express");
const router = express.Router();
const db = require("../db");
const { verifyToken, requireAdmin } = require("../middleware/admin");

// GET all restaurants
router.get("/", verifyToken, requireAdmin, (req, res) => {
  db.query("SELECT * FROM restaurants ORDER BY created_at DESC", (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json(results);
  });
});

// GET revenue report for a restaurant (must be before /:id)
router.get("/:id/revenue", verifyToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  const { type } = req.query; // 'month' or 'year'

  let selectDate, groupBy, orderBy;
  if (type === "year") {
    selectDate = "YEAR(o.created_at) AS year";
    groupBy = "YEAR(o.created_at)";
    orderBy = "year DESC";
  } else {
    selectDate = "YEAR(o.created_at) AS year, MONTH(o.created_at) AS month";
    groupBy = "YEAR(o.created_at), MONTH(o.created_at)";
    orderBy = "year DESC, month DESC";
  }

  const sql = `
    SELECT ${selectDate},
      COUNT(o.id) AS total_orders,
      SUM(o.total_amount) AS total_revenue
    FROM orders o
    WHERE o.restaurant_id = ? AND o.status = 'completed'
    GROUP BY ${groupBy}
    ORDER BY ${orderBy}
  `;

  db.query(sql, [id], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json(results);
  });
});

// GET single restaurant
router.get("/:id", verifyToken, requireAdmin, (req, res) => {
  db.query("SELECT * FROM restaurants WHERE id = ?", [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (results.length === 0) return res.status(404).json({ message: "Not found" });
    res.json(results[0]);
  });
});

// CREATE restaurant
router.post("/", verifyToken, requireAdmin, (req, res) => {
  const { name, address, phone, image_url } = req.body;
  if (!name) return res.status(400).json({ message: "Name is required" });

  db.query(
    "INSERT INTO restaurants (name, address, phone, image_url) VALUES (?, ?, ?, ?)",
    [name, address || null, phone || null, image_url || null],
    (err, result) => {
      if (err) return res.status(500).json({ message: "Database error" });
      res.json({ message: "Restaurant created", id: result.insertId });
    }
  );
});

// UPDATE restaurant
router.put("/:id", verifyToken, requireAdmin, (req, res) => {
  const { name, address, phone, image_url } = req.body;
  if (!name) return res.status(400).json({ message: "Name is required" });

  db.query(
    "UPDATE restaurants SET name = ?, address = ?, phone = ?, image_url = ? WHERE id = ?",
    [name, address || null, phone || null, image_url || null, req.params.id],
    (err, result) => {
      if (err) return res.status(500).json({ message: "Database error" });
      if (result.affectedRows === 0) return res.status(404).json({ message: "Not found" });
      res.json({ message: "Restaurant updated" });
    }
  );
});

// DELETE restaurant
router.delete("/:id", verifyToken, requireAdmin, (req, res) => {
  db.query("DELETE FROM restaurants WHERE id = ?", [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0) return res.status(404).json({ message: "Not found" });
    res.json({ message: "Restaurant deleted" });
  });
});

module.exports = router;
