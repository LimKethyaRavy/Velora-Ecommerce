import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import { getOrderById } from "@/service/Order";
import OrderTracking from "@/components/public-site-components/Order-Tracking/OrderTracking";

const OrderTrackingPage = () => {
  const { id } = useParams();

  const navigate = useNavigate();
  const location = useLocation();

  const [order, setOrder] = useState(location.state?.order ?? null);
  const [loading, setLoading] = useState(!location.state?.order);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrder = async () => {
      if (!id) {
        setLoading(false);
        setError("Order ID is missing");
        return;
      }

      if (location.state?.order) {
        setOrder(location.state.order);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await getOrderById(id);
        setOrder(response.data);
      } catch (error) {
        console.error("Failed to fetch order:", error);

        setError(
          error.response?.status === 404
            ? "Order not found"
            : "Unable to load your order. Please try again",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading your order...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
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
    <div className="min-h-screen">
      <OrderTracking order={order} />
    </div>
  );
};

export default OrderTrackingPage;
