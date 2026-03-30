import { useState, useEffect } from "react";
import { getShippers, createShipper, updateShipper, deleteShipper } from "../../api/adminApi";

export default function ShippersPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ name: "", phone: "", vehicle_type: "", status: "available" });
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");

  const load = async () => {
    try { const res = await getShippers(); setItems(res.data); } catch { setError("Failed to load"); }
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (editId) { await updateShipper(editId, form); } else { await createShipper(form); }
      setForm({ name: "", phone: "", vehicle_type: "", status: "available" });
      setEditId(null);
      load();
    } catch (err) { setError(err.response?.data?.message || "Error"); }
  };

  const handleEdit = (item) => {
    setEditId(item.id);
    setForm({ name: item.name, phone: item.phone || "", vehicle_type: item.vehicle_type || "", status: item.status });
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this shipper?")) return;
    try { await deleteShipper(id); load(); } catch { setError("Delete failed"); }
  };

  const statusColor = { available: "text-green-600", busy: "text-yellow-600", offline: "text-gray-400" };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Shippers</h2>
      {error && <p className="text-red-500 mb-2">{error}</p>}

      <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow mb-6 flex flex-wrap gap-3">
        <input placeholder="Name *" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="border p-2 rounded flex-1 min-w-[200px]" required />
        <input placeholder="Phone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="border p-2 rounded w-[150px]" />
        <input placeholder="Vehicle Type" value={form.vehicle_type} onChange={e => setForm({ ...form, vehicle_type: e.target.value })} className="border p-2 rounded w-[150px]" />
        <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="border p-2 rounded">
          <option value="available">Available</option>
          <option value="busy">Busy</option>
          <option value="offline">Offline</option>
        </select>
        <button type="submit" className="bg-amber-500 text-white px-6 py-2 rounded hover:bg-amber-600">{editId ? "Update" : "Create"}</button>
        {editId && <button type="button" onClick={() => { setEditId(null); setForm({ name: "", phone: "", vehicle_type: "", status: "available" }); }} className="bg-gray-400 text-white px-4 py-2 rounded">Cancel</button>}
      </form>

      <table className="w-full bg-white rounded shadow">
        <thead className="bg-gray-50">
          <tr>
            <th className="p-3 text-left">ID</th>
            <th className="p-3 text-left">Name</th>
            <th className="p-3 text-left">Phone</th>
            <th className="p-3 text-left">Vehicle</th>
            <th className="p-3 text-left">Status</th>
            <th className="p-3 text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map(item => (
            <tr key={item.id} className="border-t">
              <td className="p-3">{item.id}</td>
              <td className="p-3">{item.name}</td>
              <td className="p-3">{item.phone}</td>
              <td className="p-3">{item.vehicle_type}</td>
              <td className={`p-3 font-medium ${statusColor[item.status] || ""}`}>{item.status}</td>
              <td className="p-3 flex gap-2">
                <button onClick={() => handleEdit(item)} className="text-blue-500 hover:underline">Edit</button>
                <button onClick={() => handleDelete(item.id)} className="text-red-500 hover:underline">Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
