
import React from "react";
import CartList from "../../../components/public-site-components/cart/CartList";
import CartSummary from "../../../components/public-site-components/cart/CartSummary";

const CartPage = () => {

    return (
        <section className="max-w-7xl mx-auto px-6 py-12">

      
            <div className="mb-10">
                <p className="text-sm text-gray-500 uppercase tracking-widest mb-2">
                    Your Collection
                </p>

                <h1 className="text-3xl md:text-4xl font-semibold">
                    Shopping Bag
                </h1>

                <p className="text-gray-500 mt-2">
                    Review your selected pieces before checkout.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">

      
                <div className="lg:col-span-2">
                    <CartList />
                </div>

              
                <div className="lg:col-span-1">
                    <div className="sticky top-24">
                        <CartSummary />
                    </div>
                </div>

            </div>

        </section>
    );
};

export default CartPage;
