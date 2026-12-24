
import React, { useCallback, useEffect, useState } from "react";
import {
    Search,
    Wallet,
    CircleCheck,
    Clock,
    CircleX,
    Eye,
    ChevronLeft,
    ChevronRight,
    X,
    RefreshCw,
} from "lucide-react";

import { getAdminPayments, getAdminPaymentDetails, getAdminPaymentStatistics } from "@/service/AdminPayment";
import { DotsRing } from "@/components/dots-ring";

const statusStyles = {
    paid: "bg-green-50 text-green-700",
    pending: "bg-yellow-50 text-yellow-700",
    failed: "bg-red-50 text-red-700",
    refunded: "bg-purple-50 text-purple-700",
};

const AdminPayment = () => {
    const [payments, setPayments] = useState([]);
    const [statistics, setStatistics] = useState({});
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [methodFilter, setMethodFilter] = useState("all");

    const [selectedPayment, setSelectedPayment] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);

    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);

    const fetchPayments = useCallback(async () => {
        try {
            setLoading(true);

            const params = {
                page,
                search: search || undefined,
                payment_status:
                    statusFilter !== "all" ? statusFilter : undefined,
                payment_method:
                    methodFilter !== "all" ? methodFilter : undefined,
            };

            const response = await getAdminPayments(params);

            setPayments(response.data?.data ?? []);
            setLastPage(response.data?.last_page ?? 1);
        } catch (error) {
            console.error("Failed to fetch payments:", error);
        } finally {
            setLoading(false);
        }
    }, [page, search, statusFilter, methodFilter]);

    const fetchStatistics = useCallback(async () => {
        try {
            const response = await getAdminPaymentStatistics();
            setStatistics(response);
        } catch (error) {
            console.error("Failed to fetch payment statistics:", error);
        }
    }, []);

    useEffect(() => {
        fetchPayments();
    }, [fetchPayments]);

    useEffect(() => {
        fetchStatistics();
    }, [fetchStatistics]);

    const handleViewPayment = async (paymentId) => {
        try {
            setDetailLoading(true);

            const response = await getAdminPaymentDetails(paymentId);

            setSelectedPayment(response.data);
        } catch (error) {
            console.error("Failed to fetch payment details:", error);
        } finally {
            setDetailLoading(false);
        }
    };

    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleString();
    };

    const formatCurrency = (amount, currency) => {
        const code = (currency || "usd").toUpperCase();

        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: code,
        }).format(Number(amount || 0));
    };

    const statCards = [
        {
            label: "Total Payments",
            value: statistics.total_payments ?? 0,
            icon: Wallet,
            color: "text-gray-700 bg-gray-100",
        },
        {
            label: "Successful",
            value: statistics.successful_payments ?? 0,
            icon: CircleCheck,
            color: "text-green-600 bg-green-50",
        },
        {
            label: "Pending",
            value: statistics.pending_payments ?? 0,
            icon: Clock,
            color: "text-yellow-600 bg-yellow-50",
        },
        {
            label: "Failed / Refunded",
            value:
                (statistics.failed_payments ?? 0) +
                (statistics.refunded_payments ?? 0),
            icon: CircleX,
            color: "text-red-600 bg-red-50",
        },
    ];

    return (
        <div className="p-4 md:p-6 space-y-6">

            {/* Page heading */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900">
                    Payment Management
                </h1>
                <p className="text-sm text-gray-500 mt-1">
                    Monitor and manage all customer transactions.
                </p>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {statCards.map((item) => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={item.label}
                            className="bg-white border border-gray-200 rounded-xl p-5"
                        >
                            <div className="flex justify-between items-center">
                                <p className="text-sm text-gray-500">
                                    {item.label}
                                </p>

                                <div className={`p-2 rounded-lg ${item.color}`}>
                                    <Icon size={20} />
                                </div>
                            </div>

                            <h2 className="text-2xl font-bold text-gray-900 mt-3">
                                {item.value}
                            </h2>
                        </div>
                    );
                })}
            </div>

        
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">

                <div className="p-5 border-b border-gray-200">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">

                        <div>
                            <h2 className="font-semibold text-gray-900">
                                Payment Transactions
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                                View all customer payment records.
                            </p>
                        </div>

                        <button
                            onClick={() => {
                                fetchPayments();
                                fetchStatistics();
                            }}
                            className="flex items-center justify-center gap-2 border rounded-lg px-4 py-2 text-sm hover:bg-gray-50"
                        >
                            <RefreshCw size={16} />
                            Refresh
                        </button>
                    </div>

                    {/* Search and filters */}
                    <div className="flex flex-col md:flex-row gap-3 mt-5">

                        <div className="relative flex-1">
                            <Search
                                size={18}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="text"
                                placeholder="Search payment ID..."
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setPage(1);
                                }}
                                className="w-full border rounded-lg pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-purple-200"
                            />
                        </div>

                        <select
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value);
                                setPage(1);
                            }}
                            className="border rounded-lg px-4 py-2.5 text-sm"
                        >
                            <option value="all">All Status</option>
                            <option value="paid">Paid</option>
                            <option value="pending">Pending</option>
                            <option value="failed">Failed</option>
                            <option value="refunded">Refunded</option>
                        </select>

                        <select
                            value={methodFilter}
                            onChange={(e) => {
                                setMethodFilter(e.target.value);
                                setPage(1);
                            }}
                            className="border rounded-lg px-4 py-2.5 text-sm"
                        >
                            <option value="all">All Methods</option>
                            <option value="bakong_khqr">Bakong KHQR</option>
                            <option value="cash_on_delivery">Cash on Delivery</option>
                        </select>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 text-gray-500">
                            <tr>
                                <th className="px-5 py-4">Payment ID</th>
                                <th className="px-5 py-4">Customer</th>
                                <th className="px-5 py-4">Method</th>
                                <th className="px-5 py-4">Amount</th>
                                <th className="px-5 py-4">Status</th>
                                <th className="px-5 py-4">Date</th>
                                <th className="px-5 py-4 text-center">Action</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="7" className="text-center py-12 text-gray-500">
                                        <div className="flex items-center justify-center">
                                            <DotsRing className="size-9 text-slate-700" />
                                        </div>
                                    </td>
                                </tr>
                            ) : payments.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="text-center py-12 text-gray-500">
                                        No payment records found.
                                    </td>
                                </tr>
                            ) : (
                                payments.map((payment) => (
                                    <tr
                                        key={payment.id}
                                        className="hover:bg-gray-50"
                                    >
                                        <td className="px-5 py-4 font-medium">
                                            #{payment.id}
                                        </td>

                                        <td className="px-5 py-4">
                                            <p className="font-medium text-gray-800">
                                                {payment.order?.user?.name ?? "Unknown"}
                                            </p>
                                            <p className="text-xs text-gray-400">
                                                Order #{payment.order_id}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            {payment.payment_method === "bakong_khqr"
                                                ? "Bakong KHQR"
                                                : "Cash on Delivery"}
                                        </td>

                                        <td className="px-5 py-4 font-medium">
                                            {formatCurrency(
                                                payment.amount,
                                                payment.currency
                                            )}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
                                                statusStyles[payment.payment_status] ??
                                                "bg-gray-100 text-gray-600"
                                            }`}>
                                                {payment.payment_status ?? "Unknown"}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-gray-500 whitespace-nowrap">
                                            {formatDate(payment.created_at)}
                                        </td>

                                        <td className="px-5 py-4 text-center">
                                            <button
                                                onClick={() => handleViewPayment(payment.id)}
                                                className="p-2 rounded-lg hover:bg-purple-50 text-purple-600"
                                                title="View payment details"
                                            >
                                                <Eye size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex justify-between items-center p-5 border-t">
                    <p className="text-sm text-gray-500">
                        Page {page} of {lastPage}
                    </p>

                    <div className="flex gap-2">
                        <button
                            disabled={page <= 1}
                            onClick={() => setPage((prev) => prev - 1)}
                            className="border p-2 rounded-lg disabled:opacity-40"
                        >
                            <ChevronLeft size={18} />
                        </button>

                        <button
                            disabled={page >= lastPage}
                            onClick={() => setPage((prev) => prev + 1)}
                            className="border p-2 rounded-lg disabled:opacity-40"
                        >
                            <ChevronRight size={18} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Payment details modal */}
            {selectedPayment && (
                <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-lg rounded-xl p-6 space-y-5">

                        <div className="flex justify-between items-center">
                            <h2 className="text-lg font-bold">
                                Payment Details #{selectedPayment.id}
                            </h2>

                            <button onClick={() => setSelectedPayment(null)}>
                                <X size={20} />
                            </button>
                        </div>

                        <div className="space-y-3 text-sm">
                            <DetailRow
                                label="Order ID"
                                value={`#${selectedPayment.order_id}`}
                            />

                            <DetailRow
                                label="Customer"
                                value={selectedPayment.order?.user?.name ?? "Unknown"}
                            />

                            <DetailRow
                                label="Amount"
                                value={formatCurrency(
                                    selectedPayment.amount,
                                    selectedPayment.currency
                                )}
                            />

                            <DetailRow
                                label="Payment Method"
                                value={selectedPayment.payment_method}
                            />

                            <DetailRow
                                label="Payment Status"
                                value={selectedPayment.payment_status}
                            />

                            <DetailRow
                                label="Transaction Hash"
                                value={selectedPayment.bakong_txn_hash ?? "—"}
                            />

                            <DetailRow
                                label="Collected By"
                                value={selectedPayment.collector?.name ?? "—"}
                            />

                            <DetailRow
                                label="Paid At"
                                value={formatDate(selectedPayment.paid_at)}
                            />

                            <DetailRow
                                label="Created At"
                                value={formatDate(selectedPayment.created_at)}
                            />
                        </div>

                        <button
                            onClick={() => setSelectedPayment(null)}
                            className="w-full bg-black text-white py-2.5 rounded-lg hover:bg-gray-800"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            {detailLoading && !selectedPayment && (
                <div className="fixed inset-0 z-50 bg-black/20 flex items-center justify-center">
                    <div className="bg-white rounded-lg px-6 py-5">
                        <DotsRing className="size-9 text-slate-700" />
                    </div>
                </div>
            )}
        </div>
    );
};

const DetailRow = ({ label, value }) => (
    <div className="flex justify-between gap-4 border-b pb-2">
        <span className="text-gray-500">{label}</span>
        <span className="text-gray-900 font-medium text-right break-all">
            {value}
        </span>
    </div>
);

export default AdminPayment;
