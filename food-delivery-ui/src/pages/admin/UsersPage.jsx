import { useState, useEffect } from "react";
import { getUsers, updateUser, deleteUser, resetUserPassword } from "../../api/adminApi";

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({ name: "", phone: "", address: "", role: "" });
  const [resetId, setResetId] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("");

  const load = async () => {
    try {
      const res = await getUsers();
      setUsers(res.data);
    } catch {
      setError("Failed to load users");
    }
  };

  useEffect(() => { load(); }, []);

  const handleEdit = (user) => {
    setEditId(user.id);
    setEditForm({
      name: user.name,
      phone: user.phone || "",
      address: user.address || "",
      role: user.role || "user",
    });
  };

  const handleSave = async () => {
    setError("");
    try {
      await updateUser(editId, editForm);
      setEditId(null);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Update failed");
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    try {
      await deleteUser(id);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Delete failed");
    }
  };

  const handleResetPassword = async () => {
    if (!newPassword || newPassword.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    setError("");
    try {
      await resetUserPassword(resetId, newPassword);
      setResetId(null);
      setNewPassword("");
      alert("Password reset successfully!");
    } catch (err) {
      setError(err.response?.data?.message || "Reset failed");
    }
  };

  const filtered = users.filter((u) => {
    const matchSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      (u.phone && u.phone.includes(search));
    const matchRole = !filterRole || u.role === filterRole;
    return matchSearch && matchRole;
  });

  const roleColor = (role) => {
    return role === "admin"
      ? "bg-amber-100 text-amber-800"
      : "bg-blue-100 text-blue-800";
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Users Management</h2>
      {error && <p className="text-red-500 mb-3">{error}</p>}

      {/* Search & Filter */}
      <div className="bg-white p-4 rounded shadow mb-6 flex flex-wrap gap-3 items-center">
        <input
          placeholder="Search by name, email, phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border p-2 rounded flex-1 min-w-[250px]"
        />
        <select
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
          className="border p-2 rounded"
        >
          <option value="">All Roles</option>
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>
        <span className="text-sm text-gray-500">{filtered.length} users</span>
      </div>

      {/* Reset Password Modal */}
      {resetId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl w-[400px]">
            <h3 className="text-lg font-bold mb-4">Reset Password</h3>
            <p className="text-sm text-gray-500 mb-3">
              User: {users.find((u) => u.id === resetId)?.name}
            </p>
            <input
              type="password"
              placeholder="New password (min 6 chars)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full border p-3 rounded mb-4"
            />
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => { setResetId(null); setNewPassword(""); }}
                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handleResetPassword}
                className="px-4 py-2 bg-amber-500 text-white rounded hover:bg-amber-600"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Users Table */}
      <table className="w-full bg-white rounded shadow">
        <thead className="bg-gray-50">
          <tr>
            <th className="p-3 text-left">ID</th>
            <th className="p-3 text-left">Name</th>
            <th className="p-3 text-left">Email</th>
            <th className="p-3 text-left">Phone</th>
            <th className="p-3 text-left">Address</th>
            <th className="p-3 text-left">Role</th>
            <th className="p-3 text-left">Joined</th>
            <th className="p-3 text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((user) => (
            <tr key={user.id} className="border-t">
              {editId === user.id ? (
                <>
                  <td className="p-3">{user.id}</td>
                  <td className="p-3">
                    <input
                      value={editForm.name}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      className="border p-1 rounded w-full"
                    />
                  </td>
                  <td className="p-3 text-gray-400">{user.email}</td>
                  <td className="p-3">
                    <input
                      value={editForm.phone}
                      onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                      className="border p-1 rounded w-full"
                      placeholder="Phone"
                    />
                  </td>
                  <td className="p-3">
                    <input
                      value={editForm.address}
                      onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                      className="border p-1 rounded w-full"
                      placeholder="Address"
                    />
                  </td>
                  <td className="p-3">
                    <select
                      value={editForm.role}
                      onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                      className="border p-1 rounded"
                    >
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="p-3 text-gray-400 text-sm">
                    {new Date(user.created_at).toLocaleDateString("vi-VN")}
                  </td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button onClick={handleSave} className="text-green-600 hover:underline text-sm">Save</button>
                      <button onClick={() => setEditId(null)} className="text-gray-400 hover:underline text-sm">Cancel</button>
                    </div>
                  </td>
                </>
              ) : (
                <>
                  <td className="p-3">{user.id}</td>
                  <td className="p-3 font-medium">{user.name}</td>
                  <td className="p-3 text-gray-600">{user.email}</td>
                  <td className="p-3 text-gray-600">{user.phone || "-"}</td>
                  <td className="p-3 text-gray-600 max-w-[200px] truncate">{user.address || "-"}</td>
                  <td className="p-3">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${roleColor(user.role)}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="p-3 text-gray-400 text-sm">
                    {new Date(user.created_at).toLocaleDateString("vi-VN")}
                  </td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(user)} className="text-blue-500 hover:underline text-sm">Edit</button>
                      <button onClick={() => setResetId(user.id)} className="text-amber-500 hover:underline text-sm">Reset PW</button>
                      <button onClick={() => handleDelete(user.id, user.name)} className="text-red-500 hover:underline text-sm">Delete</button>
                    </div>
                  </td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
