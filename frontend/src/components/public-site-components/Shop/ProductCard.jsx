
import { useContext, useState } from "react";
import { Heart, ShoppingBag, Check } from "lucide-react";
import { Link } from "react-router-dom";
import CartContext from "../../../feature/context/CartContext";
import { WishlistContext } from "../../../feature/context/WishlistContext";

const ProductCard = ({ product, onAddToCart, onToggleWishlist, isWishlisted = false }) => {
  const [added, setAdded] = useState(false);
  const { addtoCart } = useContext(CartContext);
  const {
    addtoWishlist,
    removeFromWishlist,
    isWishlisted: checkIsWishlisted,
  } = useContext(WishlistContext);
  const productId = product.product_id ?? product.id;
  const wishlisted = isWishlisted || checkIsWishlisted(productId);

  const primaryImage =
    product.primary_image ??
    product.product_image?.find((image) => image.is_primary) ??
    product.product_image?.[0];

  const image =
    primaryImage?.public_url ??
    primaryImage?.image_url ??
    product.image?.[0]?.image_url ??
    product.image_url ??
    product.image;

  const price = Number(product.base_price || 0);


  const salePrice = Number(product.sale_price || 0);
  const hasSale = salePrice > 0 && salePrice < price;

  const handleAddToCart = () => {
    const addedSuccessfully = onAddToCart
      ? onAddToCart(product)
      : addtoCart(product);

    if (addedSuccessfully) {
      setAdded(true);
      setTimeout(() => setAdded(false), 1500);
    }
  };

  const handleToggleWishlist = () => {
    if (onToggleWishlist) {
      onToggleWishlist(product);
      return;
    }

    if (wishlisted) {
      removeFromWishlist(productId);
    } else {
      addtoWishlist(product);
    }
  };

  return (
    <article className="group w-full">
    
      <div className="relative aspect-[3/4] overflow-hidden bg-[#F5F4F1]">

        {image ? (
          <Link
            to={`/products/${product.id}`}
            aria-label={`View ${product.name}`}
            className="block h-full w-full"
          >
            <img
              src={image}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          </Link>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-gray-400">
            No image available
          </div>
        )}


        {product.tags?.length > 0 && (
          <span className="absolute left-3 top-3 bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-800">
            {product.tags[0]}
          </span>
        )}

        {hasSale && (
          <span className="absolute left-3 bottom-3 bg-black px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white">
            Sale
          </span>
        )}

      
        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wishlisted}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-gray-800 shadow-sm transition-all duration-300 hover:scale-110 hover:bg-white"
        >
          <Heart
            size={17}
            strokeWidth={1.7}
            className={wishlisted ? "fill-red-500 text-red-500" : ""}
          />
        </button>

     
        <div className="absolute bottom-0 left-0 right-0 translate-y-full p-3 transition-transform duration-300 ease-out group-hover:translate-y-0">
          <button
            type="button"
            onClick={handleAddToCart}
            className="flex w-full items-center justify-center gap-2 bg-black py-3 text-xs font-semibold uppercase tracking-wider text-white transition-colors duration-300 hover:bg-gray-800"
          >
            {added ? (
              <>
                <Check size={16} />
                Added to cart
              </>
            ) : (
              <>
                <ShoppingBag size={16} />
                Add to Cart
              </>
            )}
          </button>
        </div>
      </div>

     
      <div className="pt-4">
        <Link to={`/products/${product.id}`}>
          <h3 className="line-clamp-2 text-sm font-medium leading-relaxed text-gray-800 transition-colors group-hover:text-black">
            {product.name}
          </h3>
        </Link>

        <div className="mt-2 flex items-center gap-2">
          {hasSale ? (
            <>
              <span className="text-sm font-semibold text-black">
                ${salePrice.toFixed(2)}
              </span>
              <span className="text-xs text-gray-400 line-through">
                ${price.toFixed(2)}
              </span>
            </>
          ) : (
            <span className="text-sm font-semibold text-black">
              ${price.toFixed(2)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
