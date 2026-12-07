import ProductCard from "./ProductCard";
import ProductCardSkeleton from "../../skeletons/ProductCardSkeleton";

const ProductGrid = ({ products, loading, error }) => {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 xl:grid-cols-4">
      {loading ? (
        Array.from({ length: 8 }, (_, index) => (
          <ProductCardSkeleton key={index} />
        ))
      ) : error ? (
        <p role="alert" className="col-span-full text-sm text-red-600">
          {error}
        </p>
      ) : products.length === 0 ? (
        <p className="col-span-full text-sm text-gray-500">
          No products found.
        </p>
      ) : (
        products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))
      )}
    </div>
  );
};

export default ProductGrid;
