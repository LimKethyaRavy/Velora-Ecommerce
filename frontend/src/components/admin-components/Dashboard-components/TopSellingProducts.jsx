import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const TopSellingProducts = ({ data = [] }) => {
  const chartData = data.map((item) => ({
    name: item.name,
    sold: Number(item.total_sold),
  }));

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-6">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900">
          Top Selling Products
        </h2>
        <p className="mt-1 text-sm text-gray-400">
          Products ranked by total quantity sold
        </p>
      </div>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />

            <XAxis
              type="number"
              allowDecimals={false}
              tick={{ fontSize: 12 }}
            />

            <YAxis
              type="category"
              dataKey="name"
              width={110}
              tick={{ fontSize: 11 }}
            />

            <Tooltip formatter={(value) => [`${value} units`, "Sold"]} />

            <Bar
              dataKey="sold"
              fill="#8B5CF6"
              radius={[0, 6, 6, 0]}
              barSize={24}
              animationDuration={1500}
              animationEasing="ease-out"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default TopSellingProducts;
