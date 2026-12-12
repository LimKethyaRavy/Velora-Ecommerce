import { getProduct, showProduct } from "@/service/productService";
import React, { useContext, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Check, Heart, Minus, Plus, ShoppingBag } from "lucide-react";
import ProductInfo from "@/components/public-site-components/product-detail/ProductInfo";
import ProductGallery from "@/components/public-site-components/product-detail/ProductGallery";
import RelatedProduct from "@/components/public-site-components/product-detail/RelatedProduct";
import CartContext from "@/feature/context/CartContext";
import { WishlistContext } from "@/feature/context/WishlistContext";
import ProductDetailSkeleton from "@/components/skeletons/ProductDetailSkeloton";
const ProductDetail = () => {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { addtoCart } = useContext(CartContext);
  const {
    addtoWishlist,
    removeFromWishlist,
    isWishlisted,
  } = useContext(WishlistContext);
  const { id } = useParams();
  const [relatedProduct, setRelatedProduct] = useState([]);

  useEffect(() => {
    let cancelled = false;

    const fetchProduct = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await showProduct(id);

        if (cancelled) return;

        if (response?.success === false) {
          throw new Error(response.message || "Could not load product");
        }

        const productData = response?.data ?? response;
        setProduct(productData);

        const relatedResponse = await getProduct({
          category_id: productData.category_id,
          per_page: 4,
        });

        const paginator = relatedResponse?.data;
        setRelatedProduct(
          Array.isArray(paginator?.data) ? paginator.data : [],
        );

        const firstAvailable = productData?.product_variant?.find(
          (variant) => variant.stock_quantity > 0,
        );

        setSelectedVariantId(firstAvailable?.id ?? null);
        setSelectedImage(0);
        setQuantity(1);
      } catch (err) {
        if (cancelled) return;
        console.error("Product fetching error:", err);
        setError(err.message || "Something went wrong");
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    if (id) {
      fetchProduct();
    } else {
      setLoading(false);
      setError("Invalid product ID");
    }

    return () => {
      cancelled = true;
    };
  }, [id]);


  const variants = useMemo(() => {
    return product?.product_variant ?? [];
  }, [product]);

  const colors = useMemo(() => {
    return [
      ...new Set(
        variants
          .filter((variant) => variant.stock_quantity > 0)
          .map((variant) => variant.color)
      )
    ];
  }, [variants]);

  const selectedVariant = useMemo(() => {
    return (
      variants.find(
        (variant) => variant.id === selectedVariantId
      ) ?? null
    );
  }, [variants, selectedVariantId]);


  const sizes = useMemo(() => {
    if (!selectedVariant) return [];

    return variants
      .filter(
        (variant) =>
          variant.color === selectedVariant.color &&
          variant.stock_quantity > 0
      )
      .map((variant) => variant.size);
  }, [variants, selectedVariant]);


  const images = useMemo(() => {
    const allImages = product?.product_image ?? [];

    const generalImages = allImages.filter(
      (image) => image.variant_id === null
    );

    const selectedColorVariantIds = selectedVariant
      ? variants
          .filter((variant) => variant.color === selectedVariant.color)
          .map((variant) => variant.id)
      : [];

    const variantImages = allImages.filter((image) =>
      selectedColorVariantIds.includes(image.variant_id)
    );

    return variantImages.length > 0
      ? [...variantImages, ...generalImages]
      : generalImages;
  }, [product, variants, selectedVariant]);

  const handleVariantChange = (variantId) => {
    const nextVariant = variants.find((variant) => variant.id === variantId);
    const colorChanged =
      selectedVariant?.color !== nextVariant?.color;

    setSelectedVariantId(variantId);
    setQuantity(1);

    if (colorChanged) {
      setSelectedImage(0);
    }
  };

  const handleToggleWishlist = () => {
    if (!product) return;

    const productId = product.product_id ?? product.id;
    if (isWishlisted(productId)) {
      removeFromWishlist(productId);
    } else {
      addtoWishlist(product);
    }
  };

  const handleAddToCart = () => {
  if (!selectedVariant || quantity > selectedVariant.stock_quantity) {
    return;
  }

  addtoCart({
    ...product,
    variant_id: selectedVariant.id,
    name: product.name,
    image: images[0]?.public_url ?? images[0]?.image_url ?? "",
    color: selectedVariant.color,
    size: selectedVariant.size,
    price: Number(selectedVariant.price ?? product.base_price),
    stock_quantity: selectedVariant.stock_quantity,
  }, quantity);
};

if (loading) {
  return <div>
    <ProductDetailSkeleton/>
  </div>;
}

if (error) {
  return <div>{error}</div>;
}

if (!product) {
  return <div>Product not found</div>;
}

return (
  <div className="mx-auto mt-4 grid max-w-[1280px] grid-cols-1 items-start gap-8 px-4 sm:mt-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(360px,.9fr)] lg:gap-12 lg:px-6">

  <ProductGallery
    images={images}
    selectedImage={selectedImage}
    setSelectedImage={setSelectedImage}
    productName={product.name}
  />

  <ProductInfo
    product={product}
    variants={variants}
    selectedVariant={selectedVariant}
    onVariantChange={handleVariantChange}
    quantity={quantity}
    onQuantityChange={setQuantity}
    onAddToCart={handleAddToCart}
    wishlisted={product ? isWishlisted(product.product_id ?? product.id) : false}
    onToggleWishlist={handleToggleWishlist}
  />

  <RelatedProduct
  currentProduct={product}
  products={relatedProduct}
/>

</div>
);
};

export default ProductDetail;
