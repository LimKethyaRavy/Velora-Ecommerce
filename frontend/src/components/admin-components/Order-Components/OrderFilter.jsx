
import React from "react";
import { Search, RotateCcw } from "lucide-react";

const OrderFilters = ({ filters, setFilters, onReset }) => {

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFilters((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    return (
        <div className="bg-white border border-gray-200 rounded-xl p-4">

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                {/* Search */}
                <div className="relative">
                    <Search
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                        type="text"
                        name="search"
                        value={filters.search}
                        onChange={handleChange}
                        placeholder="Search order or customer..."
                        className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 text-sm outline-none focus:border-black"
                    />
                </div>

                {/* Order Status */}
                <select
                    name="status"
                    value={filters.status}
                    onChange={handleChange}
                    className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-black"
                >
                    <option value="">All Order Status</option>
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                </select>

                {/* Payment Status */}
                <select
                    name="payment_status"
                    value={filters.payment_status}
                    onChange={handleChange}
                    className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-black"
                >
                    <option value="">All Payment Status</option>
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                    <option value="refunded">Refunded</option>
                </select>

            </div>

            <div className="flex justify-end mt-4">
                <button
                    type="button"
                    onClick={onReset}
                    className="flex items-center gap-2 text-sm text-gray-500 hover:text-black"
                >
                    <RotateCcw size={15} />
                    Reset Filters
                </button>
            </div>

        </div>
    );
};

export default OrderFilters;
