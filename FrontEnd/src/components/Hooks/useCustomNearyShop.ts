// import { useQuery } from '@tanstack/react-query';

// import type { NearbyShop } from '../types/shops';
// import apiClient from '../../services/api-client';

// interface UseCustomNearbyShopsParams {
//   lat: number | null;
//   lng: number | null;
//   radiusMeters: number;
//   enabled: boolean;
// }

// export const useCustomNearbyShops = ({
//   lat,
//   lng,
//   radiusMeters,
//   enabled
// }: UseCustomNearbyShopsParams) => {
//   return useQuery({
//     queryKey: ['customNearbyShops', lat, lng, radiusMeters],
//     queryFn: async (): Promise<NearbyShop[]> => {
//       if (!lat || !lng) return [];
      
//       const response = await apiClient.get('/shops/', {
//         params: {
//           latitude: lat,
//           longitude: lng,
//           radius: radiusMeters,
//         },
//       });
      
//       return response.data;
//     },
//     enabled: enabled && !!lat && !!lng,
//     staleTime: 5 * 60 * 1000,
//     retry: 2,
//     refetchOnWindowFocus: false,
//   });
// };