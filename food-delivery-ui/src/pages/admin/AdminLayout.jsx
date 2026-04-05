import { Link, Outlet, useNavigate } from "react-router-dom";

export default function AdminLayout({ setIsAuth }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    setIsAuth(false);
    navigate("/login");
  };

  const links = [
    { to: "/admin/restaurants", label: "Restaurants" },
    { to: "/admin/menu-items", label: "Menu Items" },
    { to: "/admin/shippers", label: "Shippers" },
    { to: "/admin/orders", label: "Orders" },
    { to: "/admin/vouchers", label: "Vouchers" },
    { to: "/admin/users", label: "Users" },
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-stone-900 text-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <h1 className="text-xl font-bold text-amber-500">Admin Panel</h1>
          {links.map((link) => (
            <Link key={link.to} to={link.to} className="text-sm text-gray-300 hover:text-amber-400">
              {link.label}
            </Link>
          ))}
        </div>
        <button onClick={handleLogout} className="text-sm border border-amber-500 text-amber-500 px-4 py-1 rounded hover:bg-amber-500 hover:text-stone-900 transition">
          Logout
        </button>
      </nav>
      <div className="p-6">
        <Outlet />
      </div>
    </div>
  );
}
