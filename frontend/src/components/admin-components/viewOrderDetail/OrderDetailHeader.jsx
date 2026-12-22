
import React from "react";
import { useNavigate } from "react-router-dom";

const OrderDetailHeader = ({ order }) => {
  const navigate = useNavigate();

  return (
    <div className="space-y-4">
      <button
        onClick={() => navigate("/admin/admin_order")}
        className="text-sm text-gray-500 hover:text-black transition"
      >
        ← Back to Orders
      </button>

      <div>
        <h1 className="text-2xl font-semibold">
          Order #{order.id}
        </h1>

        <p className="text-sm text-gray-500 mt-1">
          Order details and management
        </p>
      </div>
    </div>
  );
};

export default OrderDetailHeader;
