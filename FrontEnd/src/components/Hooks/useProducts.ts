import { useQuery, keepPreviousData } from "@tanstack/react-query";
import apiClient from "../../services/api-client";

export interface FetchProducts {
  id: number;
  title: string;
  price: number;
  collection: number;
  latitude: number;
  longitude: number;
  description?: string;
  images: Array<{ image: string }>;
  shop_name: string;
  shop_address: string;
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
      return res.data;
    },
    placeholderData: keepPreviousData,
  });
export default useProducts;