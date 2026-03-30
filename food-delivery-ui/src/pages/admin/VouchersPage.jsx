import { useState, useEffect } from "react";
import { getVouchers, createVoucher, updateVoucher, deleteVoucher } from "../../api/adminApi";

const emptyForm = { code: "", discount_type: "percentage", discount_value: "", min_order: "", expiry_date: "", usage_limit: "", is_active: true };

export default function VouchersPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ ...emptyForm });
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");

  const load = async () => {
    try { const res = await getVouchers(); setItems(res.data); } catch { setError("Failed to load"); }
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const data = {
      ...form,
      discount_value: Number(form.discount_value),
      min_order: form.min_order ? Number(form.min_order) : 0,
      usage_limit: form.usage_limit ? Number(form.usage_limit) : null,
      expiry_date: form.expiry_date || null,
    };
    try {
      if (editId) { await updateVoucher(editId, data); } else { await createVoucher(data); }
      setForm({ ...emptyForm });
      setEditId(null);
      load();
    } catch (err) { setError(err.response?.data?.message || "Error"); }
  };

  const handleEdit = (item) => {
    setEditId(item.id);
    setForm({
      code: item.code,
      discount_type: item.discount_type,
      discount_value: item.discount_value,
      min_order: item.min_order || "",
      expiry_date: item.expiry_date ? item.expiry_date.split("T")[0] : "",
      usage_limit: item.usage_limit || "",
      is_active: !!item.is_active,
    });
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this voucher?")) return;
    try { await deleteVoucher(id); load(); } catch { setError("Delete failed"); }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Vouchers</h2>
      {error && <p className="text-red-500 mb-2">{error}</p>}

      <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow mb-6 flex flex-wrap gap-3 items-end">
        <input placeholder="Code *" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} className="border p-2 rounded w-[150px]" required />
        <select value={form.discount_type} onChange={e => setForm({ ...form, discount_type: e.target.value })} className="border p-2 rounded">
          <option value="percentage">Percentage (%)</option>
          <option value="fixed">Fixed (VND)</option>
        </select>
        <input placeholder="Value *" type="number" value={form.discount_value} onChange={e => setForm({ ...form, discount_value: e.target.value })} className="border p-2 rounded w-[120px]" required />
        <input placeholder="Min Order" type="number" value={form.min_order} onChange={e => setForm({ ...form, min_order: e.target.value })} className="border p-2 rounded w-[120px]" />
        <input type="date" value={form.expiry_date} onChange={e => setForm({ ...form, expiry_date: e.target.value })} className="border p-2 rounded" title="Expiry Date" />
        <input placeholder="Usage Limit" type="number" value={form.usage_limit} onChange={e => setForm({ ...form, usage_limit: e.target.value })} className="border p-2 rounded w-[120px]" />
        <label className="flex items-center gap-1">
          <input type="checkbox" checked={form.is_active} onChange={e => setForm({ ...form, is_active: e.target.checked })} />
          Active
        </label>
        <button type="submit" className="bg-amber-500 text-white px-6 py-2 rounded hover:bg-amber-600">{editId ? "Update" : "Create"}</button>
        {editId && <button type="button" onClick={() => { setEditId(null); setForm({ ...emptyForm }); }} className="bg-gray-400 text-white px-4 py-2 rounded">Cancel</button>}
      </form>

      <table className="w-full bg-white rounded shadow">
        <thead className="bg-gray-50">
          <tr>
            <th className="p-3 text-left">ID</th>
            <th className="p-3 text-left">Code</th>
            <th className="p-3 text-left">Type</th>
            <th className="p-3 text-left">Value</th>
            <th className="p-3 text-left">Min Order</th>
            <th className="p-3 text-left">Expiry</th>
            <th className="p-3 text-left">Usage</th>
            <th className="p-3 text-left">Active</th>
            <th className="p-3 text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map(item => (
            <tr key={item.id} className="border-t">
              <td className="p-3">{item.id}</td>
              <td className="p-3 font-mono">{item.code}</td>
              <td className="p-3">{item.discount_type}</td>
              <td className="p-3">{item.discount_type === "percentage" ? `${item.discount_value}%` : `${Number(item.discount_value).toLocaleString()} VND`}</td>
              <td className="p-3">{Number(item.min_order).toLocaleString()} VND</td>
              <td className="p-3">{item.expiry_date ? item.expiry_date.split("T")[0] : "N/A"}</td>
              <td className="p-3">{item.used_count}/{item.usage_limit || "Unlimited"}</td>
              <td className="p-3">{item.is_active ? "Yes" : "No"}</td>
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
