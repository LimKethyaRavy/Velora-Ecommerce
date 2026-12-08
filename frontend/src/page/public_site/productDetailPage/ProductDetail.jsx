import { showProduct } from '@/service/productService';
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

const ProductDetail = () => {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { id } = useParams();

  useEffect(() => {
    let cancelled = false;

    const fetchProduct = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await showProduct(id);

        if (cancelled) return;

        if (response?.success === false) {
          throw new Error(response.message || 'Could not load product');
        }

        const productData = response?.data ?? response;
        setProduct(productData);
      } catch (err) {
        if (cancelled) return;
        console.error('Product fetching error:', err);
        setError(err.message || 'Something went wrong');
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
      setError('Invalid product ID');
    }

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return <div>Loading product...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  if (!product) {
    return <div>Product not found</div>;
  }

  return (
    <div className="product-detail">
      <h1>{product.name}</h1>
      <p>{product.description}</p>
      <p>{product.base_price}</p>
    </div>
  );
};

export default ProductDetail;