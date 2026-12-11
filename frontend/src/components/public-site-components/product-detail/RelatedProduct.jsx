import React from "react";
import ProductCard from "../Shop/ProductCard";

const RelatedProduct = ({ currentProduct, products }) => {

    if(!Array.isArray(products)) return null;
  const relatedProduct = products
    .filter(
      (product) =>
        product.category_id === currentProduct.category_id &&
        product.id != currentProduct.id,
    )
    .slice(0, 4);

  if (relatedProduct.length === 0) return null;
    
  return (
    <div className="lg:col-span-2 mt-4 border-t border-gray-200 pt-10 sm:mt-8">
      <section>
        <h2 className="mb-6 text-xl font-medium text-gray-900 sm:text-2xl">
          You may also like
        </h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
          {relatedProduct.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
};

export default RelatedProduct;
