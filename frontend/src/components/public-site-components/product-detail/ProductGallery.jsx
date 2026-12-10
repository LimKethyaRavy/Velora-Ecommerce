
import React from "react";
const ProductGallery = ({
  images = [],
  selectedImage,
  setSelectedImage,
  productName,
}) => {
  const activeImage = images[selectedImage] ?? images[0];

  if (!activeImage) {
    return (
      <div className="aspect-[4/5] w-full max-w-[560px] bg-gray-100 flex items-center justify-center text-sm text-gray-400">
        No product image available
      </div>
    );
  }

  return (
    <div className="grid w-full max-w-[620px] grid-cols-[52px_minmax(0,1fr)] gap-3 items-start sm:grid-cols-[64px_minmax(0,1fr)]">

      
      <div className="flex max-h-[560px] flex-col gap-2.5 overflow-y-auto">
        {images.map((image, index) => (
          <button
            key={image.id}
            type="button"
            onClick={() => setSelectedImage(index)}
            className={`w-full aspect-[4/5] shrink-0 overflow-hidden bg-gray-100 border transition-colors duration-200 ${
              selectedImage === index
                ? "border-black"
                : "border-transparent hover:border-gray-400"
            }`}
            aria-label={`View product image ${index + 1}`}
          >
            <img
              src={image.image_url}
              alt={`${productName} view ${index + 1}`}
              className="w-full h-full object-cover"
            />
          </button>
        ))}
      </div>

     
      <div className="w-full max-w-[560px] aspect-[4/5] max-h-[560px] bg-gray-100 overflow-hidden">
        <img
          src={activeImage.image_url}
          alt={productName}
          className="w-full h-full object-cover"
        />
      </div>

    </div>
  );
};

export default ProductGallery;
