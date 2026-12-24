import { api } from "@/libs/api";

export const getStatistics = async () => {
    const response = await api.get("/admin/dashboard/statistics");
    return response.data;
}

export const getRevenue = async () => {
    const response = await api.get("/admin/dashboard/revenue");
    return response.data;
}

export const getOrderStatus = async () => {
    const response = await api.get("/admin/dashboard/order-status");
    return response.data;
}

export const getPaymentMethods = async () => {
    const response = await api.get("/admin/dashboard/payment-methods");
    return response.data;
}

export const getTopProduct = async () => {
    const response = await api.get("/admin/dashboard/top-sellings");
    return response.data;
}

export const getRecentOrder = async () => {
    const response = await api.get("/admin/dashboard/recent-order");
    return response.data;
}