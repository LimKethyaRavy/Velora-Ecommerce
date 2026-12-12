import ProductCard from "../Shop/ProductCard";
import ProductCardSkeleton from "../../skeletons/ProductCardSkeleton";

const CategoryProductGrid = ({ products, loading, error, page, lastPage, onPageChange }) => (
  <div>
    {error ? <div role="alert" className="rounded border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div> : loading ? (
      <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6">{Array.from({ length: 6 }, (_, i) => <ProductCardSkeleton key={i} />)}</div>
    ) : products.length ? <>
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>
      {lastPage > 1 && <nav aria-label="Pagination" className="mt-12 flex justify-center gap-2">{Array.from({ length: lastPage }, (_, i) => i + 1).map((number) => <button key={number} onClick={() => onPageChange(number)} aria-current={page === number ? "page" : undefined} className={`h-10 min-w-10 border px-3 text-sm ${page === number ? "border-black bg-black text-white" : "border-stone-200 hover:border-black"}`}>{number}</button>)}</nav>}
    </> : <div className="border-y border-stone-200 py-16 text-center"><p className="font-serif text-2xl">No pieces found</p><p className="mt-2 text-sm text-stone-500">Try adjusting your filters.</p></div>}
  </div>
);

export default CategoryProductGrid;
