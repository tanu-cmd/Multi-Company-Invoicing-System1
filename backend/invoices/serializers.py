from rest_framework import serializers
from .models import Invoice, InvoiceItem

class InvoiceItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = InvoiceItem
        fields = ['id', 'description', 'quantity', 'price', 'discount', 'total']
        read_only_fields = ['total']

class InvoiceSerializer(serializers.ModelSerializer):
    items = InvoiceItemSerializer(many=True, required=False)
    company = serializers.CharField(required=True)
    client = serializers.CharField(required=True)
    
    class Meta:
        model = Invoice
        fields = [
            'id', 'invoice_number', 'company', 'client', 'issue_date', 
            'due_date', 'tax_rate', 'subtotal', 'tax_amount', 'total', 
            'notes', 'status', 'created_at', 'updated_at', 'items'
        ]
        read_only_fields = ['invoice_number', 'subtotal', 'tax_amount', 'total', 'created_at', 'updated_at']
    
    def to_internal_value(self, data):
        # Handle nested company and client data
        if 'company' in data and isinstance(data['company'], dict) and 'name' in data['company']:
            data['company'] = data['company']['name']
        
        if 'client' in data and isinstance(data['client'], dict) and 'name' in data['client']:
            data['client'] = data['client']['name']
        
        return super().to_internal_value(data)
    
    def create(self, validated_data):
        items_data = validated_data.pop('items', [])
        invoice = Invoice.objects.create(**validated_data)
        
        for item_data in items_data:
            InvoiceItem.objects.create(invoice=invoice, **item_data)
        
        # The invoice.save() will recalculate totals based on items
        invoice.save()
        return invoice
    
    def update(self, instance, validated_data):
        items_data = validated_data.pop('items', None)
        
        # Update invoice fields
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        
        # Update or create items if provided
        if items_data is not None:
            instance.items.all().delete()  # Remove existing items
            for item_data in items_data:
                InvoiceItem.objects.create(invoice=instance, **item_data)
        
        instance.save()  # This will recalculate totals
        return instance