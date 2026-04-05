const express = require("express");
const cors = require("cors");

const app = express();

// ✅ phải đặt trước routes
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const authRoutes = require("./routes/auth");
const restaurantRoutes = require("./routes/restaurants");
const menuItemRoutes = require("./routes/menuItems");
const shipperRoutes = require("./routes/shippers");
const orderRoutes = require("./routes/orders");
const voucherRoutes = require("./routes/vouchers");
const userRoutes = require("./routes/user");
const usersAdminRoutes = require("./routes/users");

app.use("/api/auth", authRoutes);
app.use("/api/admin/restaurants", restaurantRoutes);
app.use("/api/admin/menu-items", menuItemRoutes);
app.use("/api/admin/shippers", shipperRoutes);
app.use("/api/admin/orders", orderRoutes);
app.use("/api/admin/vouchers", voucherRoutes);
app.use("/api/admin/users", usersAdminRoutes);
app.use("/api/user", userRoutes);

// test route
app.get("/", (req, res) => {
  res.send("API is running...");
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});