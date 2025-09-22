import { useQuery } from '@tanstack/react-query';

import type { GoogleShop } from '../types/shops';
import apiClient from '../../services/api-client';

interface UseGoogleNearbyShopsParams {
  lat: number | null;
  lng: number | null;
  radiusMeters: number;
  enabled: boolean;
}

export const useGoogleNearbyShops = ({
  lat,
  lng,
  radiusMeters,
  enabled
}: UseGoogleNearbyShopsParams) => {
  return useQuery({
    queryKey: ['googleNearbyShops', lat, lng, radiusMeters],
    queryFn: async (): Promise<GoogleShop[]> => {
      if (!lat || !lng) return [];
      
      const response = await apiClient.get('/shops/nearby/', {
        params: {
          lat: lat,
          lng: lng,
          radius: radiusMeters,
        },
      });
      
      return response.data;
    },
    enabled: enabled && !!lat && !!lng,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
    refetchOnWindowFocus: false,
  });
};