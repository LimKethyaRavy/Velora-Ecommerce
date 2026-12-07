import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faGrip,
  faList,
  faArrowDownWideShort,
} from "@fortawesome/free-solid-svg-icons";

const ShopToolBar = ({ from, to, total, sort, onSortChange }) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
      <p className="text-sm text-gray-500">
        Showing <span className="font-semibold text-black">{from}-{to}</span>{" "}
        of <span className="ml-1 font-semibold text-black">{total} products</span>
      </p>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <FontAwesomeIcon
            icon={faArrowDownWideShort}
            className="text-gray-500"
          />

          <select
            value={sort}
            onChange={(event) => onSortChange(event.target.value)}
            className="bg-transparent text-sm outline-none cursor-pointer"
          >
            <option value="featured">Featured</option>
            <option value="newest">Newest</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>

        <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
          <button className="p-2 bg-black text-white">
            <FontAwesomeIcon icon={faGrip} />
          </button>

          <button className="p-2 text-gray-500 hover:bg-gray-100">
            <FontAwesomeIcon icon={faList} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShopToolBar;
