import { useQuery } from "@tanstack/react-query";
import apiClient from "../../services/api-client";
import type { FetchProducts } from "./useProducts";

/**
 * Fetch a single product by ID.
 *
 * @param productId - The ID of the product to fetch.
 * @returns React Query useQuery result for a single product.
 */
const useProduct = (productId: number | null) =>
  useQuery<FetchProducts, Error>({
    queryKey: ["product", productId],
    queryFn: async () => {
      if (!productId) throw new Error("No product id provided");
      const res = await apiClient.get<FetchProducts>(`/products/${productId}/`);
      return res.data;
    },
    enabled: !!productId, // Only run query if productId is truthy
  });

export default useProduct;
