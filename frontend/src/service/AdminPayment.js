
import { api } from "@/libs/api";

export const getAdminPayments = async (params = {}) => {
    const response = await api.get("/admin/payments", { params });
    return response.data;
};

export const getAdminPaymentStatistics = async () => {
    const response = await api.get("/admin/payments/statistics");
    return response.data;
};

export const getAdminPaymentDetails = async (paymentId) => {
    const response = await api.get(`/admin/payments/${paymentId}`);
    return response.data;
};
