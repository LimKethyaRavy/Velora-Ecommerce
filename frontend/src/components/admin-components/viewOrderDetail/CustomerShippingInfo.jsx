import React from "react";

const CustomerShippingInfo = ({ user, shippingAddress }) => {
  const customerPhone =
    shippingAddress?.phone_number || user?.phone_number || "Not provided";

  return (
    <div className="bg-white border rounded-xl p-6 space-y-6">
      <h2 className="text-lg font-semibold">Customer & Shipping</h2>

      {/* Customer Information */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium text-gray-500">
          Customer Information
        </h3>

        <div className="flex items-center gap-3">
          {user?.avatar ? (
            <img
              src={user.avatar}
              alt={user.name}
              className="w-12 h-12 rounded-full object-cover"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center font-semibold">
              {user?.name?.charAt(0) || "U"}
            </div>
          )}

          <div>
            <p className="font-medium">{user?.name || "Unknown Customer"}</p>
            <p className="text-sm text-gray-500">
              {user?.email || "No email"}
            </p>
          </div>
        </div>
      </div>

      <div className="border-t" />

      {/* Shipping Information */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium text-gray-500">
          Shipping Information
        </h3>

        <div className="space-y-2 text-sm">
          <p>
            <span className="text-gray-500">Recipient:</span>{" "}
            {shippingAddress?.full_name || "Not provided"}
          </p>

          <p>
            <span className="text-gray-500">Phone:</span> {customerPhone}
          </p>

          <p>
            <span className="text-gray-500">Province:</span>{" "}
            {shippingAddress?.province || "N/A"}
          </p>

          <p>
            <span className="text-gray-500">District:</span>{" "}
            {shippingAddress?.district || "N/A"}
          </p>

          <p>
            <span className="text-gray-500">Address:</span>{" "}
            {shippingAddress?.address || "N/A"}
          </p>

          <p>
            <span className="text-gray-500">Delivery Note:</span>{" "}
            {shippingAddress?.delivery_note || "No delivery note"}
          </p>
        </div>
      </div>
    </div>
  );
};

export default CustomerShippingInfo;