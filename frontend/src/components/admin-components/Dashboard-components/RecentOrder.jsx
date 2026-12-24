import React from 'react'
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const statusStyles = {
  pending: "bg-amber-50 text-amber-600",
  processing: "bg-purple-50 text-purple-600",
  shipped: "bg-blue-50 text-blue-600",
  delivered: "bg-green-50 text-green-600",
  cancelled: "bg-red-50 text-red-600",
};

const RecentOrder = ({data = []}) => {
  return (
      <div className="w-full rounded-xl border border-gray-100 bg-white p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Recent Orders
          </h2>
          <p className="mt-1 text-sm text-gray-400">
            Latest customer orders
          </p>
        </div>

        <Link
          to="/admin/admin_order"
          className="flex items-center gap-1 text-sm font-medium text-purple-600 hover:text-purple-700"
        >
          View All
          <ArrowUpRight size={16} />
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-gray-100 text-xs uppercase tracking-wide text-gray-400">
              <th className="pb-3 pr-4">Order ID</th>
              <th className="pb-3 pr-4">Customer</th>
              <th className="pb-3 pr-4">Amount</th>
              <th className="pb-3 pr-4">Payment</th>
              <th className="pb-3">Status</th>
            </tr>
          </thead>

          <tbody>
            {data.length === 0 ? (
              <tr>
                <td
                  colSpan="5"
                  className="py-10 text-center text-sm text-gray-400"
                >
                  No recent orders found.
                </td>
              </tr>
            ) : (
              data.map((order) => (
                <tr
                  key={order.id}
                  className="border-b border-gray-50 last:border-0 hover:bg-gray-50/70"
                >
                  <td className="py-4 pr-4 text-sm font-medium text-gray-800">
                    #ORD-{order.id}
                  </td>

                  <td className="py-4 pr-4">
                    <p className="text-sm font-medium text-gray-800">
                      {order.user?.name || "Unknown"}
                    </p>
                    <p className="text-xs text-gray-400">
                      {order.user?.email || "No email"}
                    </p>
                  </td>

                  <td className="py-4 pr-4 text-sm font-medium text-gray-800">
                    ${Number(order.total_amount).toFixed(2)}
                  </td>

                  <td className="py-4 pr-4 text-sm text-gray-600">
                    {order.latestpayments?.payment_method === "bakong_khqr"
                      ? "Bakong KHQR"
                      : order.latestpayments?.payment_method === "cash_on_delivery"
                      ? "Cash on Delivery"
                      : "N/A"}
                  </td>

                  <td className="py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium capitalize ${
                        statusStyles[order.status] ||
                        "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default RecentOrder