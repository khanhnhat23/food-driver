import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createOrder, validateVoucher } from "../api/userApi";

export default function Cart({ cart, setCart, cartCount }) {
  const navigate = useNavigate();
  const [voucherCode, setVoucherCode] = useState("");
  const [voucherInfo, setVoucherInfo] = useState(null);
  const [voucherError, setVoucherError] = useState("");
  const [orderLoading, setOrderLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);

  // Group cart items by restaurant
  const grouped = cart.reduce((acc, item) => {
    const key = item.restaurant_id;
    if (!acc[key]) {
      acc[key] = { restaurant_id: key, restaurant_name: item.restaurant_name, items: [] };
    }
    acc[key].items.push(item);
    return acc;
  }, {});
  const groups = Object.values(grouped);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = voucherInfo ? voucherInfo.discount_amount : 0;
  const total = Math.max(0, subtotal - discount);

  const updateQuantity = (menu_item_id, restaurant_id, delta) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.menu_item_id === menu_item_id && c.restaurant_id === restaurant_id
            ? { ...c, quantity: c.quantity + delta }
            : c
        )
        .filter((c) => c.quantity > 0)
    );
    // Reset voucher when cart changes
    setVoucherInfo(null);
    setVoucherError("");
  };

  const removeItem = (menu_item_id, restaurant_id) => {
    setCart((prev) => prev.filter((c) => !(c.menu_item_id === menu_item_id && c.restaurant_id === restaurant_id)));
    setVoucherInfo(null);
    setVoucherError("");
  };

  const handleApplyVoucher = async () => {
    if (!voucherCode.trim()) return;
    setVoucherError("");
    setVoucherInfo(null);
    try {
      const res = await validateVoucher(voucherCode.trim(), subtotal);
      setVoucherInfo(res.data);
    } catch (err) {
      setVoucherError(err.response?.data?.error || "Invalid voucher");
    }
  };

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;
    setOrderLoading(true);

    try {
      // Place one order per restaurant
      const results = [];
      for (const group of groups) {
        const orderData = {
          restaurant_id: group.restaurant_id,
          items: group.items.map((item) => ({
            menu_item_id: item.menu_item_id,
            quantity: item.quantity,
            price: item.price,
          })),
          voucher_code: voucherInfo ? voucherCode.trim() : undefined,
        };
        const res = await createOrder(orderData);
        results.push(res.data);
      }

      setOrderSuccess(results);
      setCart([]);
      setVoucherCode("");
      setVoucherInfo(null);
    } catch (err) {
      alert(err.response?.data?.error || "Failed to place order");
    } finally {
      setOrderLoading(false);
    }
  };

  if (orderSuccess) {
    return (
      <div className="bg-stone-50 min-h-screen font-sans">
        <nav className="bg-stone-900 text-amber-500 px-6 py-5 flex justify-between items-center shadow-md">
          <Link to="/home" className="text-2xl font-serif tracking-widest uppercase">Grand Dining</Link>
        </nav>
        <div className="max-w-lg mx-auto mt-20 text-center">
          <div className="bg-white p-10 shadow-lg border-t-4 border-amber-500">
            <div className="text-5xl mb-4">&#10003;</div>
            <h2 className="text-2xl font-serif text-stone-800 mb-4">Order Placed Successfully!</h2>
            <p className="text-stone-500 mb-8">
              {orderSuccess.length === 1
                ? `Order #${orderSuccess[0].orderId} has been placed.`
                : `${orderSuccess.length} orders have been placed.`}
            </p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => navigate("/orders")}
                className="bg-stone-900 text-amber-500 px-8 py-3 text-sm tracking-widest uppercase hover:bg-stone-800 transition"
              >
                View Orders
              </button>
              <button
                onClick={() => navigate("/home")}
                className="border border-stone-900 text-stone-900 px-8 py-3 text-sm tracking-widest uppercase hover:bg-stone-100 transition"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-stone-50 min-h-screen font-sans">
      {/* Navbar */}
      <nav className="bg-stone-900 text-amber-500 px-6 py-5 flex justify-between items-center shadow-md">
        <Link to="/home" className="text-2xl font-serif tracking-widest uppercase">Grand Dining</Link>
        <div className="flex items-center gap-4">
          <Link
            to="/orders"
            className="text-amber-500 hover:text-amber-400 transition-colors text-sm tracking-wider uppercase"
          >
            My Orders
          </Link>
          <Link
            to="/home"
            className="border border-amber-500 text-amber-500 px-5 py-2 rounded hover:bg-amber-500 hover:text-stone-900 transition-all duration-300 tracking-wider text-sm"
          >
            MENU
          </Link>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 mt-10 pb-16">
        <h2 className="text-3xl font-serif text-stone-800 mb-8 text-center">Your Cart</h2>

        {cart.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-stone-400 mb-6">Your cart is empty</p>
            <button
              onClick={() => navigate("/home")}
              className="bg-stone-900 text-amber-500 px-8 py-3 text-sm tracking-widest uppercase hover:bg-stone-800 transition"
            >
              Browse Restaurants
            </button>
          </div>
        ) : (
          <>
            {/* Cart Items grouped by restaurant */}
            {groups.map((group) => (
              <div key={group.restaurant_id} className="mb-8">
                <h3 className="font-serif text-lg text-stone-700 mb-4 border-b border-stone-200 pb-2">
                  {group.restaurant_name}
                </h3>
                {group.items.map((item) => (
                  <div
                    key={`${item.restaurant_id}-${item.menu_item_id}`}
                    className="flex items-center gap-4 bg-white p-4 mb-3 shadow-sm border border-stone-100"
                  >
                    <img
                      src={item.image_url || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=100&q=80"}
                      alt={item.name}
                      className="w-20 h-20 object-cover rounded"
                    />
                    <div className="flex-1">
                      <h4 className="font-serif text-stone-800">{item.name}</h4>
                      <p className="text-amber-600 text-sm">{item.price.toLocaleString()} VND</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => updateQuantity(item.menu_item_id, item.restaurant_id, -1)}
                        className="w-8 h-8 border border-stone-300 rounded flex items-center justify-center text-stone-600 hover:bg-stone-100"
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.menu_item_id, item.restaurant_id, 1)}
                        className="w-8 h-8 border border-stone-300 rounded flex items-center justify-center text-stone-600 hover:bg-stone-100"
                      >
                        +
                      </button>
                    </div>
                    <p className="w-28 text-right font-medium text-stone-800">
                      {(item.price * item.quantity).toLocaleString()} VND
                    </p>
                    <button
                      onClick={() => removeItem(item.menu_item_id, item.restaurant_id)}
                      className="text-red-400 hover:text-red-600 ml-2"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            ))}

            {/* Voucher */}
            <div className="bg-white p-6 shadow-sm border border-stone-100 mb-6">
              <h3 className="font-serif text-lg text-stone-700 mb-4">Voucher Code</h3>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={voucherCode}
                  onChange={(e) => setVoucherCode(e.target.value)}
                  placeholder="Enter voucher code"
                  className="flex-1 p-3 border border-stone-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
                <button
                  onClick={handleApplyVoucher}
                  className="bg-stone-900 text-amber-500 px-6 py-3 text-sm tracking-widest uppercase hover:bg-stone-800 transition"
                >
                  Apply
                </button>
              </div>
              {voucherError && <p className="text-red-500 text-sm mt-2">{voucherError}</p>}
              {voucherInfo && (
                <p className="text-green-600 text-sm mt-2">
                  Discount: -{voucherInfo.discount_amount.toLocaleString()} VND
                  {voucherInfo.discount_type === "percentage" && ` (${voucherInfo.discount_value}%)`}
                </p>
              )}
            </div>

            {/* Summary */}
            <div className="bg-white p-6 shadow-sm border border-stone-100">
              <div className="flex justify-between mb-3">
                <span className="text-stone-500">Subtotal ({cartCount} items)</span>
                <span className="text-stone-800 font-medium">{subtotal.toLocaleString()} VND</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between mb-3">
                  <span className="text-green-600">Discount</span>
                  <span className="text-green-600 font-medium">-{discount.toLocaleString()} VND</span>
                </div>
              )}
              <div className="flex justify-between border-t border-stone-200 pt-3 mt-3">
                <span className="text-stone-800 font-serif text-lg">Total</span>
                <span className="text-amber-600 font-bold text-xl">{total.toLocaleString()} VND</span>
              </div>
              <button
                onClick={handlePlaceOrder}
                disabled={orderLoading}
                className="w-full mt-6 bg-stone-900 text-amber-500 py-4 text-sm tracking-widest uppercase hover:bg-stone-800 transition disabled:opacity-50"
              >
                {orderLoading ? "Placing Order..." : "Place Order"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
