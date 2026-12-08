import { useEffect, useState } from "react";
import ShopHeader from "../../../components/public-site-components/Shop/ShopHeader";
import ShopSideBar from "../../../components/public-site-components/Shop/ShopSideBar";
import ShopToolBar from "../../../components/public-site-components/Shop/ShopToolBar";
import CategoryNavigation from "../../../components/public-site-components/Shop/CategoryNavigation";
import ProductGrid from "../../../components/public-site-components/Shop/ProductGrid";
import Pagination from "../../../components/public-site-components/Shop/Pagination";
import { getProduct } from "../../../service/productService";
import { useParams } from "react-router-dom";

const initialFilters = {
  category: "",
  genders: [],
  min_price: "",
  max_price: "",
  size: "",
  color: "",
  in_stock: false,
  on_sale: false,
  sort: "featured",
};

const ShopPage = () => {
  const [filters, setFilters] = useState(initialFilters);
  const [currentPage, setCurrentPage] = useState(1);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    from: 0,
    to: 0,
    total: 0,
    lastPage: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { collection } = useParams();

  const collectionConfig = {
    "new-arrivals": {
      title: "New Arrivals",
      description: "Discover the latest additions to our collection",
      sort: "new",
    },
    "best-sellers": {
      title: "Best Sellers",
      description: "Explore our most loved pieces.",
      sort: "best_selling",
    },

    trending: {
      title: "Trending Now",
      description: "Discover what's popular right now.",
      sort: "trending",
    },

    sale: {
      title: "Sale",
      description: "Find your favorite styles at special prices.",
      sort: "sale",
    },
  };

  useEffect(() => {
    let active = true;

    const fetchProducts = async () => {
      setLoading(true);
      setError("");

      const params = { page: currentPage, per_page: 12 };

      if(collection) {
        params.collection = collection;
      }

      if (filters.category) params.category = filters.category;
      if (filters.genders.length) params.gender = filters.genders;
      if (filters.min_price !== "") params.min_price = filters.min_price;
      if (filters.max_price !== "") params.max_price = filters.max_price;
      if (filters.size) params.size = filters.size;
      if (filters.color) params.color = filters.color;
      if (filters.in_stock) params.in_stock = true;
      if (filters.on_sale) params.on_sale = true;
      if (filters.sort) params.sort = filters.sort;

      try {
        const response = await getProduct(params);
        if (response?.success === false) {
          throw new Error(response.message || "Could not load products.");
        }

        const result = response?.data ?? response;
        const rows = Array.isArray(result?.data)
          ? result.data
          : Array.isArray(result)
            ? result
            : [];

        if (active) {
          setProducts(rows);
          setPagination({
            from: Number(result?.from ?? (rows.length ? 1 : 0)),
            to: Number(result?.to ?? rows.length),
            total: Number(result?.total ?? rows.length),
            lastPage: Math.max(1, Number(result?.last_page ?? 1)),
          });
        }
      } catch (requestError) {
        if (active) {
          setError(
            requestError?.response?.data?.message ??
              requestError?.message ??
              "Could not load products.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    const timeoutId = setTimeout(fetchProducts, 250);
    return () => {
      active = false;
      clearTimeout(timeoutId);
    };
  }, [currentPage, filters, collection]);

  const updateFilter = (name, value) => {
    setLoading(true);
    setError("");
    setFilters((current) => ({ ...current, [name]: value }));
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setLoading(true);
    setError("");
    setFilters(initialFilters);
    setCurrentPage(1);
  };

  const changePage = (page) => {
    setLoading(true);
    setError("");
    setCurrentPage(page);
  };

  

  const currentCollection = collectionConfig[collection] || {
    title: "All Products",
      description: "Explore our complete collection",
      sort: "Feature"
  }

  return (
    <div className="min-h-screen bg-white">
      <ShopHeader title={currentCollection.title}
      description={currentCollection.description}
      />

      <div className="mx-auto max-w-[1400px] px-5 py-10 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[250px_1fr]">
          <ShopSideBar
            filters={filters}
            onChange={updateFilter}
            onClear={clearFilters}
          />

          <main className="min-w-0">
            <ShopToolBar
              from={pagination.from}
              to={pagination.to}
              total={pagination.total}
              sort={filters.sort}
              onSortChange={(sort) => updateFilter("sort", sort)}
            />
            <CategoryNavigation
              category={filters.category}
              onCategoryChange={(category) =>
                updateFilter("category", category)
              }
            />
            <ProductGrid products={products} loading={loading} error={error} />

            <Pagination
              currentPage={currentPage}
              totalPages={pagination.lastPage}
              onPageChange={changePage}
            />
          </main>
        </div>
      </div>
    </div>
  );
};

export default ShopPage;
