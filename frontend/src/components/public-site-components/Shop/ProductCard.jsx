const ProductCard = ({ product }) => {
  const image =
    product.image?.[0]?.image_url || product.image_url || product.image;
  const price = Number(product.base_price || 0);

  return (
    <article className="group w-full">
      <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-[#F2F0EC]">
        {image ? (
          <img
            src={image}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-gray-400">
            No image available
          </div>
        )}

        {product.tags?.length > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-800 backdrop-blur-sm">
            {product.tags[0]}
          </span>
        )}
      </div>

      <div className="pt-4">
        <h3 className="line-clamp-2 text-sm font-medium leading-relaxed text-gray-800">
          {product.name}
        </h3>

        <div className="mt-2 flex items-center gap-2">
          <span className="text-sm font-semibold text-[#171717]">
            ${price.toFixed(2)}
          </span>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;