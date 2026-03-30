const express = require("express");
const router = express.Router();
const db = require("../db");
const { verifyToken, requireAdmin } = require("../middleware/admin");

// GET all menu items (with restaurant name)
router.get("/", verifyToken, requireAdmin, (req, res) => {
  const sql = `
    SELECT mi.*, r.name AS restaurant_name
    FROM menu_items mi
    LEFT JOIN restaurants r ON mi.restaurant_id = r.id
    ORDER BY mi.created_at DESC
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json(results);
  });
});

// GET menu items by restaurant
router.get("/restaurant/:restaurantId", verifyToken, requireAdmin, (req, res) => {
  db.query(
    "SELECT * FROM menu_items WHERE restaurant_id = ? ORDER BY name",
    [req.params.restaurantId],
    (err, results) => {
      if (err) return res.status(500).json({ message: "Database error" });
      res.json(results);
    }
  );
});

// CREATE menu item
router.post("/", verifyToken, requireAdmin, (req, res) => {
  const { restaurant_id, name, description, price, is_available, image_url } = req.body;
  if (!restaurant_id || !name || price === undefined) {
    return res.status(400).json({ message: "restaurant_id, name, and price are required" });
  }

  db.query(
    "INSERT INTO menu_items (restaurant_id, name, description, price, is_available, image_url) VALUES (?, ?, ?, ?, ?, ?)",
    [restaurant_id, name, description || null, price, is_available !== false, image_url || null],
    (err, result) => {
      if (err) return res.status(500).json({ message: "Database error" });
      res.json({ message: "Menu item created", id: result.insertId });
    }
  );
});

// UPDATE menu item
router.put("/:id", verifyToken, requireAdmin, (req, res) => {
  const { restaurant_id, name, description, price, is_available, image_url } = req.body;
  if (!restaurant_id || !name || price === undefined) {
    return res.status(400).json({ message: "restaurant_id, name, and price are required" });
  }

  db.query(
    "UPDATE menu_items SET restaurant_id = ?, name = ?, description = ?, price = ?, is_available = ?, image_url = ? WHERE id = ?",
    [restaurant_id, name, description || null, price, is_available !== false, image_url || null, req.params.id],
    (err, result) => {
      if (err) return res.status(500).json({ message: "Database error" });
      if (result.affectedRows === 0) return res.status(404).json({ message: "Not found" });
      res.json({ message: "Menu item updated" });
    }
  );
});

// DELETE menu item
router.delete("/:id", verifyToken, requireAdmin, (req, res) => {
  db.query("DELETE FROM menu_items WHERE id = ?", [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0) return res.status(404).json({ message: "Not found" });
    res.json({ message: "Menu item deleted" });
  });
});

module.exports = router;
