import { useMutation, useQueryClient } from "@tanstack/react-query"
import apiClient from "../../services/api-client";

// interface NewProduct{
//     title: string;
//     price: number;
//     collection: string;
//     latitude?: number;
//     longitude?: number;
//     description?: string;
//     images?: Array<{image: string}>;
// }

const useAddProduct = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (newProduct: FormData) => {
            const res = await apiClient.post("/products/", newProduct, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });
            return res.data;

        },
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ["products"]});
        },
        onError: (error) => {
            console.error("Error adding product:", error);
        }
    })
}

export default useAddProduct;