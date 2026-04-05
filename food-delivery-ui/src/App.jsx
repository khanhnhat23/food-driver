import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState } from "react";
import Home from "./pages/Home";
import Splash from "./pages/Splash";
import Login from "./pages/Login";
import Register from "./pages/Register";
import RestaurantMenu from "./pages/RestaurantMenu";
import Cart from "./pages/Cart";
import Orders from "./pages/Orders";
import AdminLayout from "./pages/admin/AdminLayout";
import RestaurantsPage from "./pages/admin/RestaurantsPage";
import MenuItemsPage from "./pages/admin/MenuItemsPage";
import ShippersPage from "./pages/admin/ShippersPage";
import OrdersPage from "./pages/admin/OrdersPage";
import VouchersPage from "./pages/admin/VouchersPage";
import RevenuePage from "./pages/admin/RevenuePage";
import UsersPage from "./pages/admin/UsersPage";

function App() {
  const [isAuth, setIsAuth] = useState(!!localStorage.getItem("accessToken"));
  const isAdmin = localStorage.getItem("userRole") === "admin";
  const [cart, setCart] = useState([]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <BrowserRouter>
      <Routes>

        {/* Splash */}
        <Route path="/" element={<Splash />} />

        {/* Home - Restaurants list */}
        <Route
          path="/home"
          element={
            isAuth ? <Home setIsAuth={setIsAuth} cartCount={cartCount} /> : <Navigate to="/login" />
          }
        />

        {/* Restaurant Menu */}
        <Route
          path="/restaurant/:id"
          element={
            isAuth ? <RestaurantMenu cart={cart} setCart={setCart} cartCount={cartCount} /> : <Navigate to="/login" />
          }
        />

        {/* Cart */}
        <Route
          path="/cart"
          element={
            isAuth ? <Cart cart={cart} setCart={setCart} cartCount={cartCount} /> : <Navigate to="/login" />
          }
        />

        {/* Orders */}
        <Route
          path="/orders"
          element={
            isAuth ? <Orders cartCount={cartCount} /> : <Navigate to="/login" />
          }
        />

        {/* Login */}
        <Route
          path="/login"
          element={
            isAuth ? (
              isAdmin ? <Navigate to="/admin/restaurants" /> : <Navigate to="/home" />
            ) : (
              <Login setIsAuth={setIsAuth} />
            )
          }
        />

        {/* Register */}
        <Route
          path="/register"
          element={
            isAuth ? <Navigate to="/home" /> : <Register />
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            isAuth && isAdmin ? <AdminLayout setIsAuth={setIsAuth} /> : <Navigate to="/login" />
          }
        >
          <Route index element={<Navigate to="/admin/restaurants" />} />
          <Route path="restaurants" element={<RestaurantsPage />} />
          <Route path="menu-items" element={<MenuItemsPage />} />
          <Route path="shippers" element={<ShippersPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="vouchers" element={<VouchersPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="restaurants/:id/revenue" element={<RevenuePage />} />
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;
