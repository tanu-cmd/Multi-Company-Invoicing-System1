import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  createOutline,
  trashOutline,
  closeOutline,
  addOutline,
  documentTextOutline,
  gridOutline,
  peopleOutline,
  businessOutline,
  logOutOutline,
  menuOutline,
  arrowBackOutline,
  printOutline,
  mailOutline
} from 'ionicons/icons';
import { InvoiceService } from '../services/invoice.service';

interface InvoiceItem {
  description: string;
  quantity: number;
  price: number;
  discount: number;
  total: number;
}

@Component({
  selector: 'app-invoice-detail',
  templateUrl: './invoice-detail.component.html',
  styleUrls: ['./invoice-detail.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule]
})
export class InvoiceDetailComponent implements OnInit {
  sidebarCollapsed = false;
  selectedInvoice: any = null;
  showPreviewModal = true;
  invoice: any = {
    id: null,
    invoice_number: '',
    company: {
      name: '',
      id: null
    },
    client: {
      name: '',
      id: null
    },
    items: [
      {
        description: '',
        quantity: 0,
        price: 0,
        discount: 0,
        total: 0
      }
    ],
    taxRate: 0,
    subtotal: 0,
    taxAmount: 0,
    total: 0,
    status: 'DRAFT',
    issueDate: new Date().toISOString().split('T')[0],
    dueDate: new Date().toISOString().split('T')[0]
  };

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private invoiceService: InvoiceService
  ) {
    addIcons({
      'create-outline': createOutline,
      'trash-outline': trashOutline,
      'close-outline': closeOutline,
      'add-outline': addOutline,
      'document-text-outline': documentTextOutline,
      'grid-outline': gridOutline,
      'people-outline': peopleOutline,
      'business-outline': businessOutline,
      'log-out-outline': logOutOutline,
      'menu-outline': menuOutline,
      'arrow-back-outline': arrowBackOutline,
      'print-outline': printOutline,
      'mail-outline': mailOutline
    });
  }

  ngOnInit() {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.loadInvoice(id);
    } else {
      this.calculateTotals();
    }
  }

  loadInvoice(id: string) {
    this.invoiceService.getInvoices().subscribe({
      next: (data: any[]) => {
        const invoice = data.find(inv => inv.id == id); // Loose comparison to handle string/number mismatch
        if (invoice) {
          this.invoice = {
            ...this.invoice,
            ...invoice,
            company: {
              id: invoice.company?.id || null,
              name: invoice.company?.name || '',
              email: invoice.company?.email || '',
              phone: invoice.company?.phone || '',
              address: invoice.company?.address || ''
            },
            client: {
              id: invoice.client?.id || null,
              name: invoice.client?.name || '',
              email: invoice.client?.email || '',
              address: invoice.client?.address || ''
            },
            items: invoice.items || [
              {
                description: '',
                quantity: 0,
                price: 0,
                discount: 0,
                total: 0
              }
            ],
            issueDate: invoice.issue_date || new Date().toISOString().split('T')[0],
            dueDate: invoice.due_date || new Date().toISOString().split('T')[0],
            invoice_number: invoice.invoice_number || this.generateInvoiceNumber()
          };
          this.calculateTotals();
          this.selectedInvoice = this.invoice;
          this.showPreviewModal = true;
          console.log('Fetched invoice:', invoice);

        } else {
          console.error('Invoice not found');
          this.goBack();
        }
      },
      error: (error) => {
        console.error('Error loading invoice:', error);
        this.goBack();
      }
    });
  }

  generateInvoiceNumber(): string {
    if (!this.invoice.company?.name) return 'INV000';
    const prefix = this.invoice.company.name.substring(0, 3).toUpperCase();
    const last = this.getLastInvoiceNumber(prefix);
    return `${prefix}${String(last + 1).padStart(3, '0')}`;
  }

  getLastInvoiceNumber(prefix: string): number {
    let max = 0;
    this.invoiceService.getInvoices().subscribe({
      next: (invoices: any[]) => {
        invoices.forEach(inv => {
          if (inv.invoice_number?.startsWith(prefix)) {
            const num = parseInt(inv.invoice_number.substring(3)) || 0;
            max = Math.max(max, num);
          }
        });
      }
    });
    return max;
  }

  calculateItemTotal(item: InvoiceItem) {
    const qty = Number(item.quantity) || 0;
    const price = Number(item.price) || 0;
    const discount = Number(item.discount) || 0;

    const subtotal = qty * price;
    const discountAmount = subtotal * (discount / 100);
    item.total = parseFloat((subtotal - discountAmount).toFixed(2));
    this.calculateTotals();
    return item.total;
  }

  calculateTotals() {
    let subtotal = 0;
    this.invoice.items.forEach((item: any) => {
      const qty = Number(item.quantity) || 0;
      const price = Number(item.price) || 0;
      const discount = Number(item.discount) || 0;
      const total = qty * price * (1 - discount / 100);
      item.total = parseFloat(total.toFixed(2));
      subtotal += total;
    });

    const taxRate = Number(this.invoice.taxRate) || 0;
    const taxAmount = subtotal * (taxRate / 100);
    this.invoice.subtotal = parseFloat(subtotal.toFixed(2));
    this.invoice.taxAmount = parseFloat(taxAmount.toFixed(2));
    this.invoice.total = parseFloat((subtotal + taxAmount).toFixed(2));
  }

  addItem() {
    const item = {
      description: '',
      quantity: 1,
      price: 0,
      discount: 0,
      total: 0
    };
    this.invoice.items.push(item);
    this.calculateItemTotal(item);
  }

  removeItem(index: number) {
    if (this.invoice.items.length > 1) {
      this.invoice.items.splice(index, 1);
      this.calculateTotals();
    }
  }

  toggleSidebar() {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  navigateTo(route: string) {
    this.router.navigate([`/${route}`]);
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigate(['/auth/login']);
  }

  goBack() {
    this.router.navigate(['/invoices']);
  }

  getStatusClass(status: string): string {
    switch (status.toLowerCase()) {
      case 'paid': return 'status-paid';
      case 'pending': return 'status-pending';
      case 'overdue': return 'status-overdue';
      default: return '';
    }
  }

  viewInvoice(invoice: any) {
    this.selectedInvoice = invoice;
    this.showPreviewModal = true;
  }

  closePreviewModal() {
    this.showPreviewModal = false;
    this.selectedInvoice = null;
  }

  printInvoice() {
    window.print();
  }
}
