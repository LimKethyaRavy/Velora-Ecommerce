import React from "react";
import { DotsRing } from "@/components/dots-ring";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";

const COLORS = {
  pending: "#F59E0B",
  processing: "#8B5CF6",
  shipped: "#3B82F6",
  delivered: "#10B981",
  cancelled: "#EF4444",
};
const OrderStatus = ({ data = [], statistics, loading = false }) => {
  const chartData =
    Array.isArray(data) && data.length
      ? data.map((item) => ({
          name: item.status,
          value: Number(item.total),
        }))
      : ["pending", "processing", "shipped", "delivered", "cancelled"]
          .filter((status) => Number(statistics?.[status]) > 0)
          .map((status) => ({
            name: status,
            value: Number(statistics[status]),
          }));

  const totalOrders = chartData.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-6">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Order Status</h2>
        <p className="mt-1 text-sm text-gray-400">
          Overview of all order statuses
        </p>
      </div>

      <div className="relative h-72">
        {loading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/70">
            <DotsRing className="size-8 text-slate-700" />
          </div>
        )}
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={65}
              outerRadius={100}
              paddingAngle={3}
              animationDuration={1200}
              animationEasing="ease-out"
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[entry.name] || "#9CA3AF"}
                />
              ))}
            </Pie>

            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-gray-900">
            {totalOrders}
          </span>
          <span className="text-xs text-gray-400">Total Orders</span>
        </div>
      </div>
    </div>
  );
};

export default OrderStatus;
