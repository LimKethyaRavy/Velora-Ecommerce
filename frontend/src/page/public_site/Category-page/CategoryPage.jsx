import { useContext, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import CategoryContext from "../../../feature/context/CategoryContext";
import { getProduct } from "../../../service/productService";
import CategoryHero from "../../../components/public-site-components/category-components/CategoryHeo";
import CategoryFilter from "../../../components/public-site-components/category-components/CategoryFilter";
import CategoryProductGrid from "../../../components/public-site-components/category-components/CategoryProductGrid";

const defaultFilters = { min_price: "", max_price: "", in_stock: false, sort: "featured" };

const CategoryPage = () => {
  const { categorySlug, subcategorySlug } = useParams();
  const navigate = useNavigate();
  const { categories = [], loading: categoriesLoading } = useContext(CategoryContext);
  const [filters, setFilters] = useState(defaultFilters);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, lastPage: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const parent = useMemo(() => categories.find((item) => item.slug === categorySlug && !item.parent_id), [categories, categorySlug]);
  const category = useMemo(() => subcategorySlug ? categories.find((item) => item.slug === subcategorySlug && String(item.parent_id) === String(parent?.id)) : null, [categories, parent, subcategorySlug]);
  const siblings = useMemo(() => categories.filter((item) => String(item.parent_id) === String(parent?.id)), [categories, parent]);

  useEffect(() => {
    setFilters(defaultFilters);
    setPage(1);
  }, [categorySlug, subcategorySlug]);

  useEffect(() => {
    if (categoriesLoading) return;
    let active = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const params = { page, per_page: 12, sort: filters.sort };
        if (subcategorySlug) {
          params.category = categorySlug;
          params.subcategory = subcategorySlug;
        } else {
          params.category = categorySlug;
        }
        if (filters.min_price !== "") params.min_price = filters.min_price;
        if (filters.max_price !== "") params.max_price = filters.max_price;
        if (filters.in_stock) params.in_stock = true;
        const response = await getProduct(params);
        if (response?.success === false) throw new Error(response.message || "Could not load products.");
        const result = response?.data ?? response;
        const rows = Array.isArray(result?.data) ? result.data : Array.isArray(result) ? result : [];
        if (active) {
          setProducts(rows);
          setPagination({ total: Number(result?.total ?? rows.length), lastPage: Math.max(1, Number(result?.last_page ?? 1)) });
        }
      } catch (e) {
        if (active) setError(e?.response?.data?.message ?? e?.message ?? "Could not load products.");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [categoriesLoading, categorySlug, subcategorySlug, page, filters]);

  const updateFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };

  if (categoriesLoading) return <div className="mx-auto max-w-7xl px-5 py-24 text-center text-sm text-stone-500">Loading category…</div>;
  if (!parent || (subcategorySlug && !category)) return <div className="mx-auto max-w-7xl px-5 py-24 text-center"><h1 className="font-serif text-3xl">Category not found</h1><p className="mt-3 text-sm text-stone-500">This category may have moved or is no longer available.</p></div>;

  return <div className="min-h-screen bg-white">
    <CategoryHero parent={parent} category={category} total={pagination.total} />
    <div className="mx-auto max-w-[1440px] px-5 py-9 sm:px-8 lg:px-12 lg:py-14">
      <div className="mb-7 flex flex-col gap-4 border-b border-stone-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs uppercase tracking-[0.14em] text-stone-500">{pagination.total} {pagination.total === 1 ? "product" : "products"}</p>
        <label className="flex items-center gap-3 text-xs text-stone-500">Sort by <select value={filters.sort} onChange={(e) => updateFilter("sort", e.target.value)} className="border-0 bg-transparent text-sm text-stone-900 outline-none"><option value="featured">Featured</option><option value="newest">Newest</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label>
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-12">
        <CategoryFilter categories={siblings} activeSlug={subcategorySlug} onCategoryChange={(slug) => navigate(`/categories/${encodeURIComponent(categorySlug)}/${encodeURIComponent(slug)}`)} filters={filters} onFilterChange={updateFilter} onClear={() => { setFilters(defaultFilters); setPage(1); }} />
        <CategoryProductGrid products={products} loading={loading} error={error} page={page} lastPage={pagination.lastPage} onPageChange={setPage} />
      </div>
    </div>
  </div>;
};

export default CategoryPage;
