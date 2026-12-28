import React from "react";
import { Check, Package, Truck, MapPin, XCircle } from "lucide-react";

const steps = [
  {
    status: "pending",
    title: "Order placed",
    description: "We've received your order.",
    icon: Package,
  },

  {
    status: "processing",
    title: "Processing",
    description: "Your items are being prepared",
    icon: Package,
  },

  {
    status: "shipped",
    title: "Shipped",
    description: "Your package is on the way",
    icon: Truck,
  },

  {
    status: "delivered",
    title: "Delivered",
    description: "Your order has arrived",
    icon: MapPin,
  },
];

const OrderTracking = ({ order }) => {
  if (!order) {
    return null;
  }

  const currentIndex = steps.findIndex((step) => step.status === order.status);
  const isCancelled = order.status === "cancelled";
  const payment = order.latestpayments;

  return (
    <div className="max-w-2xl mx-auto bg-white border border-gray-200 p-6 sm:p-8">
     
      <div className="text-center mb-8">
        <div className="mx-auto w-14 h-14 rounded-full bg-green-50 flex items-center justify-center">
          <Check size={28} className="text-green-600" />
        </div>

        <h1 className="text-2xl font-semibold mt-4">
          Thank you for your order!
        </h1>

        <p className="text-sm text-gray-500 mt-2">
          Order #{order.id} has been placed successfully.
        </p>
      </div>

  
      <div className="border-y border-gray-200 py-5 mb-8">
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-500">Order status</span>

          <span className="text-sm font-semibold capitalize">
            {order.status}
          </span>
        </div>
      </div>

      {isCancelled ? (
        <div className="flex items-center gap-3 bg-red-50 p-4 text-red-700">
          <XCircle size={24} />
          <div>
            <p className="font-semibold">Order cancelled</p>
            <p className="text-sm">This order is no longer being processed.</p>
          </div>
        </div>
      ) : (
        <>
          <h2 className="font-semibold mb-6">Delivery progress</h2>

          <div className="space-y-7">
            {steps.map((step, index) => {
              const completed = index <= currentIndex;
              const active = index === currentIndex;
              const Icon = step.icon;

              return (
                <div key={step.status} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        completed
                          ? "bg-black text-white"
                          : "bg-gray-100 text-gray-400"
                      }`}
                    >
                      {completed ? <Check size={18} /> : <Icon size={18} />}
                    </div>

                    {index !== steps.length - 1 && (
                      <div
                        className={`w-0.5 h-12 ${
                          index < currentIndex ? "bg-black" : "bg-gray-200"
                        }`}
                      />
                    )}
                  </div>

                  <div className="pt-1">
                    <p
                      className={`text-sm font-semibold ${
                        completed ? "text-gray-900" : "text-gray-400"
                      }`}
                    >
                      {step.title}
                    </p>

                    <p className="text-xs text-gray-500 mt-1">
                      {step.description}
                    </p>

                    {active && (
                      <span className="inline-block mt-2 text-xs font-medium text-green-700">
                        Current status
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

 
      <div className="border-t border-gray-200 mt-8 pt-5 space-y-3">
        <h2 className="font-semibold">Payment information</h2>

        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Payment method</span>
          <span>
            {payment?.payment_method === "cash_on_delivery"
              ? "Cash on Delivery"
              : payment?.payment_method === "bakong_khqr"
                ? "Bakong KHQR"
                : "Not available"}
          </span>
        </div>

        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Payment status</span>
          <span className="capitalize font-medium">
            {payment?.payment_status || order.payment_status || "Pending"}
          </span>
        </div>

        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Total</span>
          <span className="font-semibold">
            ${Number(order.total_amount).toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default OrderTracking;
