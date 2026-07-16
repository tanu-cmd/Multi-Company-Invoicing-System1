from rest_framework import viewsets, status 
from rest_framework.permissions import AllowAny
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Client
from .serializers import ClientSerializer
from companies.models import Company
import logging

logger = logging.getLogger(__name__)

class ClientViewSet(viewsets.ModelViewSet):
    queryset = Client.objects.all()
    serializer_class = ClientSerializer
    permission_classes = [AllowAny]
    
    def create(self, request, *args, **kwargs):
        logger.debug(f"Creating client with data: {request.data}")
        serializer = self.get_serializer(data=request.data)
        
        if serializer.is_valid():
            try:
                default_company = Company.objects.first()
                if not default_company:
                    default_company = Company.objects.create(name="Default Company")
                
                client = serializer.save(company=default_company)
                logger.debug(f"Client created successfully: {client.id}")
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            except Exception as e:
                logger.error(f"Error creating client: {e}")
                return Response(
                    {"error": str(e)}, 
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )
        else:
            logger.error(f"Validation errors: {serializer.errors}")
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['get'])
    def recent(self, request):
        recent_clients = Client.objects.order_by('-created_at')[:10]  
        serializer = self.get_serializer(recent_clients, many=True)
        return Response(serializer.data)
from django.http import JsonResponse
from .models import Client

def client_list(request):
    clients = Client.objects.all().values()
    return JsonResponse(list(clients), safe=False)

from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Client

@api_view(['GET'])
def client_count(request):
    """
    API endpoint that returns the count of clients.
    """
    count = Client.objects.count()
    return Response({'client_count': count})

@api_view(['PUT'])
def update_client(request, pk):
    try:
        client = Client.objects.get(pk=pk)
        client.notes = request.data.get('notes', client.notes)
        client.save()
        return Response({'status': 'success'})
    except Client.DoesNotExist:
        return Response({'error': 'Client not found'}, status=404)
    
    
    

