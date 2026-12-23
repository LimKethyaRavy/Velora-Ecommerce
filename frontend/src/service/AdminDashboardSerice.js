import { api } from "@/libs/api";


export const getStatistics = async () => {

    const response = await get(" api/admin/dashboard/statistics ");

    return response.data;
}

export const getRevenue = async () => {
    const response = await get("api/admin/dashboard/revenue");

    return response.data;
}



export const getOrderStatus = async () => {
    const response = await get("api/admin/dashboard/order-status");

    return response.data;
}

export const getPaymentMethos = async () => {

    const response = await get("api/admin/dashboard/payment-methos");

    return response.data;
}

export const getTopProduct = async () => {

    const response = await get("api/admin/dashboard/top-sellings");

    return response.data;
}

export const getRecentOrder = async () => {

    const response = await get("api/admin/dashboard/recent-order");

    return response.data;
}