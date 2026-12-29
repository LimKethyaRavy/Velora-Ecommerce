import { api } from "@/libs/api";

// ==================Get all admin orders================
export const getAdminOrders = async (params = {}) => {
    const response = await api.get("/admin/orders", {
        params,
    });

    return response.data;
};

//================== Get one order's details================
export const getAdminOrderDetails = async (id) => {
    const response = await api.get(`/admin/orders/${id}`);

    return response.data;
};

// ==================Get dashboard statistics================
export const getAdminOrderStatistics = async () => {
    const response = await api.get("/admin/orders/statistics");

    return response.data;
};

// ==================Update order status=====================
export const updateAdminOrderStatus = async (id, status) => {
    const response = await api.patch(`/admin/orders/${id}/status`, {
        status,
    });

    return response.data;
};

export const codPaymentRecived = async (orderId) => {

    const response = await api.post(`/admin/orders/${orderId}/confirm-cod-payment`);

    return response.data;
}