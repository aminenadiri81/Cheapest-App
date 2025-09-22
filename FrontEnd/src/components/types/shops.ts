export interface GoogleShop {
  place_id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  rating?: number;
  price_level?: number | null;
  types: string[];
  is_open: boolean;
  distance: number;
  photo_reference?: string | null;
  id?: number;
}

export interface NearbyShop {
  id: number;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  created_at: string;
  distance?: number;
}

export interface Collection {
  id: number;
  title: string;
  description?: string;
  created_at?: string;
}

export interface Product {
  id: number;
  title: string;
  price: number;
  description?: string;
  collection: number;
  shop_name: string;
  shop_address: string;
  latitude: number;
  longitude: number;
  images: string[];
  created_at: string;
  user_latitude: number;
  user_longitude: number;
}