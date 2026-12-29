import axios from "axios";
import { api } from "../libs/api";

const API_URL = 'http://127.0.0.1:8000/api/product';


export const getProduct = async(params = {}) => {

    const response = await axios.get(`${API_URL}/all`, {
        params,
    })

    return response.data;

}

export const createProduct = async(product) => {

    const response = await api.post("/admin/product/create", product);

    return response.data;
}

export const showProduct = async(id) => {

    const response = await axios.get(`${API_URL}/${id}`);

    return response.data
}

export const updateProduct = async(id, product) => {

   const response = await api.post(
    `/admin/product/update/${id}`,
    product, {
        headers: {

            "Content-Type": "multipart/form-data"

        }, 
        params: {
            _method: "PUT",
        },
    }
   );

   return response.data;
} 


export const deleteProduct = async(id, product) => {

    const response = await api.delete(`/admin/product/delete/${id}`, product);

    return response.data;
}