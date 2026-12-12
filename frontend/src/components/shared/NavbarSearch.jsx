import React, { useState, useEffect, useRef, useMemo } from "react";
import { Search, X, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getProduct } from "@/service/productService";
function HighlightMatch({ text = "", query = "" }) {
  if (!query.trim()) return <>{text}</>;

  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "ig");
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, idx) =>
        part.toLowerCase() === query.toLowerCase() ? (
          <strong key={idx} className="font-semibold text-[#1c1c1c]">
            {part}
          </strong>
        ) : (
          <span key={idx}>{part}</span>
        )
      )}
    </>
  );
}

const NavbarSearch = ({
  variant = "desktop", // "desktop" | "mobile"
  onNavigate,
}) => {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const wrapperRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  // 1. Debounce user input (250ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  // 2. Fetch matching products from Laravel API
  useEffect(() => {
    if (!debouncedQuery) {
      setResults([]);
      setLoading(false);
      return;
    }

    let isCurrent = true; // Prevents stale responses from overwriting newer ones

    const fetchSearchResults = async () => {
      try {
        setLoading(true);
        // Passes ?search=...&limit=4 (adjust param key if your Laravel controller expects 'q' or 'keyword')
        const res = await getProduct({
          search: debouncedQuery,
          per_page: 4,
        });

        if (!isCurrent) return;

        // Handles common Laravel JSON shapes: array, { data: [...] }, or { data: { data: [...] } }
        const items = Array.isArray(res)
          ? res
          : Array.isArray(res?.data)
            ? res.data
            : Array.isArray(res?.data?.data)
              ? res.data.data
              : [];

        setResults(items.slice(0, 4));
      } catch (err) {
        if (isCurrent) {
          console.error("Navbar search error:", err);
          setResults([]);
        }
      } finally {
        if (isCurrent) setLoading(false);
      }
    };

    fetchSearchResults();

    return () => {
      isCurrent = false;
    };
  }, [debouncedQuery]);

  // 3. Close dropdown on outside click or Escape
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        inputRef.current?.blur();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Quick-filter suggestion pills
  const suggestions = useMemo(() => {
    if (!debouncedQuery) return [];
    return [
      `${debouncedQuery} for men`,
      `${debouncedQuery} dress`,
      `linen ${debouncedQuery}`,
    ];
  }, [debouncedQuery]);

  const showDropdown = isOpen && debouncedQuery.length > 0;
  const isMobile = variant === "mobile";

  const handleClear = () => {
    setQuery("");
    setDebouncedQuery("");
    setResults([]);
    inputRef.current?.focus();
  };

  const handleSelectProduct = (product) => {
    setIsOpen(false);
    onNavigate?.();
    navigate(`/products/${product.id}`);
  };

  const handleViewAll = (searchTerm) => {
    if (!searchTerm.trim()) return;
    setIsOpen(false);
    onNavigate?.();
    navigate(`/shop/all?search=${encodeURIComponent(searchTerm.trim())}`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleViewAll(query);
  };

  return (
    <div
      ref={wrapperRef}
      className={`relative ${
        isMobile
          ? "w-full mb-5 md:hidden"
          : "hidden md:block w-[190px] xl:w-[240px]"
      }`}
    >
      {/* Search Pill Input */}
      <form onSubmit={handleSubmit}>
        <div
          className={`flex items-center rounded-full transition-all ${
            isMobile ? "px-4 py-3" : "px-4 py-2"
          } ${
            showDropdown
              ? "bg-white ring-2 ring-[#3b5570]"
              : "bg-[#f5f3f1] hover:bg-[#efece8]"
          }`}
        >
          <Search
            size={isMobile ? 17 : 16}
            className="text-gray-500 shrink-0"
          />

          <input
            ref={inputRef}
            type="text"
            value={query}
            onFocus={() => setIsOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            placeholder="Search products..."
            aria-label="Search products"
            className={`w-full bg-transparent outline-none border-none pl-2 text-gray-700 placeholder:text-gray-400 ${
              isMobile ? "text-sm" : "text-xs"
            }`}
          />

          {loading ? (
            <Loader2 size={14} className="animate-spin text-gray-400 ml-1 shrink-0" />
          ) : (
            query && (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear search"
                className="text-gray-400 hover:text-gray-700 ml-1 shrink-0"
              >
                <X size={14} />
              </button>
            )
          )}
        </div>
      </form>

      {/* Dropdown Popover */}
      {showDropdown && (
        <div
          className={`mt-2 bg-white border border-gray-100 rounded-2xl shadow-xl overflow-hidden z-50 ${
            isMobile
              ? "w-full"
              : "absolute right-0 w-[340px] sm:w-[380px]"
          }`}
        >
          {/* Suggestion Pills */}
          <div className="flex flex-wrap gap-2 px-4 pt-3.5 pb-2">
            {suggestions.map((pill) => (
              <button
                key={pill}
                type="button"
                onClick={() => {
                  setQuery(pill);
                  setDebouncedQuery(pill);
                  inputRef.current?.focus();
                }}
                className="rounded-full border border-gray-200 px-3 py-1 text-[11px] text-gray-600 hover:border-[#a58b73] hover:text-[#1c1c1c] transition-colors"
              >
                {pill}
              </button>
            ))}
          </div>


          <div className="px-4 pt-2 pb-1 text-xs font-semibold text-[#1c1c1c]">
            Products
          </div>

          {loading ? (
            <div className="px-4 py-6 text-center text-xs text-gray-400">
              Searching products...
            </div>
          ) : results.length > 0 ? (
            <ul className="divide-y divide-gray-100 px-2">
              {results.map((product) => {
                const productName = product.name || product.title || "";
                const productImage =
                  product.primary_image?.image_url ||
                  product.primaryImage?.image_url ||
                  product.product_image?.find((image) => image.is_primary)?.image_url ||
                  product.product_image?.[0]?.image_url ||
                  product.image?.[0]?.image_url ||
                  product.image_url ||
                  product.thumbnail ||
                  product.image ||
                  product.images?.[0]?.image_url ||
                  product.images?.[0];
                const productSubtext =
                  product.audience ||
                  product.category?.name ||
                  (typeof product.category === "string" ? product.category : "");
                const productPrice =
                  product.base_price ??
                  product.sale_price ??
                  product.price ??
                  0;

                return (
                  <li key={product.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectProduct(product)}
                      className="flex w-full items-center justify-between gap-3 rounded-xl px-2.5 py-2.5 text-left hover:bg-[#f5f3f1] transition-colors"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="h-12 w-12 shrink-0 rounded-lg bg-[#f5f3f1] overflow-hidden">
                          {productImage && (
                            <img
                              src={productImage}
                              alt={productName}
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-xs sm:text-sm text-gray-700">
                            <HighlightMatch
                              text={productName}
                              query={debouncedQuery}
                            />
                          </p>
                          {productSubtext && (
                            <p className="text-[11px] text-gray-400 mt-0.5">
                              {productSubtext}
                            </p>
                          )}
                        </div>
                      </div>

                      <span className="shrink-0 text-xs sm:text-sm font-semibold text-[#1c1c1c]">
                        ${Number(productPrice).toFixed(0)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="px-4 py-6 text-center text-xs text-gray-400">
              No products found for &ldquo;{debouncedQuery}&rdquo;
            </div>
          )}

        
          <div className="mt-1 border-t border-gray-100 px-4 py-3 text-center">
            <button
              type="button"
              onClick={() => handleViewAll(debouncedQuery)}
              className="text-xs font-medium text-[#3b5570] hover:text-[#1c1c1c] hover:underline transition-colors"
            >
              View all results for &ldquo;{debouncedQuery}&rdquo;
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NavbarSearch;