import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getRestaurant, getMenuItems } from "../api/userApi";

export default function RestaurantMenu({ cart, setCart, cartCount }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [resRestaurant, resMenu] = await Promise.all([
        getRestaurant(id),
        getMenuItems(id),
      ]);
      setRestaurant(resRestaurant.data);
      setMenuItems(resMenu.data);
    } catch (err) {
      console.error("Failed to fetch data:", err);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (item) => {
    setCart((prev) => {
      const existing = prev.find(
        (c) => c.menu_item_id === item.id && c.restaurant_id === Number(id)
      );
      if (existing) {
        return prev.map((c) =>
          c.menu_item_id === item.id && c.restaurant_id === Number(id)
            ? { ...c, quantity: c.quantity + 1 }
            : c
        );
      }
      return [
        ...prev,
        {
          menu_item_id: item.id,
          restaurant_id: Number(id),
          restaurant_name: restaurant?.name || "",
          name: item.name,
          price: Number(item.price),
          image_url: item.image_url,
          quantity: 1,
        },
      ];
    });
  };

  const getItemQuantity = (itemId) => {
    const found = cart.find(
      (c) => c.menu_item_id === itemId && c.restaurant_id === Number(id)
    );
    return found ? found.quantity : 0;
  };

  if (loading) {
    return (
      <div className="bg-stone-50 min-h-screen flex items-center justify-center text-stone-400">
        Loading...
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="bg-stone-50 min-h-screen flex items-center justify-center text-stone-400">
        Restaurant not found
      </div>
    );
  }

  return (
    <div className="bg-stone-50 min-h-screen font-sans">
      {/* Navbar */}
      <nav className="bg-stone-900 text-amber-500 px-6 py-5 flex justify-between items-center shadow-md">
        <Link to="/home" className="text-2xl font-serif tracking-widest uppercase">
          Grand Dining
        </Link>
        <div className="flex items-center gap-4">
          <Link
            to="/orders"
            className="text-amber-500 hover:text-amber-400 transition-colors text-sm tracking-wider uppercase"
          >
            My Orders
          </Link>
          <Link
            to="/cart"
            className="relative border border-amber-500 text-amber-500 px-5 py-2 rounded hover:bg-amber-500 hover:text-stone-900 transition-all duration-300 tracking-wider text-sm"
          >
            CART
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-amber-500 text-stone-900 text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </nav>

      {/* Restaurant Header */}
      <div
        className="relative h-[300px] flex items-end bg-cover bg-center"
        style={{
          backgroundImage: `url('${restaurant.image_url || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1920&q=80"}')`,
        }}
      >
        <div className="absolute inset-0 bg-black bg-opacity-50"></div>
        <div className="relative z-10 p-8 text-white">
          <button
            onClick={() => navigate("/home")}
            className="mb-4 text-amber-500 hover:text-amber-400 text-sm tracking-wider uppercase flex items-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Restaurants
          </button>
          <h1 className="text-4xl font-serif mb-2">{restaurant.name}</h1>
          {restaurant.address && (
            <p className="text-stone-300 text-sm tracking-wide">{restaurant.address}</p>
          )}
          {restaurant.phone && (
            <p className="text-amber-400 text-sm mt-1">{restaurant.phone}</p>
          )}
        </div>
      </div>

      {/* Menu Items */}
      <div className="max-w-6xl mx-auto px-4 mt-10 pb-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-serif text-stone-800 mb-3">Menu</h2>
          <p className="text-stone-500 text-sm tracking-wide">
            {menuItems.length} items available
          </p>
        </div>

        {menuItems.length === 0 ? (
          <div className="text-center py-20 text-stone-400">No menu items available</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {menuItems.map((item) => {
              const qty = getItemQuantity(item.id);
              return (
                <div
                  key={item.id}
                  className="bg-white group shadow-sm hover:shadow-xl transition-shadow duration-300"
                >
                  <div className="overflow-hidden">
                    <img
                      src={item.image_url || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80"}
                      alt={item.name}
                      className="w-full h-56 object-cover transform group-hover:scale-105 transition duration-500 ease-in-out"
                    />
                  </div>
                  <div className="p-5 text-center border-b border-l border-r border-stone-100">
                    <h2 className="font-serif text-lg text-stone-800 mb-1">{item.name}</h2>
                    {item.description && (
                      <p className="text-stone-400 text-xs mb-3 line-clamp-2">{item.description}</p>
                    )}
                    <p className="text-amber-600 font-medium text-lg mb-4">
                      {Number(item.price).toLocaleString()} VND
                    </p>
                    <button
                      onClick={() => addToCart(item)}
                      className="w-full bg-stone-900 text-amber-500 py-3 text-sm tracking-widest uppercase hover:bg-stone-800 transition duration-300"
                    >
                      {qty > 0 ? `In Cart (${qty}) — Add More` : "Add to Cart"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
