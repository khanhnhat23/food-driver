import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getRestaurantRevenue, getRestaurants } from "../../api/adminApi";

export default function RevenuePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [type, setType] = useState("month");
  const [data, setData] = useState([]);
  const [restaurant, setRestaurant] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getRestaurants()
      .then((res) => {
        const found = res.data.find((r) => r.id === Number(id));
        if (found) setRestaurant(found);
      })
      .catch(() => {});
  }, [id]);

  useEffect(() => {
    setError("");
    getRestaurantRevenue(id, type)
      .then((res) => setData(res.data))
      .catch(() => setError("Failed to load revenue data"));
  }, [id, type]);

  const formatCurrency = (value) => {
    return Number(value || 0).toLocaleString("vi-VN") + " VND";
  };

  const totalRevenue = data.reduce((sum, row) => sum + Number(row.total_revenue || 0), 0);
  const totalOrders = data.reduce((sum, row) => sum + Number(row.total_orders || 0), 0);

  return (
    <div>
      <button
        onClick={() => navigate("/admin/restaurants")}
        className="text-amber-600 hover:underline mb-4 inline-block"
      >
        &larr; Back to Restaurants
      </button>

      <h2 className="text-2xl font-bold mb-1">
        Revenue Report
      </h2>
      {restaurant && (
        <p className="text-gray-500 mb-4 text-lg">{restaurant.name}</p>
      )}

      {error && <p className="text-red-500 mb-2">{error}</p>}

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setType("month")}
          className={`px-4 py-2 rounded font-medium ${
            type === "month"
              ? "bg-amber-500 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          By Month
        </button>
        <button
          onClick={() => setType("year")}
          className={`px-4 py-2 rounded font-medium ${
            type === "year"
              ? "bg-amber-500 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          By Year
        </button>
      </div>

      <div className="flex gap-4 mb-6">
        <div className="bg-white rounded shadow p-4 flex-1">
          <p className="text-gray-500 text-sm">Total Revenue</p>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(totalRevenue)}</p>
        </div>
        <div className="bg-white rounded shadow p-4 flex-1">
          <p className="text-gray-500 text-sm">Total Orders</p>
          <p className="text-2xl font-bold text-blue-600">{totalOrders}</p>
        </div>
      </div>

      {data.length === 0 ? (
        <p className="text-gray-500">No revenue data available.</p>
      ) : (
        <table className="w-full bg-white rounded shadow">
          <thead className="bg-gray-50">
            <tr>
              {type === "month" ? (
                <>
                  <th className="p-3 text-left">Month</th>
                  <th className="p-3 text-left">Year</th>
                </>
              ) : (
                <th className="p-3 text-left">Year</th>
              )}
              <th className="p-3 text-left">Orders</th>
              <th className="p-3 text-left">Revenue</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, idx) => (
              <tr key={idx} className="border-t">
                {type === "month" ? (
                  <>
                    <td className="p-3">{row.month}</td>
                    <td className="p-3">{row.year}</td>
                  </>
                ) : (
                  <td className="p-3">{row.year}</td>
                )}
                <td className="p-3">{row.total_orders}</td>
                <td className="p-3 text-green-600 font-medium">
                  {formatCurrency(row.total_revenue)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
