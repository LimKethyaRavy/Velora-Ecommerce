
import React, { useContext } from "react";
import CartContext from "../../../feature/context/CartContext";
import CartItem from "./CartItem";

const CartList = () => {

    const { cartItem } = useContext(CartContext);

    if (cartItem.length === 0) {
        return (
            <div className="py-16 text-center">
                <h2 className="text-xl font-medium">
                    Your shopping bag is empty
                </h2>

                <p className="text-gray-500 mt-2">
                    Discover something you'll love.
                </p>
            </div>
        );
    }

    return (
        <div>
            {cartItem.map((item) => (
                <CartItem
                    key={item.variant_id}
                    item={item}
                />
            ))}
        </div>
    );
};

export default CartList;
