import { api } from "@/libs/api";

export const generatePayment = async (orderId) => {

    const response = await api.post("/payments/khqr/generate", {
        order_id: orderId,
    })

    return response.data
}

export const verifyPayment = async (paymentId) => {

    const response = await api.post(`/payments/khqr/payments/${paymentId}/verify`);

    return response.data;
}