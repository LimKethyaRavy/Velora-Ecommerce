import { Sliders } from "lucide-react";

const genders = [
  { label: "Women", value: "women" },
  { label: "Men", value: "men" },
  { label: "Unisex", value: "unisex" },
];

const sizes = ["XS", "S", "M", "L", "XL", "XXL"];
const colors = [
  { name: "Black", swatch: "#111827" },
  { name: "White", swatch: "#FFFFFF" },
  { name: "Grey", swatch: "#9CA3AF" },
  { name: "Beige", swatch: "#A78B71" },
  { name: "Navy", swatch: "#1E3A8A" },
  { name: "Brown", swatch: "#8B5E3C" },
];

const ShopSideBar = ({ filters, onChange, onClear }) => {
  return (
    <aside className="h-fit rounded-xl border border-gray-100 bg-white p-5">
        <div className="flex items-center justify-between pb-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <Sliders size={20} />

            <h2 className="text-lg font-semibold">Filters</h2>
          </div>

          <button
            type="button"
            onClick={onClear}
            className="text-xs text-gray-400 hover:text-black"
          >
            Clear all
          </button>
        </div>

        <div className="py-5 border-b border-gray-100">
          <h3 className="font-semibold text-sm mb-4">Category</h3>

          <div className="space-y-3 py-3">
            {genders.map(({ label, value }) => (
              <label
                key={value}
                className="flex items-center gap-3 text-sm text-gray-600 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={filters.genders.includes(value)}
                  onChange={(event) => {
                    const nextGenders = event.target.checked
                      ? [...filters.genders, value]
                      : filters.genders.filter((gender) => gender !== value);
                    onChange("genders", nextGenders);
                  }}
                  className="accent-black"
                />
                {label}
              </label>
            ))}
          </div>
        </div>

        <div className="py-5 border-b border-gray-100">
          <h3 className="font-semibold text-sm mb-4">Price Range</h3>

          <div className="flex items-center gap-3">
            <input
              type="number"
              min="0"
              placeholder="Min"
              value={filters.min_price}
              onChange={(event) => onChange("min_price", event.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-black"
            />

            <span>-</span>

            <input
              type="number"
              min="0"
              placeholder="Max"
              value={filters.max_price}
              onChange={(event) => onChange("max_price", event.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-black"
            />
          </div>
        </div>

        <div className="py-5 border-b border-gray-100">
          <h3 className="font-semibold text-sm mb-4">Size</h3>

          <div className="grid grid-cols-3 gap-2">
            {sizes.map((size) => (
              <button
                key={size}
                type="button"
                aria-pressed={filters.size === size}
                onClick={() =>
                  onChange("size", filters.size === size ? "" : size)
                }
                className={`rounded-lg border py-2 text-sm transition ${
                  filters.size === size
                    ? "border-black bg-black text-white"
                    : "border-gray-200 hover:bg-black hover:text-white"
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        <div className="py-5 border-b border-gray-100">
          <h3 className="font-semibold text-sm mb-4">Color</h3>

          <div className="flex flex-wrap gap-3">
            {colors.map(({ name, swatch }) => (
              <button
                key={name}
                type="button"
                style={{ backgroundColor: swatch }}
                aria-pressed={filters.color === name}
                className={`h-7 w-7 rounded-full border border-gray-200 hover:ring-2 hover:ring-offset-2 hover:ring-black ${
                  filters.color === name ? "ring-2 ring-black ring-offset-2" : ""
                }`}
                aria-label={`Filter by ${name}`}
                title={name}
                onClick={() =>
                  onChange("color", filters.color === name ? "" : name)
                }
              />
            ))}
          </div>
        </div>

        <div className="pt-5">
          <h3 className="font-semibold text-sm mb-4">Availability</h3>

          <div className="space-y-3">
            {[
              { label: "In Stock", key: "in_stock" },
              { label: "On Sale", key: "on_sale" },
            ].map(({ label, key }) => (
              <label
                key={key}
                className="flex items-center gap-3 text-sm text-gray-600 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={filters[key]}
                  onChange={(event) => onChange(key, event.target.checked)}
                  className="accent-black"
                />
                {label}
              </label>
            ))}
          </div>
        </div>
    </aside>
  );
};

export default ShopSideBar;
