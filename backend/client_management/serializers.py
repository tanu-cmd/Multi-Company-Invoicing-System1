from rest_framework import serializers
from .models import Client

class ClientSerializer(serializers.ModelSerializer):
    postalCode = serializers.CharField(source='postal_code', required=False)
    organizationName = serializers.CharField(source='organization_name', required=False)
    taxId = serializers.CharField(source='tax_id', required=False)
    
    class Meta:
        model = Client
        fields = [
            'id', 'name', 'email', 'phone', 'address', 'city', 
            'state', 'country', 'postalCode', 'company',
            'organizationName', 'taxId', 'website', 'industry', 'notes'
        ]
        read_only_fields = ['company']
    
    def to_internal_value(self, data):
        if 'postalCode' in data:
            data['postal_code'] = data.pop('postalCode')
        if 'organizationName' in data:
            data['organization_name'] = data.pop('organizationName')
        if 'taxId' in data:
            data['tax_id'] = data.pop('taxId')
        return super().to_internal_value(data)