import React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const RevenueChart = ({ data = [] }) => {
  const chartData = data.map((item) => ({
    date: item.date,
    revenue: Number(item.total),
  }));

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-6">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900">
          Revenue Overview
        </h2>
        <p className="text-sm text-gray-400 mt-1">
          Confirmed payment revenue over the last 7 days
        </p>
      </div>

      <div className="h-72 animate-in fade-in slide-in-from-bottom-3 duration-700">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" vertical={false} />

            <XAxis dataKey="date" tick={{ fontSize: 12 }} />

            <YAxis tick={{ fontSize: 12 }} />

            <Tooltip />

            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#8B5CF6"
              fill="url(#revenueGradient)"
              strokeWidth={2.5}
              animationDuration={1500}
              animationEasing="ease-in-out"
              animationBegin={300}
              isAnimationActive={true}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default RevenueChart;
