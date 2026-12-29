import CustomerShippingInfo from "@/components/admin-components/viewOrderDetail/CustomerShippingInfo";
import OrderDetailHeader from "@/components/admin-components/viewOrderDetail/OrderDetailHeader";
import OrderItemsList from "@/components/admin-components/viewOrderDetail/OrderItemList";
import PaymentInfo from "@/components/admin-components/viewOrderDetail/PaymentInfo";
import OrderStatusManager from "@/components/admin-components/viewOrderDetail/OrderStatusManager";
import { DotsRing } from "@/components/dots-ring";
import { useAlert } from "@/UI/AlertModel";
import {
  getAdminOrderDetails,
  updateAdminOrderStatus,
  codPaymentRecived,
} from "@/service/AdminOrder";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const AdminOrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const alert = useAlert();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);
  const [confirmingCod, setConfirmingCod] = useState(false);

  useEffect(() => {
    const fetchOrderDetail = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getAdminOrderDetails(id);

        setOrder(response.data);
      } catch (err) {
        console.error("Failed to fetch order:", err);

        setError(
          err.response?.data?.message || "Unable to load order details.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetail();
  }, [id]);

  const handleStatusChange = async (newStatus) => {
    try {
      setUpdating(true);

      const response = await updateAdminOrderStatus(id, newStatus);
      const updatedOrder = response.data?.data ?? response.data;

      setOrder(
        (prev) =>
          updatedOrder ?? {
            ...prev,
            status: newStatus,
          },
      );

      console.log("Order status updated successfully!");
    } catch (err) {
      console.error("Failed to update order status:", err);

      alert(err.response?.data?.message || "Unable to update order status.");
    } finally {
      setUpdating(false);
    }
  };

  const handleConfirmed = async () => {
    try {
      setConfirmingCod(true);

      const response = await codPaymentRecived(id);

      const updatedOrder = response.data.data;

      setOrder(updatedOrder);

      await alert.success({
        title: "Cash received successfully!",
        duration: 1500,
      });
    } catch (err) {
      console.error("Failed to confirm COD payment:", err);

      alert(err.response?.data?.message || "Unable to confirm cash received.");
    } finally {
      setConfirmingCod(false);
    }
  };

if (loading) {
  return (
    <div className="flex min-h-[200px] items-center justify-center">
      <DotsRing className="size-9 text-slate-700" />
    </div>
  );
}

if (error) {
  return <div className="p-10 text-center text-red-500">{error}</div>;
}
if (!order) {
  return <div className="p-10 text-center">Order not found.</div>;
}

return (
  <div>
    <div className="space-y-6">
      <OrderDetailHeader order={order} />
      {/*<button*/}
      {/*  onClick={() => navigate("/admin/admin_order")}*/}
      {/*  className="text-sm text-gray-500 hover:text-black"*/}
      {/*>*/}
      {/*  ← Back to Orders*/}
      {/*</button>*/}

      <div>
        {/*<h1 className="text-2xl font-semibold">Order #{order.id}</h1>*/}

        {/*<p className="text-sm text-gray-500 mt-1">*/}
        {/*  Order details and management*/}
        {/*</p>*/}
      </div>

      <OrderItemsList
        items={order.order_item || []}
        deliveryFee={order.delivery_fee}
        totalAmount={order.total_amount}
      />

      <CustomerShippingInfo
        user={order.user}
        shippingAddress={order.shipping_address}
      />
      <PaymentInfo
        payment={order.latestpayments}
        order={order}
        onConfirmCod={handleConfirmed}
        confirmingCod={confirmingCod}
      />

      <OrderStatusManager
        status={order.status}
        onStatusChange={handleStatusChange}
        updating={updating}
      />
    </div>
  </div>
);
};

export default AdminOrderDetail;
