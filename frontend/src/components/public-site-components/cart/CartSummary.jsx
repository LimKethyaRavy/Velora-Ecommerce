import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import CartContext from "../../../feature/context/CartContext";
import { processOrder } from "@/service/Order";
const CartSummary = () => {
  const { cartSubtotal, cartItem, cartClear } = useContext(CartContext);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const shippingFee = cartSubtotal >= 100 ? 0 : 10;
  const total = cartSubtotal + shippingFee;

  // const handleCheckout = async () => {
  //   if (!cartItem.length) {
  //     alert("Your cart is empty.");
  //     return;
  //   }

  //   try {
  //     setLoading(true);

  //     const orderData = {
  //       shipping_address: {
  //         full_name: "Velora Test Customer",
  //         phone: "012345678",
  //         address: "Phnom Penh, Cambodia",
  //       },

  //       items: cartItem.map((item) => ({
  //         product_variant_id: item.variant_id,
  //         quantity: item.quantity,
  //       })),
  //     };

  //     const response = await processOrder(orderData);

  //     console.log("Created order:", response);

  //     cartClear();

  //     alert("Test order created successfully!");

  //     navigate("/");
  //   } catch (error) {
  //     console.error("Order creation failed:", error.response?.data || error);

  //     alert(error.response?.data?.message || "Failed to create order.");
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  return (
    <div className="border border-gray-200 p-6">
      <h2 className="text-lg font-semibold mb-6">Order Summary</h2>

      <div className="flex justify-between mb-4">
        <span className="text-gray-500">Subtotal</span>
        <span>${cartSubtotal.toFixed(2)}</span>
      </div>

      <div className="flex justify-between mb-4">
        <span className="text-gray-500">Delivery</span>
        <span>{shippingFee === 0 ? "Free" : `$${shippingFee.toFixed(2)}`}</span>
      </div>

      <div className="border-t border-gray-200 pt-4">
        <div className="flex justify-between font-semibold text-lg">
          <span>Total</span>
          <span>${total.toFixed(2)}</span>
        </div>
      </div>

      <button
        onClick={() => navigate("/checkout")}
        disabled={loading || cartItem.length === 0}
        className="w-full bg-black text-white py-4 mt-6 hover:bg-gray-800 transition disabled:opacity-50"
      >
        {loading ? "PROCESSING..." : "PROCEED TO CHECKOUT"}
      </button>

      <p className="text-xs text-gray-500 text-center mt-4">
        TEST MODE: Temporary shipping information.
      </p>
    </div>
  );
};

export default CartSummary;
