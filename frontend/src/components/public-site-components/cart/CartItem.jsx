
import React, { useContext } from "react";
import { Link } from "react-router-dom";
import CartContext from "../../../feature/context/CartContext";
import { useAlert } from "../../../UI/AlertModel";

const CartItem = ({ item }) => {

    const {
        updateQuantity,
        removeCartItem
    } = useContext(CartContext);
    const alert = useAlert();

    const handleRemove = async () => {
        const confirmed = await alert.confirm({
            title: "Remove this item?",
            message: "This item will be removed from your shopping bag.",
            detail: `${item.name}${item.size ? ` - ${item.size}` : ""}${item.color ? ` / ${item.color}` : ""}`,
            confirmText: "Remove",
        });

        if (!confirmed) return;

        removeCartItem(item.variant_id);

        await alert.success({
            title: "Item removed",
            message: `${item.name} was removed from your cart.`,
            duration: 1800,
        });
    };

    return (
        <div className="flex gap-5 py-6 border-b border-gray-200">

          
            <div className="w-28 h-36 shrink-0">
                <Link
                    to={`/products/${item.product_id ?? item.id}`}
                    aria-label={`View ${item.name}`}
                >
                    <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                    />
                </Link>
            </div>

        
            <div className="flex-1 flex justify-between">

                <div className="flex flex-col justify-between">

                    <div>
                        <Link
                            to={`/products/${item.product_id ?? item.id}`}
                            className="font-medium text-gray-900 hover:text-amber-700"
                        >
                            {item.name}
                        </Link>

                        <p className="text-sm text-gray-500 mt-2">
                            Color: {item.color}
                        </p>

                        <p className="text-sm text-gray-500">
                            Size: {item.size}
                        </p>
                    </div>

                
                    <div className="flex items-center gap-4">

                        <button
                            onClick={() =>
                                updateQuantity(
                                    item.variant_id,
                                    item.quantity - 1
                                )
                            }
                            disabled={item.quantity <= 1}
                            className="text-lg disabled:opacity-30"
                        >
                            -
                        </button>

                        <span>{item.quantity}</span>

                        <button
                            onClick={() =>
                                updateQuantity(
                                    item.variant_id,
                                    item.quantity + 1
                                )
                            }
                            disabled={item.quantity >= item.stock_quantity}
                            className="text-lg disabled:opacity-30"
                        >
                            +
                        </button>

                    </div>

                </div>

             
                <div className="flex flex-col justify-between items-end">

                    <p className="font-medium">
                        ${(item.price * item.quantity).toFixed(2)}
                    </p>

                    <button
                        type="button"
                        onClick={handleRemove}
                        className="text-sm text-gray-500 underline"
                    >
                        Remove
                    </button>

                </div>

            </div>

        </div>
    );
};

export default CartItem;
