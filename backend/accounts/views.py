import logging
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Organization
from .serializers import OrganizationSerializer, UserSerializer
from django.contrib.auth import get_user_model
from rest_framework.authtoken.models import Token
from django.contrib.auth import authenticate

# Get the User model
User = get_user_model()

# Configure the logger
logger = logging.getLogger(__name__)

@api_view(['POST'])
def login(request):
    username = request.data.get('username')
    password = request.data.get('password')

    if not all([username, password]):
        return Response({
            'message': 'Please provide both username and password'
        }, status=status.HTTP_400_BAD_REQUEST)

    user = authenticate(username=username, password=password)
    if user:
        token, created = Token.objects.get_or_create(user=user)
        return Response({
            'message': 'Login successful',
            'token': token.key,
            'user': UserSerializer(user).data
        })
    return Response({
        'message': 'Invalid credentials'
    }, status=status.HTTP_401_UNAUTHORIZED)

@api_view(['POST'])
def organization_login(request):
    email = request.data.get('email')
    password = request.data.get('password')
    logger.info(f"Attempting organization login for email: {email}") # Log attempt

    if not all([email, password]):
        logger.warning("Organization login failed: Missing email or password")
        return Response({
            'message': 'Please provide both email and password'
        }, status=status.HTTP_400_BAD_REQUEST)

    try:
        organization = Organization.objects.get(email=email)
        logger.info(f"Organization found: {organization.email}") # Log if found
    except Organization.DoesNotExist:
        organization = None
        logger.warning(f"Organization not found for email: {email}") # Log if not found

    if organization:
        password_correct = organization.check_password(password)
        logger.info(f"Password check result for {email}: {password_correct}") # Log password check result
        if password_correct:
            token, created = Token.objects.get_or_create(user=organization)
            logger.info(f"Organization login successful for {email}. Token {'created' if created else 'retrieved'}.") # Log success
            return Response({
                'message': 'Login successful',
                'token': token.key,
                'organization': OrganizationSerializer(organization).data
            })
        else:
            logger.warning(f"Organization login failed for email: {email}. Invalid credentials.") # Log failure reason
            return Response({
                'message': 'Invalid credentials'
            }, status=status.HTTP_401_UNAUTHORIZED)

    # If organization is not found
    return Response({
        'message': 'Invalid credentials'
    }, status=status.HTTP_401_UNAUTHORIZED)

@api_view(['POST'])
def register(request):
    try:
        data = {
            'username': request.data.get('username'),
            'email': request.data.get('email'),
            'password': request.data.get('password'),
            'confirm_password': request.data.get('confirm_password')
        }

        logger.debug('Received registration data: %s', data)

        required_fields = ['username', 'email', 'password', 'confirm_password']
        missing_fields = [field for field in required_fields if not data.get(field)]
        if missing_fields:
            logger.warning('Missing fields: %s', missing_fields)
            return Response({
                'message': 'Missing required fields',
                'errors': {field: ['This field is required'] for field in missing_fields}
            }, status=status.HTTP_400_BAD_REQUEST)

        if data['password'] != data['confirm_password']:
            return Response({
                'message': 'Passwords do not match'
            }, status=status.HTTP_400_BAD_REQUEST)

        serializer = UserSerializer(data=data)
        if serializer.is_valid():
            user = serializer.save()
            return Response({
                'message': 'User registered successfully',
                'user': {
                    'id': user.id,
                    'username': user.username,
                    'email': user.email
                }
            }, status=status.HTTP_201_CREATED)

        logger.error('Validation errors: %s', serializer.errors)
        return Response({
            'message': 'Validation failed',
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)

    except Exception as e:
        logger.error('Registration error: %s', str(e))
        return Response({
            'message': 'Registration failed',
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)