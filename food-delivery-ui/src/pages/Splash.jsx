import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";

export default function Splash() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      const token = localStorage.getItem("accessToken");

      // ✅ nếu đã login → vào home hoặc admin
      if (token) {
        const role = localStorage.getItem("userRole");
        navigate(role === "admin" ? "/admin/restaurants" : "/home");
      } else {
        navigate("/login");
      }
    }, 2000);

    // cleanup tránh memory leak
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-orange-400 to-red-500">
      
      <div className="text-center">
        
        {/* Logo */}
        <img
          src={logo}
          alt="logo"
          className="w-40 mx-auto animate-bounce"
        />

        {/* Title */}
        <h1 className="text-white text-3xl font-bold mt-4">
          Food Delivery
        </h1>

        {/* Loading text */}
        <p className="text-white mt-2 animate-pulse">
          Loading...
        </p>

      </div>

    </div>
  );
}