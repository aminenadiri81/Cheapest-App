from itertools import product
from rest_framework import serializers
from .models import Comment, Collection, Product, ProductImage, Shop

class CommentSerializer(serializers.ModelSerializer):
    user = serializers.CharField(source='user.username', read_only=True)
    parent = serializers.PrimaryKeyRelatedField(queryset=Comment.objects.all(), allow_null=True, required=False)
    replies = serializers.SerializerMethodField()
    
    def get_replies(self, obj):
        if obj.replies.exists():
            return CommentSerializer(obj.replies.all(), many=True).data
        return None
    
    class Meta:
        model = Comment
        fields = ['id', 'comment', 'user', 'parent', 'created_at', 'replies'] 

class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ['id', 'image']  
          
    def create(self, validated_data):
        product_id = self.context['product_id']
        return ProductImage.objects.create(product_id=product_id, **validated_data)

class ShopSerializer(serializers.ModelSerializer):
    distance = serializers.SerializerMethodField()
    
    class Meta:
        model = Shop
        fields = ['id', 'name', 'address', 'latitude', 'longitude', 
                  'place_id', 'rating', 'price_level', 'photo_reference', 
                  'distance', 'is_active']
    
    def get_distance(self, obj):
        if hasattr(obj, '_distance'):
            return round(obj._distance, 2)
        return None

class ProductSerializer(serializers.ModelSerializer):
    collection = serializers.PrimaryKeyRelatedField(queryset=Collection.objects.all())
    comments = CommentSerializer(many=True, read_only=True)
    images = ProductImageSerializer(many=True, read_only=True)
    
    # Shop fields for nearby shop picker
    shop = ShopSerializer(read_only=True)
    shop_id = serializers.IntegerField(write_only=True, required=False, allow_null=True)
    
    # User location for 20m validation
    user_latitude = serializers.DecimalField(max_digits=20, decimal_places=10, write_only=True)
    user_longitude = serializers.DecimalField(max_digits=20, decimal_places=10, write_only=True)
    
    # For storing Google Places data when no shop is selected
    shop_place_id = serializers.CharField(required=False, allow_null=True, allow_blank=True)
    shop_name = serializers.CharField(required=False, allow_null=True, allow_blank=True)
    shop_address = serializers.CharField(required=False, allow_null=True, allow_blank=True)
    shop_latitude = serializers.DecimalField(max_digits=20, decimal_places=10, required=False, allow_null=True)
    shop_longitude = serializers.DecimalField(max_digits=20, decimal_places=10, required=False, allow_null=True)
    
    
    
    # Keep your existing image upload field
    uploaded_images = serializers.ListField(
        child=serializers.ImageField(), 
        write_only=True, 
        required=False
    )
    
    class Meta:
        model = Product
        fields = ['id', 'collection', 'title', 'price', 'latitude', 'longitude', 
                 'shop', 'shop_id', 'shop_place_id', 'shop_name', 'shop_address',
                 'shop_latitude', 'shop_longitude', 'description', 'created_at', 
                 'comments', 'images', 'uploaded_images', 'user_latitude', 'user_longitude']
        
                
    
    def validate(self, data):
        """Validate that shop is within 20 meters of user location"""
        shop_id = data.get('shop_id')
        user_lat = data.get('user_latitude')
        user_lng = data.get('user_longitude')
        
        if shop_id and user_lat and user_lng:
            try:
                shop = Shop.objects.get(id=shop_id, is_active=True)
                distance = shop.distance_from(user_lat, user_lng)
                
                if distance > 20:
                    raise serializers.ValidationError({
                        'shop_id': f'Selected shop is {distance:.1f}m away. Shop must be within 20 meters of your location.'
                    })
            except Shop.DoesNotExist:
                raise serializers.ValidationError({'shop_id': 'Invalid shop ID'})
        
        return data
    
    def create(self, validated_data):
        uploaded_images = validated_data.pop('uploaded_images', [])
        shop_id = validated_data.pop('shop_id', None)
        
        # Remove these from validated_data as they're not model fields
        shop_latitude = validated_data.pop('shop_latitude', None)
        shop_longitude = validated_data.pop('shop_longitude', None)
        user_latitude = validated_data.pop('user_latitude', None)
        user_longitude = validated_data.pop('user_longitude', None)
        validated_data.pop('shop_place_id', None)
        validated_data.pop('shop_name', None)
        validated_data.pop('shop_address', None)
        
        # Handle shop assignment
        if shop_id:
            try:
                shop = Shop.objects.get(id=shop_id, is_active=True)
                validated_data['shop'] = shop
                validated_data['latitude'] = shop.latitude
                validated_data['longitude'] = shop.longitude
            except Shop.DoesNotExist:
                raise serializers.ValidationError({'shop_id': 'Invalid shop ID'})
        elif shop_latitude and shop_longitude:
            # Use coordinates from frontend when no shop_id
            validated_data['latitude'] = shop_latitude
            validated_data['longitude'] = shop_longitude
        
        # Set the user's location if your model requires it
        if user_latitude is not None:
            validated_data['user_latitude'] = user_latitude
        if user_longitude is not None:
            validated_data['user_longitude'] = user_longitude

        product = Product.objects.create(**validated_data)
        
        for image in uploaded_images:
            ProductImage.objects.create(product=product, image=image)

        return product
class CollectionSerializer(serializers.ModelSerializer):
    products = ProductSerializer(many=True, read_only=True)
    products_count = serializers.IntegerField(read_only=True)   
    
    class Meta:
        model = Collection
        fields = ['id', 'title', 'products_count', 'products']
        


