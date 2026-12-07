import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import {
  faLayerGroup,
  faPersonDress,
  faPerson,
  faBagShopping,
  faShoePrints,
  faGlasses,
} from "@fortawesome/free-solid-svg-icons";

const categories = [
  { name: "All Products", icon: faLayerGroup },
  { name: "Women", icon: faPersonDress },
  { name: "Men", icon: faPerson },
  { name: "Accessories", icon: faBagShopping },
  { name: "Shoes", icon: faShoePrints },
  { name: "Lifestyle", icon: faGlasses },
];

const CategoryNavigation = ({ category, onCategoryChange }) => {
  return (
    <section className="w-full mb-7">
      <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
        {categories.map((item) => (
          <button
            key={item.name}
            onClick={() =>
              onCategoryChange(item.name === "All Products" ? "" : item.name.toLowerCase())
            }
            className={`
              flex items-center gap-2.5
              whitespace-nowrap shrink-0
              px-5 py-3
              rounded-full
              text-sm font-medium
              border
              transition-all duration-300

              ${
                (category || "all products") ===
                (item.name === "All Products" ? "all products" : item.name.toLowerCase())
                  ? "bg-[#171717] text-white border-[#171717] shadow-sm"
                  : "bg-white text-gray-600 border-gray-200 hover:border-black hover:text-black"
              }
            `}
          >
            <FontAwesomeIcon icon={item.icon} className="text-sm" />

            <span>{item.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
};

export default CategoryNavigation;
