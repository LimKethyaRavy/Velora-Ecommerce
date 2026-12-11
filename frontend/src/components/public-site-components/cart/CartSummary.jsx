
import React, { useContext } from "react";
import CartContext from "../../../feature/context/CartContext";

const CartSummary = () => {

    const { cartSubtotal } = useContext(CartContext);

    const shippingFee = cartSubtotal >= 100 ? 0 : 10;

    const total = cartSubtotal + shippingFee;

    return (
        <div className="border border-gray-200 p-6">

            <h2 className="text-lg font-semibold mb-6">
                Order Summary
            </h2>

         
            <div className="flex justify-between mb-4">
                <span className="text-gray-500">Subtotal</span>
                <span>${cartSubtotal.toFixed(2)}</span>
            </div>

            <div className="flex justify-between mb-4">
                <span className="text-gray-500">Delivery</span>
                <span>
                    {shippingFee === 0
                        ? "Free"
                        : `$${shippingFee.toFixed(2)}`}
                </span>
            </div>

            <div className="border-t border-gray-200 pt-4">

                <div className="flex justify-between font-semibold text-lg">
                    <span>Total</span>
                    <span>${total.toFixed(2)}</span>
                </div>

            </div>

            <button
                className="w-full bg-black text-white py-4 mt-6 hover:bg-gray-800 transition"
            >
                PROCEED TO CHECKOUT
            </button>

            <p className="text-xs text-gray-500 text-center mt-4">
                Shipping is free on orders over $100.
            </p>

        </div>
    );
};

export default CartSummary;
