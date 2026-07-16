from django.db import models
from decimal import Decimal
from django.utils import timezone 

class Invoice(models.Model):
    STATUS_CHOICES = [
        ('DRAFT', 'Draft'),
        ('PENDING', 'Pending'),
        ('PAID', 'Paid'),
        ('OVERDUE', 'Overdue'),
        ('CANCELLED', 'Cancelled'),
    ]
    
    invoice_number = models.CharField(max_length=20, unique=True, blank=True, null=True)
    company = models.CharField(max_length=255)
    client = models.CharField(max_length=255)
    issue_date = models.DateField(default=timezone.now)
    due_date = models.DateField(default=timezone.now)
    tax_rate = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    subtotal = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    tax_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    total = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    notes = models.TextField(blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='DRAFT')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def generate_invoice_number(self):
        if not self.company:
            return 'INV001'
            
        # Get company prefix (first 3 letters uppercase)
        prefix = self.company[:3].upper()
        
        # Get last invoice number for this company
        last_invoice = Invoice.objects.filter(
            invoice_number__startswith=prefix
        ).order_by('-invoice_number').first()
        
        if last_invoice:
            # Extract the number part and increment
            try:
                last_number = int(last_invoice.invoice_number[3:])
                new_number = str(last_number + 1).zfill(3)
            except ValueError:
                new_number = '001'
        else:
            new_number = '001'
            
        return f'{prefix}{new_number}'
    
    def save(self, *args, **kwargs):
        if not self.invoice_number:
            self.invoice_number = self.generate_invoice_number()
            
        super().save(*args, **kwargs)
        
        # Calculate totals based on items
        if self.id:
            items_total = sum(item.calculate_total() for item in self.items.all())
            self.subtotal = items_total
            self.tax_amount = Decimal(str(items_total)) * (Decimal(str(self.tax_rate)) / Decimal('100'))
            self.total = self.subtotal + self.tax_amount
            # Use update to avoid recursive save
            Invoice.objects.filter(id=self.id).update(
                subtotal=self.subtotal,
                tax_amount=self.tax_amount,
                total=self.total
            )
    
    def __str__(self):
        return f"{self.invoice_number} - {self.client}"


class InvoiceItem(models.Model):
    invoice = models.ForeignKey(Invoice, related_name='items', on_delete=models.CASCADE)
    description = models.CharField(max_length=255)
    quantity = models.PositiveIntegerField(default=1)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    discount = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    total = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    
    def calculate_total(self):
        item_total = Decimal(str(self.quantity)) * Decimal(str(self.price))
        if self.discount > 0:
            discount_amount = item_total * (Decimal(str(self.discount)) / Decimal('100'))
            item_total -= discount_amount
        return item_total
    
    def save(self, *args, **kwargs):
        self.total = self.calculate_total()
        super().save(*args, **kwargs)
        
        # Update invoice totals when item is saved
        if self.invoice:
            self.invoice.save()
    
    def __str__(self):
        return f"{self.description} ({self.quantity} x {self.price})"