import axios from "axios";
import { api } from "../libs/api";

const API_URL = 'http://127.0.0.1:8000/api/suppliers';

export const getSupplier = async(params) => {

    const response = await axios.get(`${API_URL}/all`, { params });

    return response.data;
}

export const createSupplier = async(supplier) => {

    const response = await api.post("/admin/suppliers/create", supplier);

    return response.data;

}

export const updateSupplier = async(id, supplier) => {

    const response = await api.put(`/admin/suppliers/${id}`, supplier);

    return response.data;
}

export const showSupplier = async(id) => {
    const response = await axios.get(`${API_URL}/show/${id}`);

    return response.data;
}

export const deleteSupplier = async(id) => {
    const response = await api.delete(`/admin/suppliers/${id}`);

    return response.data;
}