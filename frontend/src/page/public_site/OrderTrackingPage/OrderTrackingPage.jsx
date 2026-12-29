import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { getOrderById } from "@/service/Order";
import OrderTracking from "@/components/public-site-components/Order-Tracking/OrderTracking";

const OrderTrackingPage = () => {
  const { id } = useParams();

  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const hasLoaded = useRef(false);

  useEffect(() => {
    const fetchOrder = async () => {
      if (!id) {
        setLoading(false);
        setError("Order ID is missing");
        return;
      }

      try {
        const response = await getOrderById(id);
        setOrder(response.data?.data ?? response.data?.order ?? response.data);
        hasLoaded.current = true;
        setError("");
      } catch (error) {
        console.error("Failed to fetch order:", error);
        if (!hasLoaded.current) {
          setError(
            error.response?.status === 404
              ? "Order not found"
              : "Unable to load your order. Please try again",
          );
        }
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
    const refreshInterval = window.setInterval(fetchOrder, 10000);

    return () => window.clearInterval(refreshInterval);
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center px-4">
        <p>Loading your order...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-4 px-4">
        <p className="text-red-500">{error}</p>

        <button
          onClick={() => navigate("/")}
          className="px-5 py-2 bg-black text-white rounded-lg"
        >
          Back to Shop
        </button>
      </div>
    );
  }

  if (!order) return null;

  return (
    <div className="w-full px-4 py-10 sm:px-6 lg:py-14">
      <OrderTracking order={order} />
    </div>
  );
};

export default OrderTrackingPage;
