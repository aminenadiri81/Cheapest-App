import apiClient from "./api-client";

export interface GoogleShop {
  id: string;
  name: string;
  address: string;
  rating?: number;
  user_ratings_total?: number;
  latitude: number;
  longitude: number;
}

export interface NearbyShop {
  id: number;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  distance?: number;
}

export interface Product {
  id: number;
  name: string;
  description?: string;
  price: number;
  image?: string;
  shop: number;
  created_by: number;
  created_at: string;
  updated_at: string;
}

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
      if (productData[key] !== null && productData[key] !== undefined) {
        formData.append(key, productData[key]);
      }
    });
    const { data } = await apiClient.post("/products/", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },

  getProducts: async (params?: any): Promise<Product[]> => {
    const { data } = await apiClient.get("/products/", { params });
    return data;
  },

  // Get products created by current user - uses filter on products endpoint
  getMyProducts: async (): Promise<Product[]> => {
    const { data } = await apiClient.get("/products/me/");
    return data;
  },

  // Get products by specific user ID
  getUserProducts: async (userId: number): Promise<Product[]> => {
    const { data } = await apiClient.get("/products/", {
      params: { created_by: userId },
    });
    return data;
  },
};

export default api;