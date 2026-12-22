
import React from "react";

const OrderStatusBadge = ({ status, type = "order" }) => {

    const styles = {
        pending: "bg-amber-50 text-amber-700",
        processing: "bg-blue-50 text-blue-700",
        shipped: "bg-purple-50 text-purple-700",
        delivered: "bg-green-50 text-green-700",
        cancelled: "bg-red-50 text-red-700",
        paid: "bg-green-50 text-green-700",
        refunded: "bg-red-50 text-red-700",
    };

    const normalizedStatus = String(status || "unknown").toLowerCase();

    return (
        <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                styles[normalizedStatus] || "bg-gray-100 text-gray-600"
            }`}
        >
            {normalizedStatus.charAt(0).toUpperCase() +
                normalizedStatus.slice(1)}
        </span>
    );
};

export default OrderStatusBadge;
