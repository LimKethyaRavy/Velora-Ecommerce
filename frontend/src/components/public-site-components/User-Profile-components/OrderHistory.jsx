
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  CheckCircle,
  Clock,
  ArrowUpRight,
} from "lucide-react";
import { getOrder } from "@/service/Order";
import { DotsRing } from "@/components/dots-ring";

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getOrder();
        const paginatedOrders = response?.data ?? response;
        setOrders(
          Array.isArray(paginatedOrders?.data)
            ? paginatedOrders.data
            : Array.isArray(paginatedOrders)
              ? paginatedOrders
              : [],
        );
      } catch (err) {
        console.error("Failed to fetch orders:", err);
        setError("Unable to load your orders.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const getStatusStyle = (status) => {
    switch (String(status).toLowerCase()) {
      case "delivered":
        return "bg-green-50 text-green-700";
      case "processing":
        return "bg-yellow-50 text-yellow-700";
      case "shipped":
        return "bg-blue-50 text-blue-700";
      case "cancelled":
        return "bg-red-50 text-red-700";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const processingCount = orders.filter(
    (order) => String(order.status).toLowerCase() === "processing",
  ).length;
  const deliveredCount = orders.filter(
    (order) => String(order.status).toLowerCase() === "delivered",
  ).length;

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <DotsRing className="size-9 text-slate-700" />
      </div>
    );
  }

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
          <p className="text-2xl font-semibold text-black">
            {String(orders.length).padStart(2, "0")}
          </p>
          <p className="mt-1 text-sm text-gray-500">Total Orders</p>
        </div>

        <div className="border border-gray-200 p-5">
          <Clock className="mb-4 text-yellow-600" size={22} />
          <p className="text-2xl font-semibold text-black">
            {String(processingCount).padStart(2, "0")}
          </p>
          <p className="mt-1 text-sm text-gray-500">Processing</p>
        </div>

        <div className="border border-gray-200 p-5">
          <CheckCircle className="mb-4 text-green-600" size={22} />
          <p className="text-2xl font-semibold text-black">
            {String(deliveredCount).padStart(2, "0")}
          </p>
          <p className="mt-1 text-sm text-gray-500">Delivered</p>
        </div>
      </div>

      {/* Order List */}
      <div>
        <h2 className="mb-5 text-xl font-semibold text-black">
          Recent Orders
        </h2>

        {error && (
          <p className="border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>
        )}

        {!error && orders.length === 0 && (
          <div className="border border-gray-200 p-10 text-center text-sm text-gray-500">
            You have no orders yet.
          </div>
        )}

        {orders.length > 0 && (
          <div className="border border-gray-200">
          {orders.map((order) => (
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
                    VEL-{String(order.id).padStart(5, "0")}
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {new Date(order.created_at).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}{" "}
                    · {order.order_item?.length ?? 0} items
                  </p>
                  <p className="mt-2 text-sm font-medium text-black">
                    ${Number(order.total_amount).toFixed(2)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 md:justify-end">
                <span
                  className={`px-3 py-1.5 text-xs font-medium ${getStatusStyle(order.status)}`}
                >
                  {order.status}
                </span>

                <Link
                  to={`/ordertracking/${order.id}`}
                  className="flex items-center gap-1 text-sm font-medium text-black hover:underline"
                >
                  Details
                  <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>
          ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default OrderHistory;
