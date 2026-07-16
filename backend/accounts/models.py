from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils import timezone

class Organization(models.Model):
    name = models.CharField(max_length=255, unique=True)
    email = models.EmailField(unique=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

class User(AbstractUser):
    email = models.EmailField(unique=True)
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'users'
    # Add related_name to avoid clashes with auth.User
    groups = models.ManyToManyField(
        'auth.Group',
        related_name='custom_user_set',
        blank=True,
        help_text='The groups this user belongs to.',
        verbose_name='groups',
    )
    user_permissions = models.ManyToManyField(
        'auth.Permission',
        related_name='custom_user_set',
        blank=True,
        help_text='Specific permissions for this user.',
        verbose_name='user permissions',
    )
    
    # Use string reference for company to avoid circular import
    # Set null=True to allow creating users before companies
    company = models.ForeignKey('companies.Company', on_delete=models.CASCADE, null=True, blank=True)
    
    def __str__(self):
        return self.username


class Company(models.Model):
    name = models.CharField(max_length=255)
    # Add other fields as necessary

    def __str__(self):
        return self.name