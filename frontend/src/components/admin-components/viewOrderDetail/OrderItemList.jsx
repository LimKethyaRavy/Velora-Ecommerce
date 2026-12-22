
import React from "react";

const OrderItemsList = ({ items, deliveryFee, totalAmount }) => {
  const subtotal = items.reduce((sum, item) => {
    return sum + Number(item.unit_price) * Number(item.quantity);
  }, 0);

  return (
    <div className="bg-white border rounded-xl p-6 space-y-5">
      <h2 className="text-lg font-semibold">Order Items</h2>

      <div className="space-y-4">
        {items.map((item) => {
          const variant = item.variants;
          const product = variant?.product;

          return (
            <div
              key={item.id}
              className="flex justify-between gap-4 border-b pb-4"
            >
              <div>
                <h3 className="font-medium">
                  {product?.name || "Unknown Product"}
                </h3>

                <p className="text-sm text-gray-500">
                  SKU: {variant?.sku || "N/A"}
                </p>

                <p className="text-sm text-gray-500">
                  Size: {variant?.size || "N/A"} | Color:{" "}
                  {variant?.color || "N/A"}
                </p>

                <p className="text-sm text-gray-500">
                  Quantity: {item.quantity}
                </p>
              </div>

              <p className="font-medium whitespace-nowrap">
                ${(Number(item.unit_price) * Number(item.quantity)).toFixed(2)}
              </p>
            </div>
          );
        })}
      </div>

      <div className="border-t pt-4 space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-500">Subtotal</span>
          <span>${subtotal.toFixed(2)}</span>
        </div>

        <div className="flex justify-between">
          <span className="text-gray-500">Delivery Fee</span>
          <span>${Number(deliveryFee || 0).toFixed(2)}</span>
        </div>

        <div className="flex justify-between font-semibold text-base pt-2 border-t">
          <span>Total</span>
          <span>${Number(totalAmount || 0).toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
};

export default OrderItemsList;
