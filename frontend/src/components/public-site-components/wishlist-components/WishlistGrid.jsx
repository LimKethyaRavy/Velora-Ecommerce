import React, { useContext } from "react";
import { WishlistContext } from "@/feature/context/WishlistContext";
import WishlistItem from "./WishlistItem";

const WishlistGrid = () => {
  const { wishlistItems } = useContext(WishlistContext);

  if (wishlistItems.length === 0) {
    return (
      <div className="py-20 text-center">
        <i className="fa-regular fa-heart text-4xl text-gray-400"></i>

        <h2 className="text-xl font-medium mt-5">Your wishlist is empty</h2>

        <p className="text-gray-500 mt-2">
          Save your favorite pieces and find them here.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-10">
      {wishlistItems.map((product) => (
        <WishlistItem key={product.product_id} product={product} />
      ))}
    </div>
  );
};

export default WishlistGrid;
