from django.urls import path
from . import views

urlpatterns = [
    path('login/', views.login, name='login'),
    path('register/', views.register, name='register'),
    path('organization-login/', views.organization_login, name='organization_login'),
    # Remove or comment out the logout path until you implement it
    # path('logout/', views.logout_view, name='logout'),
]