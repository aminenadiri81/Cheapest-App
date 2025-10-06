import { useQuery, keepPreviousData } from "@tanstack/react-query";
import apiClient from "../../services/api-client";

export interface FetchProducts {
  id: number;
  title: string;
  price: number;
  collection: number;
  latitude: number | null;
  longitude: number | null;
  description?: string;
  images: Array<{ 
    id: number;
    image: string;
  }>;
  
  // Shop information fields - ADDED MISSING FIELDS
  shop_name?: string | null;
  shop_address?: string | null;
  shop_place_id?: string | null;
  shop_latitude?: number | null;  // ADD THIS
  shop_longitude?: number | null; // ADD THIS
  
  // Related shop object (if exists)
  shop?: {
    id: number;
    name: string;
    address: string;
    latitude: number;
    longitude: number;
    rating?: number;
    place_id?: string;
  } | null;
  
  localisation?: string;
  created_at: string;
  user_latitude: number;
  user_longitude: number;
}

export interface PaginatedProducts {
  count: number;
  next: string | null;
  previous: string | null;
  results: FetchProducts[];
}

interface ProductQuery {
  page: number;
  pageSize: number;
  collection?: number | null;
  selectedCollection?: number | null;
}

const useProducts = (query: ProductQuery) => useQuery<PaginatedProducts, Error>({
    queryKey: ["products", query],
    queryFn: async () => {
      const res = await apiClient.get<PaginatedProducts>("/products/", {
        params:{
            page: query.page,  // DRF PageNumberPagination uses 'page'
            page_size: query.pageSize,
            collection: query.selectedCollection,
        }
      });
      
      // DEBUG: Log the first product to see all shop data
      if (res.data.results.length > 0) {
        console.log('🔍 API Response - First product data:', res.data.results[0]);
        console.log('🏪 Shop name:', res.data.results[0].shop_name);
        console.log('📍 Shop address:', res.data.results[0].shop_address);
        console.log('🗺️ Shop coordinates:', res.data.results[0].shop_latitude, res.data.results[0].shop_longitude);
        console.log('📍 Product coordinates:', res.data.results[0].latitude, res.data.results[0].longitude);
      }
      
      return res.data;
    },
    placeholderData: keepPreviousData,
});

export default useProducts;