const express = require("express");
const router = express.Router();
const db = require("../db");
const { verifyToken, requireAdmin } = require("../middleware/admin");

// GET all orders (with user, restaurant, shipper info)
router.get("/", verifyToken, requireAdmin, (req, res) => {
  const sql = `
    SELECT o.*,
      u.name AS user_name, u.email AS user_email,
      r.name AS restaurant_name,
      s.name AS shipper_name
    FROM orders o
    LEFT JOIN users u ON o.user_id = u.id
    LEFT JOIN restaurants r ON o.restaurant_id = r.id
    LEFT JOIN shippers s ON o.shipper_id = s.id
    ORDER BY o.created_at DESC
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json(results);
  });
});

// GET single order with items
router.get("/:id", verifyToken, requireAdmin, (req, res) => {
  const sqlOrder = `
    SELECT o.*,
      u.name AS user_name, u.email AS user_email,
      r.name AS restaurant_name,
      s.name AS shipper_name
    FROM orders o
    LEFT JOIN users u ON o.user_id = u.id
    LEFT JOIN restaurants r ON o.restaurant_id = r.id
    LEFT JOIN shippers s ON o.shipper_id = s.id
    WHERE o.id = ?
  `;
  db.query(sqlOrder, [req.params.id], (err, orderResults) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (orderResults.length === 0) return res.status(404).json({ message: "Not found" });

    const sqlItems = `
      SELECT oi.*, mi.name AS item_name
      FROM order_items oi
      LEFT JOIN menu_items mi ON oi.menu_item_id = mi.id
      WHERE oi.order_id = ?
    `;
    db.query(sqlItems, [req.params.id], (err2, itemResults) => {
      if (err2) return res.status(500).json({ message: "Database error" });
      res.json({ ...orderResults[0], items: itemResults });
    });
  });
});

// UPDATE order status
router.put("/:id/status", verifyToken, requireAdmin, (req, res) => {
  const { status } = req.body;
  const validStatuses = ["pending", "preparing", "delivering", "completed", "cancelled"];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: "Invalid status. Must be: " + validStatuses.join(", ") });
  }

  db.query(
    "UPDATE orders SET status = ? WHERE id = ?",
    [status, req.params.id],
    (err, result) => {
      if (err) return res.status(500).json({ message: "Database error" });
      if (result.affectedRows === 0) return res.status(404).json({ message: "Not found" });
      res.json({ message: "Order status updated" });
    }
  );
});

// ASSIGN shipper to order
router.put("/:id/assign-shipper", verifyToken, requireAdmin, (req, res) => {
  const { shipper_id } = req.body;
  if (!shipper_id) return res.status(400).json({ message: "shipper_id is required" });

  db.query(
    "UPDATE orders SET shipper_id = ? WHERE id = ?",
    [shipper_id, req.params.id],
    (err, result) => {
      if (err) return res.status(500).json({ message: "Database error" });
      if (result.affectedRows === 0) return res.status(404).json({ message: "Not found" });
      res.json({ message: "Shipper assigned" });
    }
  );
});

// CREATE order (for testing purposes)
router.post("/", verifyToken, requireAdmin, (req, res) => {
  const { user_id, restaurant_id, total_amount, status, items } = req.body;

  db.query(
    "INSERT INTO orders (user_id, restaurant_id, total_amount, status) VALUES (?, ?, ?, ?)",
    [user_id || null, restaurant_id || null, total_amount || 0, status || "pending"],
    (err, result) => {
      if (err) return res.status(500).json({ message: "Database error" });
      const orderId = result.insertId;

      if (items && items.length > 0) {
        const values = items.map(item => [orderId, item.menu_item_id, item.quantity || 1, item.price || 0]);
        db.query(
          "INSERT INTO order_items (order_id, menu_item_id, quantity, price) VALUES ?",
          [values],
          (err2) => {
            if (err2) return res.status(500).json({ message: "Error inserting items" });
            res.json({ message: "Order created", id: orderId });
          }
        );
      } else {
        res.json({ message: "Order created", id: orderId });
      }
    }
  );
});

module.exports = router;
