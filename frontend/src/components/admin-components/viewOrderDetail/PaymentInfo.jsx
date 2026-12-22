
import React from "react";

const PaymentInfo = ({ payment, order }) => {
  const paymentMethod = payment?.payment_method || "cash_on_delivery";
  const paymentStatus = payment?.payment_status || order?.payment_status;

  const isPaid = paymentStatus === "paid";

  const formatMethod = (method) => {
    switch (method) {
      case "bakong_khqr":
        return "Bakong KHQR";
      case "cash_on_delivery":
      case "cod":
        return "Cash on Delivery";
      default:
        return method?.replaceAll("_", " ") || "Unknown";
    }
  };

  return (
    <div className="bg-white border rounded-xl p-6 space-y-5">
      <h2 className="text-lg font-semibold">Payment Information</h2>

      <div className="space-y-3 text-sm">
        <div className="flex justify-between gap-4">
          <span className="text-gray-500">Payment Method</span>
          <span className="font-medium text-right">
            {formatMethod(paymentMethod)}
          </span>
        </div>

        <div className="flex justify-between gap-4">
          <span className="text-gray-500">Payment Status</span>
          <span
            className={`font-medium ${
              isPaid ? "text-green-600" : "text-orange-500"
            }`}
          >
            {paymentStatus || "Unknown"}
          </span>
        </div>

        <div className="flex justify-between gap-4">
          <span className="text-gray-500">Payment Amount</span>
          <span className="font-medium">
            ${Number(payment?.amount ?? order?.total_amount ?? 0).toFixed(2)}
          </span>
        </div>

        <div className="flex justify-between gap-4">
          <span className="text-gray-500">Currency</span>
          <span className="uppercase">
            {payment?.currency || "USD"}
          </span>
        </div>

        {payment?.bakong_txn_hash && (
          <div className="flex justify-between gap-4">
            <span className="text-gray-500">Transaction Reference</span>
            <span className="font-medium break-all text-right max-w-[60%]">
              {payment.bakong_txn_hash}
            </span>
          </div>
        )}

        {payment?.paid_at && (
          <div className="flex justify-between gap-4">
            <span className="text-gray-500">Paid At</span>
            <span>
              {new Date(payment.paid_at).toLocaleString()}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentInfo;
