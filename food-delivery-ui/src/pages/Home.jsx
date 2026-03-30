import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { getRestaurants } from "../api/userApi";

// Reviews data (static)
const reviewsData = [
  {
    id: 1,
    name: "Eleanor Waldorf",
    avatar: "https://i.pravatar.cc/150?img=1",
    rating: 5,
    text: "An absolutely phenomenal experience. The Wagyu Burger was cooked to perfection, and the delivery was prompt and elegant."
  },
  {
    id: 2,
    name: "Charles Bass",
    avatar: "https://i.pravatar.cc/150?img=11",
    rating: 5,
    text: "The Truffle Mushroom Soup is a must-try. It tastes just like a Michelin-starred restaurant right in my own room."
  },
  {
    id: 3,
    name: "Blair Archibald",
    avatar: "https://i.pravatar.cc/150?img=5",
    rating: 4,
    text: "Very elegant presentation. The aged red wine paired beautifully with the ribeye steak. Highly recommend this service."
  }
];

export default function Home({ setIsAuth, cartCount }) {
  const [restaurants, setRestaurants] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const fetchRestaurants = async () => {
    try {
      const res = await getRestaurants();
      setRestaurants(res.data);
    } catch (err) {
      console.error("Failed to fetch restaurants:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    setIsAuth(false);
    navigate("/login");
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filtered = restaurants.filter(r =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    (r.address && r.address.toLowerCase().includes(search.toLowerCase()))
  );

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
          <button
            onClick={handleLogout}
            className="border border-amber-500 text-amber-500 px-5 py-2 rounded hover:bg-amber-500 hover:text-stone-900 transition-all duration-300 tracking-wider text-sm"
          >
            LOGOUT
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <div
        className="relative h-[450px] flex items-center justify-center bg-cover bg-center"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1920&q=80')" }}
      >
        <div className="absolute inset-0 bg-black bg-opacity-60"></div>

        <div className="relative z-10 bg-white bg-opacity-95 p-8 rounded-sm shadow-2xl max-w-lg w-full mx-4 text-center border-t-4 border-amber-500">
          <h2 className="text-3xl font-serif text-stone-800 mb-2">Room Service</h2>
          <p className="text-stone-500 mb-6 text-sm tracking-wide">Exquisite in-room dining experience</p>

          <div className="relative">
            <input
              type="text"
              placeholder="Search restaurants..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full p-4 border border-stone-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500 text-stone-700 bg-stone-50 placeholder-stone-400"
            />
            <button className="absolute right-2 top-2 bg-stone-900 text-amber-500 px-6 py-2 rounded-sm hover:bg-stone-800 transition-colors">
              Search
            </button>
          </div>
        </div>
      </div>

      {/* Restaurants List */}
      <div className="max-w-6xl mx-auto px-4 mt-12 pb-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-serif text-stone-800 mb-3">Our Restaurants</h2>
          <p className="text-stone-500 text-sm tracking-wide">Choose a restaurant and explore the menu</p>
        </div>

        {loading ? (
          <div className="text-center py-20 text-stone-400">Loading restaurants...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-stone-400">No restaurants found</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map((restaurant) => (
              <Link
                key={restaurant.id}
                to={`/restaurant/${restaurant.id}`}
                className="bg-white group cursor-pointer shadow-sm hover:shadow-xl transition-shadow duration-300"
              >
                <div className="overflow-hidden">
                  <img
                    src={restaurant.image_url || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=400&q=80"}
                    alt={restaurant.name}
                    className="w-full h-56 object-cover transform group-hover:scale-105 transition duration-500 ease-in-out"
                  />
                </div>
                <div className="p-5 text-center border-b border-l border-r border-stone-100">
                  <h2 className="font-serif text-lg text-stone-800 mb-1">{restaurant.name}</h2>
                  {restaurant.address && (
                    <p className="text-stone-400 text-xs tracking-widest uppercase mb-2">{restaurant.address}</p>
                  )}
                  {restaurant.phone && (
                    <p className="text-amber-600 text-sm">{restaurant.phone}</p>
                  )}
                  <button className="mt-4 w-full bg-stone-900 text-amber-500 py-3 text-sm tracking-widest uppercase hover:bg-stone-800 transition duration-300">
                    View Menu
                  </button>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Guest Experiences (Reviews Section) */}
      <div className="bg-stone-100 py-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-serif text-stone-800 mb-3">Guest Experiences</h2>
            <p className="text-stone-500 text-sm tracking-wide">What our esteemed guests are saying</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {reviewsData.map((review) => (
              <div key={review.id} className="bg-white p-8 rounded-sm shadow-sm border border-stone-200">
                <div className="flex text-amber-500 mb-4 text-sm">
                  {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
                </div>
                <p className="text-stone-600 italic mb-6 leading-relaxed">"{review.text}"</p>
                <div className="flex items-center gap-4">
                  <img src={review.avatar} alt={review.name} className="w-12 h-12 rounded-full object-cover border border-stone-200" />
                  <div>
                    <h4 className="font-serif text-stone-800">{review.name}</h4>
                    <p className="text-xs text-stone-400 uppercase tracking-wider">Verified Guest</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-[#1a1a1a] text-stone-300 py-16 relative">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="mb-6 flex flex-col items-center">
            <h2 className="text-3xl font-serif text-white tracking-widest uppercase">
              Grand Dining
            </h2>
            <p className="text-xs tracking-widest mt-2 uppercase text-stone-400">Natural &bull; Food</p>
          </div>

          <p className="text-sm leading-relaxed mb-6 px-4 md:px-12 text-stone-400">
            Grand Dining is a modern and comfortable space, with a sophisticated and classy design. The dining rooms are beautifully and warmly decorated, creating a friendly and impressive atmosphere for our guests.
          </p>

          <p className="text-amber-500 font-medium mb-10 tracking-wide">
            Opening Hours: Mon - Sun (9:00 AM - 10:00 PM)
          </p>

          <div className="flex justify-center mb-12">
            <div className="bg-white rounded-full flex overflow-hidden w-full max-w-lg p-1 shadow-lg">
              <input
                type="email"
                placeholder="Enter your email to receive offers"
                className="w-full px-6 py-3 text-stone-800 focus:outline-none bg-transparent"
              />
              <button className="bg-amber-600 hover:bg-amber-700 text-white font-bold py-3 px-8 rounded-full transition-colors tracking-wider text-sm">
                SUBSCRIBE
              </button>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-6 md:gap-10 text-sm font-bold tracking-wider mb-12 uppercase">
            <a href="#" className="hover:text-amber-500 transition-colors">About Us</a>
            <a href="#" className="hover:text-amber-500 transition-colors">Contact</a>
            <a href="#" className="hover:text-amber-500 transition-colors">Return</a>
            <a href="#" className="hover:text-amber-500 transition-colors">Policy</a>
            <a href="#" className="hover:text-amber-500 transition-colors">Account</a>
          </div>

          <div className="border-t border-stone-800 pt-6">
            <p className="text-xs text-stone-500 tracking-wider">
              &copy; Copyright 2026 belongs to Grand Dining
            </p>
          </div>
        </div>

        <button
          onClick={scrollToTop}
          className="absolute bottom-8 right-8 bg-amber-600 hover:bg-amber-700 text-white w-12 h-12 flex items-center justify-center rounded-full shadow-lg transition-transform hover:-translate-y-1"
          aria-label="Scroll to top"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
          </svg>
        </button>
      </footer>
    </div>
  );
}
