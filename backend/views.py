from django.conf import settings
from django.db.models import Count
from django.shortcuts import get_object_or_404
from django_filters.rest_framework import DjangoFilterBackend
import googlemaps
from rest_framework.viewsets import ModelViewSet
from rest_framework.filters import SearchFilter, OrderingFilter
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from rest_framework.permissions import IsAuthenticated, IsAdminUser, IsAuthenticatedOrReadOnly, AllowAny
from rest_framework.decorators import action
import logging

from core import serializer

from .models import Product, Collection, Comment, ProductImage, Shop
from .serializers import ProductSerializer, CollectionSerializer, CommentSerializer, ProductImageSerializer, ShopSerializer
from .filter import ProductFilter
from .permissions import IsAdminOrReadOnly
from .pagination import DefaultPagination
from .google_places import GooglePlacesService

logger = logging.getLogger(__name__)

# Shop ViewSet for nearby shop picker
import logging
from rest_framework import status
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.viewsets import ModelViewSet
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter

from .models import Shop
from .serializers import ShopSerializer
#from .services import GooglePlacesService

logger = logging.getLogger(__name__)

class ShopViewSet(ModelViewSet):
    queryset = Shop.objects.filter(is_active=True)
    serializer_class = ShopSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    filter_backends = [DjangoFilterBackend, SearchFilter]
    search_fields = ['name', 'address']

    @action(detail=False, methods=['get'])
    def nearby(self, request):
        """
        GET /api/shops/nearby?lat=...&lng=...&radius=50
        Returns a list of Google-registered shops near the user's current location.
        """
        try:
            # Accept both parameter formats
            latitude = request.query_params.get('latitude') or request.query_params.get('lat')
            longitude = request.query_params.get('longitude') or request.query_params.get('lng')
            radius = int(request.query_params.get('radius', 50))  # Default 50 meters
            
            logger.info(f"Nearby shops request: lat={latitude}, lng={longitude}, radius={radius}")

            if not latitude or not longitude:
                return Response(
                    {'error': 'latitude and longitude parameters are required'}, 
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Convert to float
            try:
                lat = float(latitude)
                lng = float(longitude)
            except ValueError:
                return Response(
                    {'error': 'Invalid latitude or longitude format'}, 
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Define the place types to search for
            shop_types = [
                'store', 'supermarket', 'convenience_store', 'clothing_store', 
                'book_store', 'electronics_store', 'shoe_store', 'pharmacy',
                'bakery', 'florist', 'hardware_store', 'furniture_store','cafe',
                'restaurant','bar','meal_takeaway','meal_delivery','grocery_or_supermarket',
                'shopping_mall','spa','hair_care','kitchen_store','pet_store','jewelry_store',
                'department_store','home_goods_store','car_rental','car_dealer','beauty_salon','drugstore','physiotherapist'
                
            ]
            
            all_shops = {}
            google_places_service = GooglePlacesService()
            
            # Iterate through all shop types to get a more comprehensive list
            for place_type in shop_types:
                shops_of_type = google_places_service.get_nearby_shops(
                    latitude=lat,
                    longitude=lng,
                    radius=radius,
                    place_type=place_type
                )
                for shop in shops_of_type:
                    # Use place_id to deduplicate results
                    all_shops[shop['place_id']] = shop
            
            final_shops_list = list(all_shops.values())
            
            logger.info(f"Returning {len(final_shops_list)} Google Places shops")
            return Response(final_shops_list, status=status.HTTP_200_OK)

        except Exception as e:
            logger.error(f"Error in ShopViewSet.nearby: {e}")
            return Response(
                {'error': f'Server error: {str(e)}'}, 
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=False, methods=['post'])
    def create_from_google(self, request):
        """
        POST /api/shops/create_from_google
        Create or retrieve a shop from Google Places data.
        """
        place_id = request.data.get('place_id')
        if not place_id:
            return Response(
                {'error': 'place_id is required'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
            
        # Check if shop already exists
        existing_shop = Shop.objects.filter(place_id=place_id).first()
        if existing_shop:
            serializer = self.get_serializer(existing_shop)
            return Response(serializer.data)
            
        # Create new shop from provided data
        try:
            serializer = self.get_serializer(data={
                'name': request.data.get('name', ''),
                'address': request.data.get('address', ''),
                'latitude': request.data.get('lat'),
                'longitude': request.data.get('lng'),
                'place_id': place_id,
                'rating': request.data.get('rating'),
                'price_level': request.data.get('price_level'),
                'photo_reference': request.data.get('photo_reference'),
            })
            serializer.is_valid(raise_exception=True)
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        except Exception as e:
            logger.error(f"Error creating shop from Google data: {e}")
            return Response(
                {'error': f'Error creating shop: {str(e)}'}, 
                status=status.HTTP_400_BAD_REQUEST
            )

class CommentViewSet(ModelViewSet):
    serializer_class = CommentSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    
    def get_queryset(self):
        product_pk = self.kwargs.get('product_pk')
        if product_pk:
            return Comment.objects.filter(product_id=product_pk)
        return Comment.objects.all()
    
    def perform_create(self, serializer):
        product_id = self.kwargs.get('product_pk')
        product = get_object_or_404(Product, pk=product_id)
        serializer.save(user=self.request.user, product=product)

class ProductViewSet(ModelViewSet):
    queryset = Product.objects.prefetch_related('images').select_related('shop').all()
    serializer_class = ProductSerializer
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_class = ProductFilter
    pagination_class = DefaultPagination
    #permission_classes = [IsAdminOrReadOnly]
    search_fields = ['title', 'description', 'collection__title']
    ordering_fields = ['price', 'created_at']
    
    def perform_create(self, serializer):
        user = self.request.user if self.request.user.is_authenticated else None
        serializer.save(user=user)
    
    # def perform_create(self, serializer):
    #     serializer.save(user=self.request.user)

class CollectionViewSet(ModelViewSet):
    queryset = Collection.objects.annotate(product_count=Count('products')).all()
    serializer_class = CollectionSerializer

class ProductImageViewSet(ModelViewSet):
    serializer_class = ProductImageSerializer
    
    def get_serializer_context(self):
        return {'product_id': self.kwargs['product_pk']}
    
    def get_queryset(self):
        return ProductImage.objects.filter(product_id=self.kwargs['product_pk'])