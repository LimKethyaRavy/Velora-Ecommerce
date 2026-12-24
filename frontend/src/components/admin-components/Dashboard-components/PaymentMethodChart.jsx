import React from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";

const COLORS = {
  bakong_khqr: "#8B5CF6",
  cash_on_delivery: "#10B981",
};

const LABELS = {
  bakong_khqr: "Bakong KHQR",
  cash_on_delivery: "Cash on Delivery",
};

const PaymentMethodChart = ({ data = [] }) => {
  const chartData = data.map((item) => ({
    name: LABELS[item.payment_method] || item.payment_method,
    value: Number(item.total),
    method: item.payment_method,
  }));

  const totalPayments = chartData.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-6">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Payment Methods</h2>
        <p className="mt-1 text-sm text-gray-400">
          Customer payment method distribution
        </p>
      </div>

      <div className="relative h-72">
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
                  fill={COLORS[entry.method] || "#9CA3AF"}
                />
              ))}
            </Pie>

            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-gray-900">
            {totalPayments}
          </span>
          <span className="text-xs text-gray-400">Total Payments</span>
        </div>
      </div>
    </div>
  );
};

export default PaymentMethodChart;
