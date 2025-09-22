from django.urls import path
from rest_framework_nested import routers
from . import views

router = routers.DefaultRouter()
router.register('products', views.ProductViewSet, basename='products')
router.register('collections', views.CollectionViewSet)
router.register('comments', views.CommentViewSet, basename='comments')
router.register('shops', views.ShopViewSet, basename='shops')

products_router = routers.NestedDefaultRouter(router, 'products', lookup='product')
products_router.register('comments', views.CommentViewSet, basename='product-comments')
products_router.register('images', views.ProductImageViewSet, basename='product-images')

# Remove the extra_patterns - not needed since ShopViewSet has nearby action
urlpatterns = router.urls + products_router.urls