import CartContext from "@/feature/context/CartContext";
import React, { useContext } from "react";
import { WishlistContext } from "@/feature/context/WishlistContext";

const WishlistItem = ({ product }) => {
  const { addtoCart } = useContext(CartContext);

  const { removeFromWishlist } = useContext(WishlistContext);

  const handleAddToBag = () => {
    addtoCart(product);

    removeFromWishlist(product.product_id);
  };

  return (
    <div className="group">

      <div className="relative aspect-[3/4] overflow-hidden bg-gray-100">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover"
        />


        <button
          onClick={() => removeFromWishlist(product.product_id)}
          className="absolute top-3 right-3 bg-white p-2 rounded-full hover:bg-gray-100 transition"
          aria-label="Remove from wishlist"
        >
          <i className="fa-solid fa-xmark"></i>
        </button>
      </div>

      <div className="mt-4">
        <h3 className="font-medium text-gray-900">{product.name}</h3>

        <p className="text-gray-600 mt-1">
          ${Number(product.price).toFixed(2)}
        </p>

     
        <button
          onClick={handleAddToBag}
          className="w-full border border-black py-3 mt-4 text-sm font-medium hover:bg-black hover:text-white transition"
        >
          ADD TO BAG
        </button>
      </div>
    </div>
  );
};

export default WishlistItem;
