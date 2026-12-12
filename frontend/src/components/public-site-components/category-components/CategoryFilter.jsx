import { SlidersHorizontal } from "lucide-react";

const CategoryFilter = ({ categories, activeSlug, onCategoryChange, filters, onFilterChange, onClear }) => (
  <aside className="h-fit border-y border-stone-200 py-5 lg:sticky lg:top-24 lg:border-y-0 lg:py-0">
    <div className="mb-5 flex items-center justify-between">
      <h2 className="flex items-center gap-2 text-sm font-semibold"><SlidersHorizontal size={16} /> Refine</h2>
      <button onClick={onClear} className="text-xs text-stone-500 underline underline-offset-4 hover:text-black">Clear</button>
    </div>
    <details open className="group border-t border-stone-200 py-4">
      <summary className="cursor-pointer list-none text-xs font-semibold uppercase tracking-wider">Categories</summary>
      <div className="mt-4 flex flex-wrap gap-2 lg:flex-col lg:items-start">
        {categories.map((item) => <button key={item.id} onClick={() => onCategoryChange(item.slug)} className={`text-left text-sm transition hover:text-[#9b8065] ${activeSlug === item.slug ? "font-semibold text-black" : "text-stone-500"}`}>{item.name}</button>)}
      </div>
    </details>
    <details open className="border-t border-stone-200 py-4">
      <summary className="cursor-pointer list-none text-xs font-semibold uppercase tracking-wider">Price range</summary>
      <div className="mt-4 flex items-center gap-2">
        <input aria-label="Minimum price" type="number" min="0" placeholder="Min" value={filters.min_price} onChange={(e) => onFilterChange("min_price", e.target.value)} className="w-full rounded border border-stone-200 px-3 py-2 text-sm outline-none focus:border-stone-700" />
        <span className="text-stone-400">–</span>
        <input aria-label="Maximum price" type="number" min="0" placeholder="Max" value={filters.max_price} onChange={(e) => onFilterChange("max_price", e.target.value)} className="w-full rounded border border-stone-200 px-3 py-2 text-sm outline-none focus:border-stone-700" />
      </div>
    </details>
    <details className="border-t border-stone-200 py-4">
      <summary className="cursor-pointer list-none text-xs font-semibold uppercase tracking-wider">Availability</summary>
      <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm text-stone-600"><input type="checkbox" checked={filters.in_stock} onChange={(e) => onFilterChange("in_stock", e.target.checked)} className="accent-black" /> In stock</label>
    </details>
  </aside>
);

export default CategoryFilter;
