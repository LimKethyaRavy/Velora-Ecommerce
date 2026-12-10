
import React, { useMemo } from "react";
import { Heart, Minus, Plus, ShoppingBag } from "lucide-react";

const colorMap = {
  Black: "#171717",
  White: "#FFFFFF",
  Beige: "#D6C3A5",
  Brown: "#795548",
  Blue: "#2563EB",
  Gray: "#9CA3AF",
  Grey: "#9CA3AF",
  Red: "#DC2626",
  Green: "#16A34A",
};

const ProductInfo = ({
  product,
  variants = [],
  selectedVariant,
  onVariantChange,
  quantity,
  onQuantityChange,
  onAddToCart,
  wishlisted,
  onToggleWishlist,
}) => {


  const colors = useMemo(() => {
    return [...new Set(variants.map((variant) => variant.color))];
  }, [variants]);


  const sizes = useMemo(() => {
    if (!selectedVariant) return [];

    return variants.filter(
      (variant) => variant.color === selectedVariant.color
    );
  }, [variants, selectedVariant]);

  const stock = selectedVariant?.stock_quantity ?? 0;

  const price = Number(
    selectedVariant?.price ?? product.base_price
  );


  const handleColorChange = (color) => {
  const firstAvailable = variants.find(
    (variant) =>
      variant.color === color &&
      variant.stock_quantity > 0
  );

  if (firstAvailable) {
    onVariantChange(firstAvailable.id);
  }
};

  const handleSizeChange = (size) => {
    const variant = sizes.find(
      (item) => item.size === size
    );

    if (variant && variant.stock_quantity > 0) {
      onVariantChange(variant.id);
    }
  };


  const decreaseQuantity = () => {
    onQuantityChange(Math.max(1, quantity - 1));
  };

  const increaseQuantity = () => {
    onQuantityChange(Math.min(stock, quantity + 1));
  };

  const tags = product.tags ?? [];

  return (
    <div className="flex flex-col gap-5">

   
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.18em] text-gray-500">
          {product.category?.name}
        </p>

        <h1 className="font-serif text-2xl md:text-3xl text-gray-900">
          {product.name}
        </h1>

        <p className="text-xl font-medium text-gray-900">
          ${price.toFixed(2)}
        </p>

        <p className="text-sm leading-6 text-gray-500">
          {product.description}
        </p>
      </div>

 
      <div className="space-y-3">
        <p className="text-sm font-medium">
          Color: <span className="text-gray-500 font-normal">
            {selectedVariant?.color ?? "Unavailable"}
          </span>
        </p>

        <div className="flex items-center gap-3">
          {colors.map((color) => {
            const isSelected = selectedVariant?.color === color;

            const hasStock = variants.some(
              (variant) =>
                variant.color === color &&
                variant.stock_quantity > 0
            );

            return (
              <button
                key={color}
                type="button"
                disabled={!hasStock}
                onClick={() => handleColorChange(color)}
                title={color}
                aria-label={`Select ${color}`}
                aria-pressed={isSelected}
                className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all ${
                  isSelected
                    ? "border-black ring-1 ring-black ring-offset-2"
                    : "border-gray-300 hover:border-black"
                } ${
                  !hasStock
                    ? "opacity-30 cursor-not-allowed"
                    : "cursor-pointer"
                }`}
              >
                <span
                  className="w-6 h-6 rounded-full border border-black/10"
                  style={{
                    backgroundColor: colorMap[color] ?? color,
                  }}
                />
              </button>
            );
          })}
        </div>
      </div>

    
      <div className="space-y-3">
        <p className="text-sm font-medium">Size</p>

        <div className="flex flex-wrap gap-2">
          {sizes.map((variant) => {
            const isSelected =
              selectedVariant?.id === variant.id;

            const isAvailable = variant.stock_quantity > 0;

            return (
              <button
                key={variant.id}
                type="button"
                disabled={!isAvailable}
                onClick={() => handleSizeChange(variant.size)}
                className={`w-12 h-9 border text-xs transition-colors ${
                  isSelected
                    ? "bg-black text-white border-black"
                    : "bg-white text-gray-800 border-gray-200 hover:border-black"
                } ${
                  !isAvailable
                    ? "opacity-30 cursor-not-allowed line-through"
                    : ""
                }`}
              >
                {variant.size}
              </button>
            );
          })}
        </div>
      </div>

      {/* Stock Information */}
      <p className="text-xs text-gray-500">
        {stock > 0
          ? `${stock} items in stock`
          : "Currently unavailable"}
      </p>

      {/* Quantity and Actions */}
      <div className="flex items-center gap-2">

        {/* Quantity */}
        <div className="flex items-center border border-gray-200 h-11">
          <button
            type="button"
            onClick={decreaseQuantity}
            disabled={quantity <= 1 || stock <= 0}
            className="px-3 h-full hover:bg-gray-50 disabled:opacity-30"
            aria-label="Decrease quantity"
          >
            <Minus size={14} />
          </button>

          <span className="text-sm min-w-6 text-center">
            {quantity}
          </span>

          <button
            type="button"
            onClick={increaseQuantity}
            disabled={quantity >= stock || stock <= 0}
            className="px-3 h-full hover:bg-gray-50 disabled:opacity-30"
            aria-label="Increase quantity"
          >
            <Plus size={14} />
          </button>
        </div>

        {/* Add to Cart */}
        <button
          type="button"
          onClick={onAddToCart}
          disabled={!selectedVariant || stock <= 0}
          className="flex-1 h-11 bg-black text-white text-sm font-medium flex items-center justify-center gap-2 hover:bg-gray-800 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          <ShoppingBag size={16} />
          Add to Cart
        </button>

        {/* Wishlist */}
        <button
          type="button"
          onClick={onToggleWishlist}
          className={`w-11 h-11 border flex items-center justify-center transition-colors ${
            wishlisted
              ? "border-black text-black"
              : "border-gray-200 text-gray-600 hover:border-black"
          }`}
          aria-label="Toggle wishlist"
          aria-pressed={wishlisted}
        >
          <Heart
            size={17}
            fill={wishlisted ? "currentColor" : "none"}
          />
        </button>
      </div>

      {/* Product Details */}
      <div className="border-t border-gray-200 pt-4 space-y-3">

        <h3 className="text-sm font-medium">
          Product Details
        </h3>

        <div className="space-y-2 text-xs text-gray-500">
          <p>
            Category: {product.category?.name ?? "N/A"}
          </p>

          <p>
            SKU: {selectedVariant?.sku ?? "N/A"}
          </p>
        </div>

        {/* Product Tags */}
        <div className="flex flex-wrap gap-2 pt-1">
          {tags.map((tag, index) => (
            <span
              key={`${tag}-${index}`}
              className="px-3 py-1.5 border border-gray-200 text-[10px] text-gray-600"
            >
              {tag}
            </span>
          ))}
        </div>

      </div>

    </div>
  );
};

export default ProductInfo;
