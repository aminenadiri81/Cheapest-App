import type { GoogleShop, NearbyShop } from "../components/types/shops";
import apiClient from "./api-client";

export const api = {
  getNearbyShops: async (latitude: number, longitude: number, radius: number = 50): Promise<GoogleShop[]> => {
    const { data } = await apiClient.get("/shops/nearby/", {
      params: { lat: latitude, lng: longitude, radius },
    });
    return data;
  },

  getCustomShops: async (latitude: number, longitude: number, radius: number = 50): Promise<NearbyShop[]> => {
    const { data } = await apiClient.get("/shops/", {
      params: { latitude, longitude, radius },
    });
    return data;
  },

  getCollections: async () => {
    const { data } = await apiClient.get("/collections/");
    return data;
  },

  createProduct: async (productData: any) => {
    const formData = new FormData();
    Object.keys(productData).forEach((key) => {
      if (key === "uploaded_images" && Array.isArray(productData[key])) {
        productData[key].forEach((image: File) => formData.append("uploaded_images", image));
      } else if (productData[key] !== null && productData[key] !== undefined) {
        formData.append(key, String(productData[key]));
      }
    });
    const { data } = await apiClient.post("/products/", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },

  getProducts: async (params?: any) => {
    const { data } = await apiClient.get("/products/", { params });
    return data;
  },
};

export default api;