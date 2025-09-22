
from django.contrib import admin
from django.utils.html import format_html
from .models import Collection, Product, Comment, ProductImage

# Register your models here.

class ProductImageInline(admin.TabularInline):
    model = ProductImage
    readonly_fields = ['thumbnail']
    
    def thumbnail(self, instance):
        if instance.image.name:
            return format_html(f'<img src="{instance.image.url}" width="100"/>')
        return ''

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    inlines = [ProductImageInline]
    list_display = ['title', 'collection', 'price', 'created_at']

@admin.register(Collection)
class CollectionAdmin(admin.ModelAdmin):
    list_display = ['title']

@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = ['comment', 'product', 'user', 'parent', 'created_at']


