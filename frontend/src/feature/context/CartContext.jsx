
import React, { createContext, useEffect, useState } from "react";

export const CartContext = createContext();

export const CartProvider = ({ children }) => {

    const [cartItem, setCartItem] = useState(() => {
        const savedCart = localStorage.getItem("velora_cart");
        return savedCart ? JSON.parse(savedCart) : [];
    });

  
    useEffect(() => {
        localStorage.setItem("velora_cart", JSON.stringify(cartItem));
    }, [cartItem]);


    const addtoCart = (product, amount = 1) => {
        const variants = product.product_variant
            ?? product.product_variants
            ?? product.variants
            ?? [];
        const variant = (
            product.variant_id
                ? variants.find(
                    (item) =>
                        item.id === product.variant_id
                        && item.stock_quantity > 0
                ) ?? product
                : variants.find(
                    (item) => item.stock_quantity > 0
                )
        );

        if (!variant) return false;

        const primaryImage =
            product.primary_image ??
            product.product_image?.find((image) => image.is_primary) ??
            product.product_image?.[0];
        const image =
            primaryImage?.public_url ??
            primaryImage?.image_url ??
            product.image?.[0]?.image_url ??
            product.image_url ??
            product.image ??
            "";
        const stockQuantity = Number(
            variant.stock_quantity ?? product.stock_quantity ?? 0
        );
        if (stockQuantity <= 0) return false;

        const cartEntry = {
            product_id: product.product_id ?? product.id,
            variant_id: variant.id ?? product.variant_id,
            name: product.name,
            image,
            color: variant.color ?? product.color ?? "",
            size: variant.size ?? product.size ?? "",
            price: Number(variant.price ?? product.price ?? product.base_price ?? 0),
            stock_quantity: stockQuantity,
        };
        const quantityToAdd = Math.max(1, Number(amount) || 1);

        setCartItem((prevItems) => {

            const existingItem = prevItems.find(
                (item) => item.variant_id === cartEntry.variant_id
            );

            if (existingItem) {
                return prevItems.map((item) =>
                    item.variant_id === cartEntry.variant_id
                        ? {
                            ...item,
                            quantity: Math.min(
                                item.quantity + quantityToAdd,
                                item.stock_quantity
                            )
                        }
                        : item
                );
            }

            return [
                ...prevItems,
                { ...cartEntry, quantity: Math.min(quantityToAdd, stockQuantity) }
            ];
        });

        return true;
    };

    
    const removeCartItem = (variantId) => {
        setCartItem((prevItems) =>
            prevItems.filter(
                (item) => item.variant_id !== variantId
            )
        );
    };

  
    const updateQuantity = (variantId, newQuantity) => {
        setCartItem((prevItems) =>
            prevItems.map((item) =>
                item.variant_id === variantId
                    ? {
                        ...item,
                        quantity: Math.max(
                            1,
                            Math.min(Number(newQuantity), item.stock_quantity)
                        )
                    }
                    : item
            )
        );
    };

  
    const cartCount = cartItem.reduce(
        (total, item) => total + item.quantity,
        0
    );

   
    const cartSubtotal = cartItem.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );

  
    const cartClear = () => {
        setCartItem([]);
    };

    return (
        <CartContext.Provider
            value={{
                cartItem,
                addtoCart,
                removeCartItem,
                updateQuantity,
                cartCount,
                cartSubtotal,
                cartClear
            }}
        >
            {children}
        </CartContext.Provider>
    );
};

export default CartContext;
