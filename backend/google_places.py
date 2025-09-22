import math
import logging
import googlemaps
from django.conf import settings

logger = logging.getLogger(__name__)

class GooglePlacesService:
    def __init__(self):
        try:
            self.gmaps = googlemaps.Client(key=settings.GOOGLE_PLACES_API_KEY)
        except Exception as e:
            logger.error(f"Failed to initialize Google Maps client: {e}")
            self.gmaps = None
    
    def get_nearby_shops(self, latitude, longitude, radius=50, place_type='store'):
        """
        Get nearby shops from Google Places API
        
        Args:
            latitude: User's latitude
            longitude: User's longitude
            radius: Search radius in meters (default 50m)
            place_type: Type of places to search for
        
        Returns:
            List of shop dictionaries
        """
        try:
            if not self.gmaps:
                logger.error("Google Maps client not initialized")
                return []
                
            # Search for nearby places
            places_result = self.gmaps.places_nearby(
                location=(latitude, longitude),
                radius=radius,
                type=place_type  # 'store', 'restaurant', 'supermarket', etc.
            )
            
            shops = []
            for place in places_result.get('results', []):
                place_lat = place['geometry']['location']['lat']
                place_lng = place['geometry']['location']['lng']
                
                # Calculate distance using Haversine formula
                distance = self._calculate_distance(
                    latitude, longitude, place_lat, place_lng
                )
                
                shop = {
                    'place_id': place.get('place_id'),
                    'name': place.get('name'),
                    'address': place.get('vicinity', ''),
                    'lat': place_lat,
                    'lng': place_lng,
                    'rating': place.get('rating'),
                    'price_level': place.get('price_level'),
                    'types': place.get('types', []),
                    'is_open': place.get('opening_hours', {}).get('open_now'),
                    'distance': int(distance),
                    'photo_reference': place.get('photos', [{}])[0].get('photo_reference') if place.get('photos') else None,
                }
                shops.append(shop)
            
            # Sort by distance
            shops.sort(key=lambda x: x['distance'])
            return shops
            
        except Exception as e:
            logger.error(f"Error fetching Google Places: {e}")
            return []
    
    def _calculate_distance(self, lat1, lon1, lat2, lon2):
        """
        Calculate distance between two points using Haversine formula
        Returns distance in meters
        """
        # Convert decimal degrees to radians
        lat1, lon1, lat2, lon2 = map(math.radians, [lat1, lon1, lat2, lon2])
        
        # Haversine formula
        dlon = lon2 - lon1
        dlat = lat2 - lat1
        a = math.sin(dlat/2)**2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon/2)**2
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
        distance = 6371000 * c  # Earth radius in meters * c
        
        return distance