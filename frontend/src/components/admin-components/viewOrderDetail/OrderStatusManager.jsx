
import React, { useEffect, useState } from "react";
import { DotsRing } from "@/components/dots-ring";

const OrderStatusManager = ({ status, onStatusChange, updating }) => {
  const [selectedStatus, setSelectedStatus] = useState(status);

  useEffect(() => {
    setSelectedStatus(status);
  }, [status]);

  const statuses = [
    { value: "pending", label: "Pending" },
    { value: "processing", label: "Processing" },
    { value: "shipped", label: "Shipped" },
    { value: "delivered", label: "Delivered" },
    { value: "cancelled", label: "Cancelled" },
  ];

  const handleUpdate = () => {
    if (selectedStatus === status) return;

    onStatusChange(selectedStatus);
  };

  return (
    <div className="bg-white border rounded-xl p-6 space-y-4">
      <h2 className="text-lg font-semibold">Order Status Management</h2>

      <div>
        <label className="block text-sm text-gray-500 mb-2">
          Current Status
        </label>

        <p className="font-medium capitalize">{status}</p>
      </div>

      <div>
        <label className="block text-sm text-gray-500 mb-2">
          Update Order Status
        </label>

        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          disabled={updating}
          className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-black"
        >
          {statuses.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      <button
        onClick={handleUpdate}
        disabled={updating || selectedStatus === status}
        className="w-full bg-black text-white rounded-lg py-2.5 text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-800 transition"
      >
        {updating ? (
          <span className="flex items-center justify-center">
            <DotsRing className="size-5 text-white" />
          </span>
        ) : (
          "Update Status"
        )}
      </button>
    </div>
  );
};

export default OrderStatusManager;
