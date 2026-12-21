import { api } from "@/libs/api";

export const processOrder = async (order) => {

    const response = await api.post("/orders/create", order);

    return response.data;

};

export const getOrder = async() => {

    const response = await api.get("/orders");

    return response.data;
}