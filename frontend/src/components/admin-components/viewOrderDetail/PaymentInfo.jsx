import React from "react";

const PaymentInfo = ({ payment, order, onConfirmCod, confirmingCod }) => {
  const paymentMethod = payment?.payment_method || "Unknown";
  const paymentStatus = payment?.payment_status || order?.payment_status;

  const isPaid = paymentStatus === "paid";

  const canConfirmCod =
    order?.status === "delivered" &&
    payment?.payment_method === "cash_on_delivery" &&
    payment?.payment_status === "pending";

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
          <span className="uppercase">{payment?.currency || "USD"}</span>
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
            <span>{new Date(payment.paid_at).toLocaleString()}</span>
          </div>
        )}
      </div>

      {canConfirmCod && (
        <div className="border-t pt-4">
          <button
            type="button"
            onClick={onConfirmCod}
            disabled={confirmingCod}
            className="w-full rounded-lg bg-green-600 px-4 py-3 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {confirmingCod ? "Confirming..." : "Confirm Cash Received"}
          </button>
        </div>
      )}
    </div>
  );
};

export default PaymentInfo;
