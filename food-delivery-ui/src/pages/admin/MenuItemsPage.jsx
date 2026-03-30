import { useState, useEffect } from "react";
import { getMenuItemsByRestaurant, createMenuItem, updateMenuItem, deleteMenuItem } from "../../api/adminApi";
import { getRestaurants } from "../../api/adminApi";

export default function MenuItemsPage() {
  const [items, setItems] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState("");
  const [form, setForm] = useState({ restaurant_id: "", name: "", description: "", price: "", is_available: true, image_url: "" });
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getRestaurants()
      .then(res => setRestaurants(res.data))
      .catch(() => setError("Failed to load restaurants"));
  }, []);

  const loadItems = async (restaurantId) => {
    if (!restaurantId) {
      setItems([]);
      return;
    }
    try {
      const res = await getMenuItemsByRestaurant(restaurantId);
      setItems(res.data);
    } catch {
      setError("Failed to load menu items");
    }
  };

  const handleSelectRestaurant = (restaurantId) => {
    setSelectedRestaurant(restaurantId);
    setForm(prev => ({ ...prev, restaurant_id: restaurantId }));
    setEditId(null);
    loadItems(restaurantId);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const data = { ...form, price: Number(form.price), restaurant_id: Number(form.restaurant_id || selectedRestaurant) };
    try {
      if (editId) {
        await updateMenuItem(editId, data);
      } else {
        await createMenuItem(data);
      }
      setForm({ restaurant_id: selectedRestaurant, name: "", description: "", price: "", is_available: true, image_url: "" });
      setEditId(null);
      loadItems(selectedRestaurant);
    } catch (err) {
      setError(err.response?.data?.message || "Error");
    }
  };

  const handleEdit = (item) => {
    setEditId(item.id);
    setForm({
      restaurant_id: item.restaurant_id,
      name: item.name,
      description: item.description || "",
      price: item.price,
      is_available: !!item.is_available,
      image_url: item.image_url || "",
    });
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this menu item?")) return;
    try { await deleteMenuItem(id); loadItems(selectedRestaurant); } catch { setError("Delete failed"); }
  };

  const selectedRestaurantName = restaurants.find(r => String(r.id) === String(selectedRestaurant))?.name;

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Menu Items</h2>
      {error && <p className="text-red-500 mb-2">{error}</p>}

      <div className="bg-white p-4 rounded shadow mb-6">
        <label className="font-semibold mr-3">Select Restaurant:</label>
        <select
          value={selectedRestaurant}
          onChange={e => handleSelectRestaurant(e.target.value)}
          className="border p-2 rounded min-w-[300px]"
        >
          <option value="">-- Choose a restaurant --</option>
          {restaurants.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
      </div>

      {selectedRestaurant && (
        <>
          <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow mb-6 flex flex-wrap gap-3 items-end">
            <input placeholder="Name *" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="border p-2 rounded flex-1 min-w-[200px]" required />
            <input placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="border p-2 rounded flex-1 min-w-[200px]" />
            <input placeholder="Price *" type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} className="border p-2 rounded w-[120px]" required />
            <label className="flex items-center gap-1">
              <input type="checkbox" checked={form.is_available} onChange={e => setForm({ ...form, is_available: e.target.checked })} />
              Available
            </label>
            <input placeholder="Image URL" value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} className="border p-2 rounded flex-1 min-w-[200px]" />
            <button type="submit" className="bg-amber-500 text-white px-6 py-2 rounded hover:bg-amber-600">{editId ? "Update" : "Create"}</button>
            {editId && <button type="button" onClick={() => { setEditId(null); setForm({ restaurant_id: selectedRestaurant, name: "", description: "", price: "", is_available: true, image_url: "" }); }} className="bg-gray-400 text-white px-4 py-2 rounded">Cancel</button>}
          </form>

          <h3 className="text-lg font-semibold mb-3">Menu items of: {selectedRestaurantName}</h3>
          <table className="w-full bg-white rounded shadow">
            <thead className="bg-gray-50">
              <tr>
                <th className="p-3 text-left">ID</th>
                <th className="p-3 text-left">Name</th>
                <th className="p-3 text-left">Description</th>
                <th className="p-3 text-left">Price</th>
                <th className="p-3 text-left">Available</th>
                <th className="p-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr><td colSpan="6" className="p-3 text-center text-gray-400">No menu items found for this restaurant.</td></tr>
              ) : (
                items.map(item => (
                  <tr key={item.id} className="border-t">
                    <td className="p-3">{item.id}</td>
                    <td className="p-3">{item.name}</td>
                    <td className="p-3">{item.description || "-"}</td>
                    <td className="p-3">{Number(item.price).toLocaleString()} VND</td>
                    <td className="p-3">{item.is_available ? "Yes" : "No"}</td>
                    <td className="p-3 flex gap-2">
                      <button onClick={() => handleEdit(item)} className="text-blue-500 hover:underline">Edit</button>
                      <button onClick={() => handleDelete(item.id)} className="text-red-500 hover:underline">Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </>
      )}

      {!selectedRestaurant && (
        <p className="text-gray-400 text-center mt-10">Please select a restaurant to view its menu items.</p>
      )}
    </div>
  );
}
