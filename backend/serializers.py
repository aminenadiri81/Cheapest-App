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
    
    # User location for validation - FIXED: These should be read_only=True for API responses
    user_latitude = serializers.DecimalField(max_digits=20, decimal_places=10)
    user_longitude = serializers.DecimalField(max_digits=20, decimal_places=10)
    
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
        # DEBUG: Print received data
        print("🔍 DEBUG - Received validated_data:")
        print(f"shop_name: {validated_data.get('shop_name')}")
        print(f"shop_address: {validated_data.get('shop_address')}")
        print(f"shop_place_id: {validated_data.get('shop_place_id')}")
        print(f"shop_latitude: {validated_data.get('shop_latitude')}")
        print(f"shop_longitude: {validated_data.get('shop_longitude')}")
        print(f"user_latitude: {validated_data.get('user_latitude')}")
        print(f"user_longitude: {validated_data.get('user_longitude')}")
        
        uploaded_images = validated_data.pop('uploaded_images', [])
        shop_id = validated_data.pop('shop_id', None)
        
        # Get user location - but don't remove it if you want to store it
        user_latitude = validated_data.get('user_latitude')
        user_longitude = validated_data.get('user_longitude')
        
        # ✅ PERFECT: You're NOT popping shop data anymore!
        shop_latitude = validated_data.get('shop_latitude')
        shop_longitude = validated_data.get('shop_longitude')
        
        # Handle shop assignment
        if shop_id:
            try:
                shop = Shop.objects.get(id=shop_id, is_active=True)
                validated_data['shop'] = shop
                # Set product location to shop location
                validated_data['latitude'] = shop.latitude
                validated_data['longitude'] = shop.longitude
                
                # Also save shop info from the shop object
                validated_data['shop_name'] = shop.name
                validated_data['shop_address'] = shop.address
                validated_data['shop_place_id'] = shop.place_id
                validated_data['shop_latitude'] = shop.latitude
                validated_data['shop_longitude'] = shop.longitude
                
            except Shop.DoesNotExist:
                raise serializers.ValidationError({'shop_id': 'Invalid shop ID'})
        elif shop_latitude and shop_longitude:
            # Use coordinates from frontend when no shop_id (Google Places)
            validated_data['latitude'] = shop_latitude
            validated_data['longitude'] = shop_longitude
            # ✅ All shop_* fields will be automatically saved!

        print("🔍 DEBUG - Final validated_data before save:")
        print(f"shop_name: {validated_data.get('shop_name')}")
        print(f"shop_address: {validated_data.get('shop_address')}")
        print(f"latitude: {validated_data.get('latitude')}")
        print(f"longitude: {validated_data.get('longitude')}")
        print(f"shop_latitude: {validated_data.get('shop_latitude')}")
        print(f"shop_longitude: {validated_data.get('shop_longitude')}")

        product = Product.objects.create(**validated_data)
        
        print(f"🔍 DEBUG - Created product:")
        print(f"  - ID: {product.id}")
        print(f"  - shop_name: {product.shop_name}")
        print(f"  - shop_address: {product.shop_address}")
        print(f"  - latitude: {product.latitude}")
        print(f"  - longitude: {product.longitude}")
        print(f"  - shop_latitude: {product.shop_latitude}")
        print(f"  - shop_longitude: {product.shop_longitude}")
        
        for image in uploaded_images:
            ProductImage.objects.create(product=product, image=image)

        return product

class CollectionSerializer(serializers.ModelSerializer):
    products = ProductSerializer(many=True, read_only=True)
    products_count = serializers.IntegerField(read_only=True)   
    
    class Meta:
        model = Collection
        fields = ['id', 'title', 'products_count', 'products']