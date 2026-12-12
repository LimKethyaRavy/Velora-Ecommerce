
import React, { useContext } from "react";
import { WishlistContext } from "@/feature/context/WishlistContext";
import WishlistGrid from "@/components/public-site-components/wishlist-components/WishlistGrid";

const WishlistPage = () => {

    const { wishlistItems, clearWishlist } = useContext(WishlistContext);

    return (
        <section className="max-w-7xl mx-auto px-6 py-12">

  
            <div className="flex items-center justify-between mb-10">

                <div>
                    <p className="text-sm text-gray-500 uppercase tracking-widest mb-2">
                        Your Collection
                    </p>

                    <h1 className="text-3xl md:text-4xl font-semibold">
                        My Wishlist
                    </h1>

                    <p className="text-gray-500 mt-2">
                        {wishlistItems.length} saved products
                    </p>
                </div>

          
                {wishlistItems.length > 0 && (
                    <button
                        onClick={clearWishlist}
                        className="text-sm text-gray-500 underline hover:text-black transition"
                    >
                        Clear Wishlist
                    </button>
                )}

            </div>

    
            <WishlistGrid />

        </section>
    );
};

export default WishlistPage;
