
import React from "react";
import { Eye } from "lucide-react";
import OrderStatusBadge from "./OrderStatusBadge";

const OrderTable = ({ orders, onView }) => {

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const formatCurrency = (amount) => {
        return `$${Number(amount || 0).toFixed(2)}`;
    };

    return (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">

            <div className="overflow-x-auto">

                <table className="w-full text-sm text-left">

                    <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                        <tr>
                            <th className="px-5 py-4">Order</th>
                            <th className="px-5 py-4">Customer</th>
                            <th className="px-5 py-4">Items</th>
                            <th className="px-5 py-4">Date</th>
                            <th className="px-5 py-4">Total</th>
                            <th className="px-5 py-4">Payment</th>
                            <th className="px-5 py-4">Status</th>
                            <th className="px-5 py-4">Action</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">

                        {orders.length > 0 ? (
                            orders.map((order) => (

                                <tr
                                    key={order.id}
                                    className="hover:bg-gray-50 transition-colors"
                                >

                                    {/* Order ID */}
                                    <td className="px-5 py-4 font-medium">
                                        #{order.id}
                                    </td>

                                    {/* Customer */}
                                    <td className="px-5 py-4">
                                        <div>
                                            <p className="font-medium text-gray-900">
                                                {order.user?.name ||
                                                    order.shipping_address?.full_name ||
                                                    "Unknown"}
                                            </p>

                                            <p className="text-xs text-gray-500">
                                                {order.user?.email ||
                                                    order.shipping_address?.email ||
                                                    "No email"}
                                            </p>
                                        </div>
                                    </td>

                                    {/* Number of Items */}
                                    <td className="px-5 py-4 text-gray-600">
                                        {order.order_item?.length ?? 0} items
                                    </td>

                                    {/* Date */}
                                    <td className="px-5 py-4 text-gray-600 whitespace-nowrap">
                                        {formatDate(order.created_at)}
                                    </td>

                                    {/* Total */}
                                    <td className="px-5 py-4 font-medium whitespace-nowrap">
                                        {formatCurrency(order.total_amount)}
                                    </td>

                                    {/* Payment Status */}
                                    <td className="px-5 py-4">
                                        <OrderStatusBadge
                                            status={order.payment_status}
                                            type="payment"
                                        />
                                    </td>

                                    {/* Order Status */}
                                    <td className="px-5 py-4">
                                        <OrderStatusBadge
                                            status={order.status}
                                            type="order"
                                        />
                                    </td>

                                    {/* Action */}
                                    <td className="px-5 py-4">
                                        <button
                                            type="button"
                                            onClick={() => onView(order.id)}
                                            className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-black"
                                        >
                                            <Eye size={16} />
                                            View
                                        </button>
                                    </td>

                                </tr>

                            ))
                        ) : (

                            <tr>
                                <td
                                    colSpan="8"
                                    className="text-center py-10 text-gray-500"
                                >
                                    No orders found.
                                </td>
                            </tr>

                        )}

                    </tbody>

                </table>

            </div>
        </div>
    );
};

export default OrderTable;
