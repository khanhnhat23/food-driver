import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getOrders, getOrder } from "../api/userApi";

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800",
  preparing: "bg-blue-100 text-blue-800",
  delivering: "bg-purple-100 text-purple-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

export default function Orders({ cartCount }) {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await getOrders();
      setOrders(res.data);
    } catch (err) {
      console.error("Failed to fetch orders:", err);
    } finally {
      setLoading(false);
    }
  };

  const viewDetail = async (orderId) => {
    if (selectedOrder?.id === orderId) {
      setSelectedOrder(null);
      return;
    }
    setDetailLoading(true);
    try {
      const res = await getOrder(orderId);
      setSelectedOrder(res.data);
    } catch (err) {
      console.error("Failed to fetch order detail:", err);
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="bg-stone-50 min-h-screen font-sans">
      {/* Navbar */}
      <nav className="bg-stone-900 text-amber-500 px-6 py-5 flex justify-between items-center shadow-md">
        <Link to="/home" className="text-2xl font-serif tracking-widest uppercase">Grand Dining</Link>
        <div className="flex items-center gap-4">
          <Link
            to="/home"
            className="text-amber-500 hover:text-amber-400 transition-colors text-sm tracking-wider uppercase"
          >
            Menu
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

      <div className="max-w-4xl mx-auto px-4 mt-10 pb-16">
        <h2 className="text-3xl font-serif text-stone-800 mb-8 text-center">My Orders</h2>

        {loading ? (
          <div className="text-center py-20 text-stone-400">Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-stone-400 mb-6">You haven't placed any orders yet</p>
            <Link
              to="/home"
              className="bg-stone-900 text-amber-500 px-8 py-3 text-sm tracking-widest uppercase hover:bg-stone-800 transition inline-block"
            >
              Browse Restaurants
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-white shadow-sm border border-stone-100">
                <div
                  className="p-5 flex items-center justify-between cursor-pointer hover:bg-stone-50 transition"
                  onClick={() => viewDetail(order.id)}
                >
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-serif text-stone-800">Order #{order.id}</h3>
                      <span className={`text-xs px-3 py-1 rounded-full font-medium uppercase tracking-wider ${statusColors[order.status] || "bg-stone-100 text-stone-600"}`}>
                        {order.status}
                      </span>
                    </div>
                    <p className="text-stone-400 text-sm">
                      {order.restaurant_name} &bull; {new Date(order.created_at).toLocaleDateString("vi-VN", {
                        year: "numeric",
                        month: "2-digit",
                        day: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                    {order.shipper_name && (
                      <p className="text-stone-400 text-xs mt-1">Shipper: {order.shipper_name}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-amber-600 font-bold text-lg">
                      {Number(order.total_amount).toLocaleString()} VND
                    </p>
                    <p className="text-stone-400 text-xs mt-1">
                      {selectedOrder?.id === order.id ? "Hide details" : "View details"}
                    </p>
                  </div>
                </div>

                {/* Order Detail */}
                {selectedOrder?.id === order.id && (
                  <div className="border-t border-stone-100 p-5 bg-stone-50">
                    {detailLoading ? (
                      <p className="text-stone-400 text-sm">Loading...</p>
                    ) : (
                      <div>
                        <h4 className="text-sm font-bold text-stone-600 uppercase tracking-wider mb-3">
                          Order Items
                        </h4>
                        {selectedOrder.items?.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-3 mb-3">
                            <img
                              src={item.image_url || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=60&q=80"}
                              alt={item.item_name}
                              className="w-12 h-12 object-cover rounded"
                            />
                            <div className="flex-1">
                              <p className="text-stone-800 text-sm">{item.item_name || "Item"}</p>
                              <p className="text-stone-400 text-xs">
                                {Number(item.price).toLocaleString()} VND x {item.quantity}
                              </p>
                            </div>
                            <p className="text-stone-800 text-sm font-medium">
                              {(Number(item.price) * item.quantity).toLocaleString()} VND
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
