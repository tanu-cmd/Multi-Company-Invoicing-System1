from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from client_management.views import ClientViewSet
from django.conf import settings
from django.conf.urls.static import static

# Create a router and register our viewsets with it
router = DefaultRouter()
router.register(r'clients', ClientViewSet, basename='client')

urlpatterns = [
    path('admin/', admin.site.urls),
    # Include authentication URLs
    path('api/auth/', include('accounts.urls')),
    # Add the router URLs directly to the api/ path
    path('api/', include(router.urls)),
    # Uncomment these as you create the corresponding urls.py files
    # path('api/companies/', include('companies.urls')),
    # Make sure this line exists and is correct
    path('api/invoices/', include('invoices.urls')),
]

# Add static and media URLs for development
if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)