import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getRestaurants, createRestaurant, updateRestaurant, deleteRestaurant } from "../../api/adminApi";

export default function RestaurantsPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ name: "", address: "", phone: "", image_url: "" });
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const res = await getRestaurants();
      setItems(res.data);
    } catch { setError("Failed to load"); }
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (editId) {
        await updateRestaurant(editId, form);
      } else {
        await createRestaurant(form);
      }
      setForm({ name: "", address: "", phone: "", image_url: "" });
      setEditId(null);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Error");
    }
  };

  const handleEdit = (item) => {
    setEditId(item.id);
    setForm({ name: item.name, address: item.address || "", phone: item.phone || "", image_url: item.image_url || "" });
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this restaurant?")) return;
    try { await deleteRestaurant(id); load(); } catch { setError("Delete failed"); }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Restaurants</h2>
      {error && <p className="text-red-500 mb-2">{error}</p>}

      <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow mb-6 flex flex-wrap gap-3">
        <input placeholder="Name *" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="border p-2 rounded flex-1 min-w-[200px]" required />
        <input placeholder="Address" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} className="border p-2 rounded flex-1 min-w-[200px]" />
        <input placeholder="Phone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="border p-2 rounded w-[150px]" />
        <input placeholder="Image URL" value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} className="border p-2 rounded flex-1 min-w-[200px]" />
        <button type="submit" className="bg-amber-500 text-white px-6 py-2 rounded hover:bg-amber-600">{editId ? "Update" : "Create"}</button>
        {editId && <button type="button" onClick={() => { setEditId(null); setForm({ name: "", address: "", phone: "", image_url: "" }); }} className="bg-gray-400 text-white px-4 py-2 rounded">Cancel</button>}
      </form>

      <table className="w-full bg-white rounded shadow">
        <thead className="bg-gray-50">
          <tr>
            <th className="p-3 text-left">ID</th>
            <th className="p-3 text-left">Name</th>
            <th className="p-3 text-left">Address</th>
            <th className="p-3 text-left">Phone</th>
            <th className="p-3 text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map(item => (
            <tr key={item.id} className="border-t">
              <td className="p-3">{item.id}</td>
              <td className="p-3">{item.name}</td>
              <td className="p-3">{item.address}</td>
              <td className="p-3">{item.phone}</td>
              <td className="p-3 flex gap-2">
                <button onClick={() => handleEdit(item)} className="text-blue-500 hover:underline">Edit</button>
                <button onClick={() => handleDelete(item.id)} className="text-red-500 hover:underline">Delete</button>
                <button onClick={() => navigate(`/admin/restaurants/${item.id}/revenue`)} className="text-green-600 hover:underline">Revenue</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
