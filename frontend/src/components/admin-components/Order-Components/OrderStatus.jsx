
import React from "react";

const OrderStatus = ({ statistics }) => {

    const stats = [
        {
            label: "Total Orders",
            value: statistics?.total_orders ?? 0,
        },
        {
            label: "Pending",
            value: statistics?.pending ?? 0,
        },
        {
            label: "Processing",
            value: statistics?.processing ?? 0,
        },
        {
            label: "Shipped",
            value: statistics?.shipped ?? 0,
        },
        {
            label: "Delivered",
            value: statistics?.delivered ?? 0,
        },
        {
            label: "Cancelled",
            value: statistics?.cancelled ?? 0,
        },
    ];

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">

            {stats.map((item) => (
                <div
                    key={item.label}
                    className="bg-white border border-gray-200 rounded-xl p-5"
                >
                    <p className="text-sm text-gray-500">
                        {item.label}
                    </p>

                    <h2 className="text-2xl font-semibold mt-2">
                        {item.value}
                    </h2>
                </div>
            ))}

        </div>
    );
};

export default OrderStatus;
