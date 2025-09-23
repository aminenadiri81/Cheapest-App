from django.db import models
from django.conf import settings
from rest_framework.serializers import ValidationError

from .validators import validate_file_size
import math


class Collection(models.Model):
    title = models.CharField(max_length=120)
    def __str__(self):
        return self.title
    
    class Meta:
        ordering = ['title']


class Shop(models.Model):
    """
    Store information about shops (both custom and from Google Places)
    """
    name = models.CharField(max_length=120)
    address = models.TextField()
    latitude = models.DecimalField(max_digits=20, decimal_places=10)
    longitude = models.DecimalField(max_digits=20, decimal_places=10)
    # Track if this is from Google Places
    place_id = models.CharField(max_length=255, blank=True, null=True, unique=True)
    rating = models.DecimalField(max_digits=3, decimal_places=1, blank=True, null=True)
    price_level = models.IntegerField(blank=True, null=True)  # Added missing field
    photo_reference = models.CharField(max_length=500, blank=True, null=True)  # Added missing field
    phone = models.CharField(max_length=20, blank=True, null=True)
    website = models.URLField(blank=True, null=True)
    email = models.EmailField(blank=True, null=True)
    description = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True)
    
    def __str__(self):
        return self.name
    
    class Meta:
        ordering = ['name']
        indexes = [
            models.Index(fields=['place_id']),
            models.Index(fields=['latitude', 'longitude']),
        ]

    def distance_from(self, lat, lng):
        """Calculate distance in meters using Haversine formula"""
        return self.calculate_distance(lat, lng, float(self.latitude), float(self.longitude))
    
    @staticmethod
    def calculate_distance(lat1, lon1, lat2, lon2):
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


class Product(models.Model):
    """
    Product information including location and shop reference
    """
    collection = models.ForeignKey(Collection, on_delete=models.PROTECT, related_name='products')
    title = models.CharField(max_length=120)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    description = models.TextField(blank=True, null=True)
    shop = models.ForeignKey(Shop, on_delete=models.SET_NULL, null=True, blank=True, related_name='products')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    
    # User's location when creating the product (for 20m validation)
    user_latitude = models.DecimalField(max_digits=20, decimal_places=10)
    user_longitude = models.DecimalField(max_digits=20, decimal_places=10)
    
    # For backward compatibility and products without shop
    latitude = models.DecimalField(max_digits=20, decimal_places=10, blank=True, null=True)
    longitude = models.DecimalField(max_digits=20, decimal_places=1, blank=True, null=True)
    
    def __str__(self):
        return self.title
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['collection']),
            models.Index(fields=['user']),
            models.Index(fields=['shop']),
            models.Index(fields=['created_at']),
        ]
        
    @property
    def get_latitude(self):
        return self.shop.latitude if self.shop else self.latitude
        
    @property
    def get_longitude(self):
        return self.shop.longitude if self.shop else self.longitude
    
    def validate_shop_distance(self):
        """Validate that the shop is within 20 meters of user's location"""
        if self.shop:
            distance = self.shop.distance_from(self.user_latitude, self.user_longitude)
            if distance > 20:
                return False, f"Shop is {distance:.1f}m away, must be within 20m"
        return True, "Valid"
    

    def create(self, validated_data):
        uploaded_images = validated_data.pop('uploaded_images', [])
        shop_id = validated_data.pop('shop_id', None)
        
        # Remove serializer-only fields (not in Product model)
        validated_data.pop('shop_place_id', None)
        validated_data.pop('shop_name', None)
        validated_data.pop('shop_address', None)
        validated_data.pop('shop_latitude', None)
        validated_data.pop('shop_longitude', None)
        # (user_latitude, user_longitude, latitude, longitude are OK! They are model fields)

        # Handle shop assignment
        if shop_id:
            try:
                shop = Shop.objects.get(id=shop_id, is_active=True)
                validated_data['shop'] = shop
                # Optionally override product lat/lng with shop's
                validated_data['latitude'] = shop.latitude
                validated_data['longitude'] = shop.longitude
            except Shop.DoesNotExist:
                raise  ValidationError("Your error message")
        
        product = Product.objects.create(**validated_data)
        
        for image in uploaded_images:
            ProductImage.objects.create(product=product, image=image)
        
        return product        


class ProductImage(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(upload_to='product_images/', validators=[validate_file_size])


class Comment(models.Model):
    comment = models.TextField(blank=True, null=True)
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='comments')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    parent = models.ForeignKey('self', null=True, blank=True, on_delete=models.CASCADE, related_name='replies')
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return self.comment
    
    class Meta:
        ordering = ['created_at']