
import React from "react";
import {
  Package,
  Truck,
  CheckCircle,
  Clock,
  ArrowUpRight,
} from "lucide-react";

const sampleOrders = [
  {
    id: "VEL-00125",
    date: "Dec 12, 2026",
    items: 2,
    total: 59.98,
    status: "Delivered",
  },
  {
    id: "VEL-00124",
    date: "Dec 10, 2026",
    items: 1,
    total: 29.99,
    status: "Processing",
  },
  {
    id: "VEL-00123",
    date: "Dec 05, 2026",
    items: 3,
    total: 89.97,
    status: "Shipped",
  },
];

const OrderHistory = () => {
  const getStatusStyle = (status) => {
    switch (status) {
      case "Delivered":
        return "bg-green-50 text-green-700";
      case "Processing":
        return "bg-yellow-50 text-yellow-700";
      case "Shipped":
        return "bg-blue-50 text-blue-700";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <div className="w-full space-y-8">

      {/* Header */}
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-gray-400">
          Your Purchases
        </p>
        <h1 className="text-3xl font-semibold text-black md:text-4xl">
          My Orders
        </h1>
        <p className="mt-3 text-sm text-gray-500">
          Track and manage your recent purchases.
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="border border-gray-200 p-5">
          <Package className="mb-4 text-gray-400" size={22} />
          <p className="text-2xl font-semibold text-black">03</p>
          <p className="mt-1 text-sm text-gray-500">Total Orders</p>
        </div>

        <div className="border border-gray-200 p-5">
          <Clock className="mb-4 text-yellow-600" size={22} />
          <p className="text-2xl font-semibold text-black">01</p>
          <p className="mt-1 text-sm text-gray-500">Processing</p>
        </div>

        <div className="border border-gray-200 p-5">
          <CheckCircle className="mb-4 text-green-600" size={22} />
          <p className="text-2xl font-semibold text-black">01</p>
          <p className="mt-1 text-sm text-gray-500">Delivered</p>
        </div>
      </div>

      {/* Order List */}
      <div>
        <h2 className="mb-5 text-xl font-semibold text-black">
          Recent Orders
        </h2>

        <div className="border border-gray-200">
          {sampleOrders.map((order) => (
            <div
              key={order.id}
              className="flex flex-col justify-between gap-5 border-b border-gray-200 p-5 last:border-b-0 md:flex-row md:items-center"
            >
              <div className="flex items-start gap-4">
                <div className="bg-gray-100 p-3">
                  <Package size={21} />
                </div>

                <div>
                  <h3 className="font-semibold text-black">
                    {order.id}
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {order.date} · {order.items} items
                  </p>
                  <p className="mt-2 text-sm font-medium text-black">
                    ${order.total.toFixed(2)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 md:justify-end">
                <span
                  className={`px-3 py-1.5 text-xs font-medium ${getStatusStyle(order.status)}`}
                >
                  {order.status}
                </span>

                <button className="flex items-center gap-1 text-sm font-medium text-black hover:underline">
                  Details
                  <ArrowUpRight size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default OrderHistory;
