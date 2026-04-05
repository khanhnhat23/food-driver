import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createOrder, validateVoucher, getUserProfile, updateUserProfile, getAvailableVouchers } from "../api/userApi";

export default function Cart({ cart, setCart, cartCount }) {
  const navigate = useNavigate();
  const [voucherCode, setVoucherCode] = useState("");
  const [voucherInfo, setVoucherInfo] = useState(null);
  const [voucherError, setVoucherError] = useState("");
  const [orderLoading, setOrderLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);

  // Available vouchers
  const [availableVouchers, setAvailableVouchers] = useState([]);
  const [showVoucherList, setShowVoucherList] = useState(false);

  // Delivery info
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryPhone, setDeliveryPhone] = useState("");
  const [profileLoaded, setProfileLoaded] = useState(false);

  // Payment method
  const [paymentMethod, setPaymentMethod] = useState("cash");

  // Load user profile and vouchers
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await getUserProfile();
        if (res.data.address) setDeliveryAddress(res.data.address);
        if (res.data.phone) setDeliveryPhone(res.data.phone);
      } catch (err) {
        console.error("Failed to load profile:", err);
      } finally {
        setProfileLoaded(true);
      }
    };
    const loadVouchers = async () => {
      try {
        const res = await getAvailableVouchers();
        setAvailableVouchers(res.data);
      } catch (err) {
        console.error("Failed to load vouchers:", err);
      }
    };
    loadProfile();
    loadVouchers();
  }, []);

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
    setVoucherInfo(null);
    setVoucherCode("");
    setVoucherError("");
  };

  const removeItem = (menu_item_id, restaurant_id) => {
    setCart((prev) => prev.filter((c) => !(c.menu_item_id === menu_item_id && c.restaurant_id === restaurant_id)));
    setVoucherInfo(null);
    setVoucherCode("");
    setVoucherError("");
  };

  const applyVoucher = async (code) => {
    if (!code.trim()) return;
    setVoucherError("");
    setVoucherInfo(null);
    setVoucherCode(code);
    try {
      const res = await validateVoucher(code.trim(), subtotal);
      setVoucherInfo(res.data);
      setShowVoucherList(false);
    } catch (err) {
      setVoucherError(err.response?.data?.error || "Invalid voucher");
    }
  };

  const removeVoucher = () => {
    setVoucherCode("");
    setVoucherInfo(null);
    setVoucherError("");
  };

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;
    if (!deliveryAddress.trim() || !deliveryPhone.trim()) {
      alert("Please enter your delivery address and phone number.");
      return;
    }

    setOrderLoading(true);

    try {
      await updateUserProfile({ address: deliveryAddress.trim(), phone: deliveryPhone.trim() });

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
          payment_method: paymentMethod,
          delivery_address: deliveryAddress.trim(),
          delivery_phone: deliveryPhone.trim(),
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

  // Check if a voucher is eligible based on subtotal
  const isVoucherEligible = (voucher) => {
    return subtotal >= Number(voucher.min_order);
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
            {/* Delivery Info */}
            <div className="bg-white p-6 shadow-sm border border-stone-100 mb-6">
              <h3 className="font-serif text-lg text-stone-700 mb-4">Delivery Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-stone-500 mb-1">Delivery Address *</label>
                  <input
                    type="text"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Enter your delivery address"
                    className="w-full p-3 border border-stone-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-stone-500 mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    value={deliveryPhone}
                    onChange={(e) => setDeliveryPhone(e.target.value)}
                    placeholder="Enter your phone number"
                    className="w-full p-3 border border-stone-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>
            </div>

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
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-serif text-lg text-stone-700">Voucher</h3>
                {voucherInfo && (
                  <button onClick={removeVoucher} className="text-red-400 hover:text-red-600 text-sm">
                    Remove voucher
                  </button>
                )}
              </div>

              {/* Applied voucher */}
              {voucherInfo ? (
                <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-sm">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div className="flex-1">
                    <p className="text-green-800 font-medium">{voucherCode}</p>
                    <p className="text-green-600 text-sm">
                      Discount: -{voucherInfo.discount_amount.toLocaleString()} VND
                      {voucherInfo.discount_type === "percentage" && ` (${voucherInfo.discount_value}%)`}
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  {/* Select voucher button */}
                  <button
                    onClick={() => setShowVoucherList(!showVoucherList)}
                    className="w-full flex items-center justify-between p-4 border border-dashed border-amber-400 rounded-sm hover:bg-amber-50 transition"
                  >
                    <div className="flex items-center gap-3">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                      </svg>
                      <span className="text-stone-600">Select a voucher</span>
                    </div>
                    <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 text-stone-400 transition-transform ${showVoucherList ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {voucherError && <p className="text-red-500 text-sm mt-2">{voucherError}</p>}

                  {/* Voucher list */}
                  {showVoucherList && (
                    <div className="mt-4 space-y-3 max-h-[300px] overflow-y-auto">
                      {availableVouchers.length === 0 ? (
                        <p className="text-stone-400 text-sm text-center py-4">No vouchers available</p>
                      ) : (
                        availableVouchers.map((v) => {
                          const eligible = isVoucherEligible(v);
                          const discountText = v.discount_type === "percentage"
                            ? `${Number(v.discount_value)}% off`
                            : `${Number(v.discount_value).toLocaleString()} VND off`;

                          return (
                            <button
                              key={v.id}
                              onClick={() => eligible && applyVoucher(v.code)}
                              disabled={!eligible}
                              className={`w-full flex items-center gap-4 p-4 rounded-sm border text-left transition-all ${
                                eligible
                                  ? "border-stone-200 hover:border-amber-500 hover:bg-amber-50 cursor-pointer"
                                  : "border-stone-100 bg-stone-50 opacity-50 cursor-not-allowed"
                              }`}
                            >
                              {/* Voucher ticket icon */}
                              <div className={`flex-shrink-0 w-16 h-16 flex items-center justify-center rounded ${
                                eligible ? "bg-amber-500 text-white" : "bg-stone-300 text-white"
                              }`}>
                                {v.discount_type === "percentage" ? (
                                  <span className="text-lg font-bold">{Number(v.discount_value)}%</span>
                                ) : (
                                  <span className="text-xs font-bold leading-tight text-center">{Number(v.discount_value).toLocaleString()}<br/>VND</span>
                                )}
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <p className="font-mono font-bold text-stone-800 tracking-wider">{v.code}</p>
                                </div>
                                <p className="text-amber-600 text-sm font-medium">{discountText}</p>
                                <p className="text-stone-400 text-xs mt-1">
                                  Min order: {Number(v.min_order).toLocaleString()} VND
                                  {v.expiry_date && ` · Expires: ${new Date(v.expiry_date).toLocaleDateString("vi-VN")}`}
                                </p>
                                {!eligible && (
                                  <p className="text-red-400 text-xs mt-1">
                                    Need {(Number(v.min_order) - subtotal).toLocaleString()} VND more
                                  </p>
                                )}
                              </div>

                              {eligible && (
                                <span className="text-amber-500 text-sm font-medium flex-shrink-0">Apply</span>
                              )}
                            </button>
                          );
                        })
                      )}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Payment Method */}
            <div className="bg-white p-6 shadow-sm border border-stone-100 mb-6">
              <h3 className="font-serif text-lg text-stone-700 mb-4">Payment Method</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { value: "cash", label: "Cash", icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg> },
                  { value: "visa", label: "Debit / Visa", icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg> },
                  { value: "momo", label: "MoMo", icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="#A50064"/><circle cx="12" cy="12" r="5" stroke="white" strokeWidth="2" fill="none"/><circle cx="12" cy="12" r="2" fill="white"/></svg> },
                ].map((method) => (
                  <label
                    key={method.value}
                    className={`flex items-center gap-3 p-4 border rounded-sm cursor-pointer transition-all ${
                      paymentMethod === method.value
                        ? "border-amber-500 bg-amber-50"
                        : "border-stone-200 hover:border-stone-400"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={method.value}
                      checked={paymentMethod === method.value}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="accent-amber-500"
                    />
                    <span>{method.icon}</span>
                    <span className="text-sm text-stone-700 font-medium">{method.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Summary */}
            <div className="bg-white p-6 shadow-sm border border-stone-100">
              <div className="flex justify-between mb-3">
                <span className="text-stone-500">Subtotal ({cartCount} items)</span>
                <span className="text-stone-800 font-medium">{subtotal.toLocaleString()} VND</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between mb-3">
                  <span className="text-green-600">Discount ({voucherCode})</span>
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
