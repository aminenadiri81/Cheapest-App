import apiClient from "../../services/api-client";
import { useQuery } from "@tanstack/react-query";


export interface FetchCollection {
  id: number;
  title: string;
}

const useCollections = () =>
    useQuery<FetchCollection[], Error>({
        queryKey: ["collections"],
        queryFn: async () => {
          const res = await apiClient.get<FetchCollection[]>("/collections");
          return res.data;
        },
      });

export default useCollections;
