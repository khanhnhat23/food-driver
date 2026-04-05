const express = require("express");
const jwt = require("jsonwebtoken");
const db = require("../db");

const router = express.Router();

// Middleware xác thực token
const verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  if (!authHeader) return res.sendStatus(401);

  const token = authHeader.split(" ")[1];
  jwt.verify(token, "access_secret_key", (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// ================= PROFILE =================

// GET user profile
router.get("/profile", verifyToken, (req, res) => {
  db.query("SELECT id, name, email, phone, address FROM users WHERE id = ?", [req.user.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ error: "User not found" });
    res.json(results[0]);
  });
});

// PUT update user profile
router.put("/profile", verifyToken, (req, res) => {
  const { phone, address } = req.body;
  db.query(
    "UPDATE users SET phone = ?, address = ? WHERE id = ?",
    [phone || null, address || null, req.user.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Profile updated" });
    }
  );
});

// ================= RESTAURANTS =================

// GET all restaurants
router.get("/restaurants", (req, res) => {
  db.query("SELECT * FROM restaurants ORDER BY name", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// GET single restaurant
router.get("/restaurants/:id", (req, res) => {
  db.query("SELECT * FROM restaurants WHERE id = ?", [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ error: "Restaurant not found" });
    res.json(results[0]);
  });
});

// ================= MENU ITEMS =================

// GET menu items by restaurant
router.get("/restaurants/:id/menu", (req, res) => {
  db.query(
    "SELECT * FROM menu_items WHERE restaurant_id = ? AND is_available = TRUE ORDER BY name",
    [req.params.id],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results);
    }
  );
});

// ================= ORDERS =================

