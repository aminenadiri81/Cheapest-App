import axios from 'axios';
import type { GoogleShop, NearbyShop } from '../components/types/shops';

// For Vite projects
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

// OR for Create React App (keep your existing code)
// const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';

// OR hardcode for development
// const API_BASE_URL = 'http://localhost:8000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token if available
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `JWT ${token}`;
  }
  return config;
});

export const api = {
  // Get Google Places nearby shops (your existing endpoint)
  getNearbyShops: async (latitude: number, longitude: number, radius: number = 50): Promise<GoogleShop[]> => {
    const response = await apiClient.get('/shops/nearby/', {
      params: {
        lat: latitude,  // Changed from latitude to lat to match your backend
        lng: longitude, // Changed from longitude to lng to match your backend
        radius: radius,
      },
    });
    return response.data;
  },

  // Get custom registered shops from your Shop model
  getCustomShops: async (latitude: number, longitude: number, radius: number = 50): Promise<NearbyShop[]> => {
    const response = await apiClient.get('/shops/', {
      params: {
        latitude: latitude,
        longitude: longitude,
        radius: radius,
      },
    });
    return response.data;
  },

  // Get collections
  getCollections: async () => {
    const response = await apiClient.get('/collections/');
    return response.data;
  },

  // Create product
  createProduct: async (productData: any) => {
    const formData = new FormData();
    
    Object.keys(productData).forEach(key => {
      if (key === 'uploaded_images' && Array.isArray(productData[key])) {
        productData[key].forEach((image: File) => {
          formData.append('uploaded_images', image);
        });
      } else if (productData[key] !== null && productData[key] !== undefined) {
        formData.append(key, productData[key].toString());
      }
    });

    const response = await apiClient.post('/products/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Get products
  getProducts: async (params?: any) => {
    const response = await apiClient.get('/products/', { params });
    return response.data;
  },
};

export { apiClient };
export default api;