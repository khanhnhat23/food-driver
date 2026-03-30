const express = require("express");
const router = express.Router();
const db = require("../db");
const { verifyToken, requireAdmin } = require("../middleware/admin");

// GET all vouchers
router.get("/", verifyToken, requireAdmin, (req, res) => {
  db.query("SELECT * FROM vouchers ORDER BY created_at DESC", (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json(results);
  });
});

// CREATE voucher
router.post("/", verifyToken, requireAdmin, (req, res) => {
  const { code, discount_type, discount_value, min_order, expiry_date, usage_limit } = req.body;

  if (!code || !discount_type || discount_value === undefined) {
    return res.status(400).json({ message: "code, discount_type, and discount_value are required" });
  }
  if (!["percentage", "fixed"].includes(discount_type)) {
    return res.status(400).json({ message: "discount_type must be 'percentage' or 'fixed'" });
  }

  db.query(
    "INSERT INTO vouchers (code, discount_type, discount_value, min_order, expiry_date, usage_limit) VALUES (?, ?, ?, ?, ?, ?)",
    [code, discount_type, discount_value, min_order || 0, expiry_date || null, usage_limit || null],
    (err, result) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") {
          return res.status(400).json({ message: "Voucher code already exists" });
        }
        return res.status(500).json({ message: "Database error" });
      }
      res.json({ message: "Voucher created", id: result.insertId });
    }
  );
});

// UPDATE voucher
router.put("/:id", verifyToken, requireAdmin, (req, res) => {
  const { code, discount_type, discount_value, min_order, expiry_date, usage_limit, is_active } = req.body;

  if (!code || !discount_type || discount_value === undefined) {
    return res.status(400).json({ message: "code, discount_type, and discount_value are required" });
  }

  db.query(
    "UPDATE vouchers SET code = ?, discount_type = ?, discount_value = ?, min_order = ?, expiry_date = ?, usage_limit = ?, is_active = ? WHERE id = ?",
    [code, discount_type, discount_value, min_order || 0, expiry_date || null, usage_limit || null, is_active !== false, req.params.id],
    (err, result) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") {
          return res.status(400).json({ message: "Voucher code already exists" });
        }
        return res.status(500).json({ message: "Database error" });
      }
      if (result.affectedRows === 0) return res.status(404).json({ message: "Not found" });
      res.json({ message: "Voucher updated" });
    }
  );
});

// DELETE voucher
router.delete("/:id", verifyToken, requireAdmin, (req, res) => {
  db.query("DELETE FROM vouchers WHERE id = ?", [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0) return res.status(404).json({ message: "Not found" });
    res.json({ message: "Voucher deleted" });
  });
});

module.exports = router;
