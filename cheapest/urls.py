from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import path, include

admin.site.site_header = "Cheapest Admin"
admin.site.index_title = "Cheapest Admin Portal"

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', include('backend.urls')),  # Make sure this line exists
    path('auth/', include('djoser.urls')),
    path('auth/', include('djoser.urls.jwt')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
