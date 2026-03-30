import { useState, useEffect } from "react";
import { getOrders, updateOrderStatus, assignShipper, getShippers } from "../../api/adminApi";

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [shippers, setShippers] = useState([]);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const [ordRes, shipRes] = await Promise.all([getOrders(), getShippers()]);
      setOrders(ordRes.data);
      setShippers(shipRes.data);
    } catch { setError("Failed to load"); }
  };

  useEffect(() => { load(); }, []);

  const handleStatus = async (id, status) => {
    try { await updateOrderStatus(id, status); load(); }
    catch { setError("Update failed"); }
  };

  const handleAssign = async (id, shipperId) => {
    if (!shipperId) return;
    try { await assignShipper(id, Number(shipperId)); load(); }
    catch { setError("Assign failed"); }
  };

  const statusColors = {
    pending: "bg-gray-200 text-gray-700",
    preparing: "bg-yellow-200 text-yellow-800",
    delivering: "bg-blue-200 text-blue-800",
    completed: "bg-green-200 text-green-800",
    cancelled: "bg-red-200 text-red-800",
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Orders</h2>
      {error && <p className="text-red-500 mb-2">{error}</p>}

      {orders.length === 0 ? (
        <p className="text-gray-500">No orders yet.</p>
      ) : (
        <table className="w-full bg-white rounded shadow">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-3 text-left">ID</th>
              <th className="p-3 text-left">Customer</th>
              <th className="p-3 text-left">Restaurant</th>
              <th className="p-3 text-left">Total</th>
              <th className="p-3 text-left">Status</th>
              <th className="p-3 text-left">Shipper</th>
              <th className="p-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <tr key={order.id} className="border-t">
                <td className="p-3">{order.id}</td>
                <td className="p-3">{order.user_name || "N/A"}</td>
                <td className="p-3">{order.restaurant_name || "N/A"}</td>
                <td className="p-3">{Number(order.total_amount).toLocaleString()} VND</td>
                <td className="p-3">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${statusColors[order.status] || ""}`}>
                    {order.status}
                  </span>
                </td>
                <td className="p-3">
                  <select
                    value={order.shipper_id || ""}
                    onChange={e => handleAssign(order.id, e.target.value)}
                    className="border p-1 rounded text-sm"
                  >
                    <option value="">-- Assign --</option>
                    {shippers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </td>
                <td className="p-3">
                  <select
                    value={order.status}
                    onChange={e => handleStatus(order.id, e.target.value)}
                    className="border p-1 rounded text-sm"
                  >
                    {["pending", "preparing", "delivering", "completed", "cancelled"].map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
