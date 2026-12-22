import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { getAdminOrders, getAdminOrderStatistics } from "@/service/AdminOrder";

import OrderStatus from "@/components/admin-components/Order-Components/OrderStatus";
import OrderFilters from "@/components/admin-components/Order-Components/OrderFilter";
import OrderTable from "@/components/admin-components/Order-Components/OrderTable";

import { RefreshCw } from "lucide-react";
import echo, { configureEchoAuth } from "@/service/echo/echo";

const AdminOrders = () => {
  const navigate = useNavigate();

  // Order data
  const [orders, setOrders] = useState([]);

  // Statistics
  const [statistics, setStatistics] = useState({});

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    payment_status: "",
  });

  // Pagination
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    total: 0,
  });

  const [page, setPage] = useState(1);

  // Refresh trigger
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch orders
  useEffect(() => {
    let cancelled = false;

    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError("");

        const params = {
          ...filters,
          page,
        };

        // Remove empty filter parameters
        Object.keys(params).forEach((key) => {
          if (params[key] === "") {
            delete params[key];
          }
        });

        const response = await getAdminOrders(params);

        if (cancelled) return;

        const paginator = response.data;

        setOrders(paginator?.data ?? []);

        setPagination({
          current_page: paginator?.current_page ?? 1,
          last_page: paginator?.last_page ?? 1,
          total: paginator?.total ?? 0,
        });
      } catch (err) {
        if (cancelled) return;

        console.error("Failed to fetch orders:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load orders. Please try again.",
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchOrders();

    return () => {
      cancelled = true;
    };
  }, [filters, page, refreshKey]);

  // Fetch statistics
  const fetchStatistics = async () => {
    try {
      const response = await getAdminOrderStatistics();
      setStatistics(response);
    } catch (err) {
      console.error("Failed to fetch statistics:", err);
    }
  };

  // Initial statistics
  useEffect(() => {
    fetchStatistics();
  }, []);

  // Reverb WebSocket listener
  useEffect(() => {
    console.log("Subscribing to admin.orders...");

    const adminToken = localStorage.getItem("admin_token");
    configureEchoAuth(adminToken);

    const channel = echo.private("admin.orders");

    channel.subscribed(() => {
      console.log("Successfully subscribed to admin.orders");
    });

    channel.listen(".order.created", (event) => {
      console.log("New order received through Reverb:", event);

      // Refresh order table
      setRefreshKey((prev) => prev + 1);

      // Refresh statistics
      fetchStatistics();
    });

    channel.error((error) => {
      console.error("Private channel subscription error:", error);
    });

    return () => {
      echo.leave("admin.orders");
      console.log("Left admin.orders channel");
    };
  }, []);

  // Update filters
  const handleFiltersChange = (updater) => {
    setPage(1);
    setFilters(updater);
  };

  // Reset filters
  const handleResetFilters = () => {
    setFilters({
      search: "",
      status: "",
      payment_status: "",
    });

    setPage(1);
  };

  // View order details
  const handleViewOrder = (id) => {
    navigate(`/admin/admin_order/${id}`);
  };

  // Manual refresh
  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
    fetchStatistics();
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Order Management
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Manage and monitor all customer orders.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <OrderStatus statistics={statistics} />

      {/* Filters */}
      <OrderFilters
        filters={filters}
        setFilters={handleFiltersChange}
        onReset={handleResetFilters}
      />

      {/* Order Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">All Orders</h2>

          <span className="text-sm text-gray-500">
            {pagination.total} orders
          </span>
        </div>

        {error ? (
          <div className="bg-red-50 border border-red-200 rounded-xl p-5 text-sm text-red-600">
            {error}
          </div>
        ) : loading ? (
          <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-gray-500">
            Loading orders...
          </div>
        ) : (
          <OrderTable orders={orders} onView={handleViewOrder} />
        )}
      </div>

      {/* Pagination */}
      {!loading && !error && pagination.last_page > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Page {pagination.current_page} of {pagination.last_page}
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((prev) => prev - 1)}
              className="px-4 py-2 border border-gray-200 rounded-lg text-sm disabled:opacity-40 hover:bg-gray-50"
            >
              Previous
            </button>

            <button
              type="button"
              disabled={page >= pagination.last_page}
              onClick={() => setPage((prev) => prev + 1)}
              className="px-4 py-2 border border-gray-200 rounded-lg text-sm disabled:opacity-40 hover:bg-gray-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
