import React, {createContext, useEffect, useState} from 'react';

export const WishlistContext = createContext();

export const WishlistProvider = ({children}) => {

    const [wishlistItems, setWishlistItems] = useState(() => {
        try {
            const savedWishlist = localStorage.getItem("velora_wishlist");
            const items = savedWishlist ? JSON.parse(savedWishlist) : [];
            return Array.isArray(items) ? items : [];
        } catch {
            return [];
        }
    });

    useEffect(() => {

        localStorage.setItem("velora_wishlist", JSON.stringify(wishlistItems))
    }, [wishlistItems]);

    const addtoWishlist = (product) => {
        setWishlistItems((prevItem) => {
            const productId = product.product_id ?? product.id;
            const existingItem = prevItem.find((item) =>
                (item.product_id ?? item.id) === productId
            );

            if(existingItem) return prevItem;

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

            return [...prevItem, {
                ...product,
                product_id: productId,
                image,
                price: product.sale_price && Number(product.sale_price) > 0
                    ? Number(product.sale_price)
                    : Number(product.base_price ?? product.price ?? 0),
            }];
        });
    }

    const removeFromWishlist = (productId) => {

        setWishlistItems((prevItem) => prevItem.filter((item) =>
            (item.product_id ?? item.id) !== productId
        ))
    }

    const isWishlisted = (productId) => {
        return wishlistItems.some(
            (item) => (item.product_id ?? item.id) === productId
        )
    }

    const clearWishlist = () => {
        setWishlistItems([]);
    }

    return (
        <WishlistContext.Provider value={{
            wishlistItems,
            addtoWishlist,
            removeFromWishlist,
            isWishlisted,
            clearWishlist
        }} >

            {children}
        </WishlistContext.Provider>
    )

}

export default WishlistContext;