// GET user's orders
router.get("/orders", verifyToken, (req, res) => {
  const sql = `
    SELECT o.*, r.name AS restaurant_name, s.name AS shipper_name
    FROM orders o
    LEFT JOIN restaurants r ON o.restaurant_id = r.id
    LEFT JOIN shippers s ON o.shipper_id = s.id
    WHERE o.user_id = ?
    ORDER BY o.created_at DESC
  `;
  db.query(sql, [req.user.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// GET single order with items
router.get("/orders/:id", verifyToken, (req, res) => {
  const sqlOrder = `
    SELECT o.*, r.name AS restaurant_name, s.name AS shipper_name
    FROM orders o
    LEFT JOIN restaurants r ON o.restaurant_id = r.id
    LEFT JOIN shippers s ON o.shipper_id = s.id
    WHERE o.id = ? AND o.user_id = ?
  `;
  db.query(sqlOrder, [req.params.id, req.user.id], (err, orderResults) => {
    if (err) return res.status(500).json({ error: err.message });
    if (orderResults.length === 0) return res.status(404).json({ error: "Order not found" });

    const sqlItems = `
      SELECT oi.*, mi.name AS item_name, mi.image_url
      FROM order_items oi
      LEFT JOIN menu_items mi ON oi.menu_item_id = mi.id
      WHERE oi.order_id = ?
    `;
    db.query(sqlItems, [req.params.id], (err2, itemResults) => {
      if (err2) return res.status(500).json({ error: err2.message });
      res.json({ ...orderResults[0], items: itemResults });
    });
  });
});

// POST create order
router.post("/orders", verifyToken, (req, res) => {
  const { restaurant_id, items, voucher_code, payment_method, delivery_address, delivery_phone } = req.body;
  // items = [{ menu_item_id, quantity, price }]

  if (!restaurant_id || !items || items.length === 0) {
    return res.status(400).json({ error: "restaurant_id and items are required" });
  }

  let total_amount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  let discount = 0;

  const processOrder = () => {
    const finalAmount = Math.max(0, total_amount - discount);
    const sqlOrder = "INSERT INTO orders (user_id, restaurant_id, total_amount, status, payment_method, delivery_address, delivery_phone) VALUES (?, ?, ?, 'pending', ?, ?, ?)";
    db.query(sqlOrder, [req.user.id, restaurant_id, finalAmount, payment_method || 'cod', delivery_address || null, delivery_phone || null], (err, result) => {
      if (err) return res.status(500).json({ error: err.message });

      const orderId = result.insertId;
      const values = items.map(item => [orderId, item.menu_item_id, item.quantity, item.price]);
      const sqlItems = "INSERT INTO order_items (order_id, menu_item_id, quantity, price) VALUES ?";

      db.query(sqlItems, [values], (err2) => {
        if (err2) return res.status(500).json({ error: err2.message });

        // If voucher was used, increment used_count
        if (voucher_code) {
          db.query("UPDATE vouchers SET used_count = used_count + 1 WHERE code = ?", [voucher_code]);
        }

        res.status(201).json({ message: "Order created", orderId, total_amount: finalAmount });
      });
    });
  };

  // If voucher_code provided, validate and apply
  if (voucher_code) {
    db.query("SELECT * FROM vouchers WHERE code = ? AND is_active = TRUE", [voucher_code], (err, vouchers) => {
      if (err) return res.status(500).json({ error: err.message });
      if (vouchers.length === 0) return res.status(400).json({ error: "Invalid voucher code" });

      const voucher = vouchers[0];

      // Check expiry
      if (voucher.expiry_date && new Date(voucher.expiry_date) < new Date()) {
        return res.status(400).json({ error: "Voucher has expired" });
      }

      // Check usage limit
      if (voucher.usage_limit !== null && voucher.used_count >= voucher.usage_limit) {
        return res.status(400).json({ error: "Voucher usage limit reached" });
      }

      // Check min order
      if (total_amount < Number(voucher.min_order)) {
        return res.status(400).json({ error: `Minimum order amount is ${Number(voucher.min_order).toLocaleString()} VND` });
      }

      // Calculate discount
      if (voucher.discount_type === "percentage") {
        discount = total_amount * Number(voucher.discount_value) / 100;
      } else {
        discount = Number(voucher.discount_value);
      }

      processOrder();
    });
  } else {
    processOrder();
  }
});

// ================= VOUCHERS =================

// GET available vouchers
router.get("/vouchers", verifyToken, (req, res) => {
  db.query(
    `SELECT id, code, discount_type, discount_value, min_order, expiry_date, usage_limit, used_count
     FROM vouchers
     WHERE is_active = TRUE
       AND (expiry_date IS NULL OR expiry_date >= CURDATE())
       AND (usage_limit IS NULL OR used_count < usage_limit)
     ORDER BY discount_value DESC`,
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results);
    }
  );
});

// POST validate voucher
router.post("/vouchers/validate", verifyToken, (req, res) => {
  const { code, order_total } = req.body;

  db.query("SELECT * FROM vouchers WHERE code = ? AND is_active = TRUE", [code], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(400).json({ error: "Invalid voucher code" });

    const voucher = results[0];

    if (voucher.expiry_date && new Date(voucher.expiry_date) < new Date()) {
      return res.status(400).json({ error: "Voucher has expired" });
    }
    if (voucher.usage_limit !== null && voucher.used_count >= voucher.usage_limit) {
      return res.status(400).json({ error: "Voucher usage limit reached" });
    }
    if (order_total < Number(voucher.min_order)) {
      return res.status(400).json({ error: `Minimum order amount is ${Number(voucher.min_order).toLocaleString()} VND` });
    }

    let discount = 0;
    if (voucher.discount_type === "percentage") {
      discount = order_total * Number(voucher.discount_value) / 100;
    } else {
      discount = Number(voucher.discount_value);
    }

    res.json({
      valid: true,
      discount_type: voucher.discount_type,
      discount_value: Number(voucher.discount_value),
      discount_amount: discount,
      final_total: Math.max(0, order_total - discount),
    });
  });
});

module.exports = router;
