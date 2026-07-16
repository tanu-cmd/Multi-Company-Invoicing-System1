import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormArray, FormBuilder, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import { InvoiceService } from './services/invoice.service';
import { ClientService } from '../clients/services/client.service';
import { HttpClient } from '@angular/common/http';
import jsPDF from 'jspdf';
import { Invoice as InvoiceModelType } from './models/invoice.model';

type InvoiceStatus = 'PENDING' | 'DRAFT' | 'PAID' | 'OVERDUE' | 'CANCELLED';

interface Invoice {
  id?: number;
  invoice_number?: string;
  company: { name: string };
  client: { name: string };
  issue_date: string;
  due_date: string;
  tax_rate: number;
  subtotal: number;
  tax_amount: number;
  total: number;
  items: any[];
  status: InvoiceStatus;
}

@Component({
  selector: 'app-invoices',
  templateUrl: './invoices.component.html',
  styleUrls: ['./invoices.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule, ReactiveFormsModule]
})
export class InvoicesComponent implements OnInit {
  selectedInvoice: any = null;
  invoices: any[] = [];
  clients: any[] = [];
  sidebarCollapsed = false;
  showAddInvoiceModal = false;
  showPreviewModal = false;
  invoiceForm!: FormGroup;

  constructor(
    private invoiceService: InvoiceService,
    private clientService: ClientService,
    private router: Router,
    private fb: FormBuilder,
    private toastController: ToastController
  ) {
    this.initializeForm();
  }

  initializeForm() {
    this.invoiceForm = this.fb.group({
      company: ['', Validators.required],
      client: ['', Validators.required],
      issueDate: ['', Validators.required],
      dueDate: ['', Validators.required],
      taxRate: [0],
      items: this.fb.array([this.createItem()]),
      notes: ['']
    });
  }

  createItem() {
    return this.fb.group({
      description: ['', Validators.required],
      quantity: [1, [Validators.required, Validators.min(1)]],
      price: [0, [Validators.required, Validators.min(0)]],
      discount: [0, [Validators.min(0), Validators.max(100)]]
    });
  }

  get items() {
    return this.invoiceForm.get('items') as FormArray;
  }

  addItem() {
    this.items.push(this.createItem());
  }

  removeItem(index: number) {
    if (this.items.length > 1) {
      this.items.removeAt(index);
    }
  }

  getItemTotal(index: number): number {
    const item = this.items.at(index).value;
    const quantity = Number(item.quantity) || 0;
    const price = Number(item.price) || 0;
    const discount = Number(item.discount) || 0;
    const subtotal = quantity * price;
    const discountAmount = subtotal * (discount / 100);
    return parseFloat((subtotal - discountAmount).toFixed(2));
  }

  get subtotal(): number {
    return this.items.controls.reduce((sum, item, i) => sum + this.getItemTotal(i), 0);
  }

  get tax(): number {
    const taxRate = Number(this.invoiceForm.get('taxRate')?.value) || 0;
    return parseFloat((this.subtotal * (taxRate / 100)).toFixed(2));
  }

  get total(): number {
    return parseFloat((this.subtotal + this.tax).toFixed(2));
  }

  loadInvoices() {
    this.invoiceService.getInvoices().subscribe({
      next: (data) => {
        this.invoices = data.map(invoice => ({
          id: invoice.id,
          invoice_number: invoice.invoice_number || 'N/A',
          company: invoice.company || 'N/A',
          client: invoice.client || 'N/A',
          total: invoice.total || 0,
          due_date: invoice.due_date
        }));
      },
      error: (error) => {
        console.error('Error loading invoices:', error);
        this.presentToast('Error loading invoices', 'danger');
      }
    });
  }

  loadClients() {
    this.clientService.getClients().subscribe({
      next: (data) => {
        this.clients = data;
      },
      error: (error) => {
        console.error('Error loading clients:', error);
        this.presentToast('Error loading clients', 'danger');
      }
    });
  }

  ngOnInit() {
    this.loadInvoices();
    this.loadClients();

    if (this.selectedInvoice) {
      this.invoiceForm.patchValue({
        client: this.selectedInvoice.client.name
      });
    }

    setTimeout(() => {
      const ionIcons = document.querySelectorAll('ion-icon');
      ionIcons.forEach(icon => {
        icon.style.fontSize = '18px';
        icon.style.visibility = 'visible';
      });
    }, 100);
  }

  getStatusClass(status: string | undefined): string {
    if (!status) return '';
    switch (status.toLowerCase()) {
      case 'paid': return 'status-paid';
      case 'pending': return 'status-pending';
      case 'overdue': return 'status-overdue';
      default: return '';
    }
  }

  viewInvoice(id: number) {
    this.router.navigate(['/invoices', id]);
  }

  editInvoice(invoice: any) {
    this.selectedInvoice = invoice;
    this.showPreviewModal = true;
    console.log('Editing invoice:', invoice);
  }

  closePreviewModal() {
    this.showPreviewModal = false;
    this.selectedInvoice = null;
  }

  deleteInvoice(id: number) {
    if (confirm('Are you sure you want to delete this invoice?')) {
      this.invoiceService.deleteInvoice(id).subscribe({
        next: () => {
          this.invoices = this.invoices.filter(inv => inv.id !== id);
          this.presentToast('Invoice deleted successfully', 'success');
        },
        error: (error) => {
          console.error('Error deleting invoice:', error);
          this.presentToast('Error deleting invoice. Please try again.', 'danger');
        }
      });
    }
  }

  getCompanyName(value: string): string {
    return value || 'N/A';
  }

  getClientName(value: string): string {
    const client = this.clients.find(c => c.name === value);
    return client ? client.name : value;
  }

  createInvoice() {
    if (this.invoiceForm.valid) {
      const subtotal = this.subtotal;
      const taxAmount = this.tax;
      const total = this.total;
      const clientName = this.invoiceForm.get('client')?.value || '';
      const client = { name: clientName };

      const invoiceData: Invoice = {
        company: { name: this.invoiceForm.get('company')?.value || '' },
        client,
        issue_date: this.invoiceForm.get('issueDate')?.value || '',
        due_date: this.invoiceForm.get('dueDate')?.value || '',
        tax_rate: this.invoiceForm.get('taxRate')?.value || 0,
        subtotal,
        tax_amount: taxAmount,
        total,
        items: this.items.value,
        status: 'DRAFT'
      };

      this.invoiceService.createInvoice(invoiceData).subscribe({
        next: (response) => {
          const newInvoice = {
            id: response.id,
            invoice_number: response.invoice_number || 'N/A',
            company: invoiceData.company.name,
            client: invoiceData.client.name,
            total,
            due_date: invoiceData.due_date,
            status: 'PENDING'
          };
          this.invoices = [newInvoice, ...this.invoices];
          this.closeAddInvoiceModal();
          this.presentToast('Invoice created successfully', 'success');
        },
        error: (error) => {
          console.error('Error creating invoice:', error);
          this.presentToast('Error creating invoice. Please try again.', 'danger');
        }
      });
    } else {
      this.presentToast('Please fill in all required fields', 'warning');
      this.invoiceForm.markAllAsTouched();
    }
  }

  async presentToast(message: string, color: string = 'success') {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      color,
      position: 'bottom'
    });
    await toast.present();
  }

  openAddInvoiceModal() {
    this.showAddInvoiceModal = true;
  }

  closeAddInvoiceModal() {
    this.showAddInvoiceModal = false;
    this.invoiceForm.reset();
    while (this.items.length > 1) {
      this.items.removeAt(1);
    }
  }

  showInvoicePreview() {
    if (this.invoiceForm.valid) {
      this.showPreviewModal = true;
    } else {
      this.presentToast('Please fill in all required fields before preview', 'warning');
      this.invoiceForm.markAllAsTouched();
    }
  }

  editInvoiceFromPreview() {
    this.showPreviewModal = false;
  }

  downloadAsPDF() {
    if (!this.selectedInvoice) return;

    const pdf = new jsPDF();
    const pageWidth = pdf.internal.pageSize.width;
    const margin = 20;

    pdf.setFontSize(20);
    pdf.text('INVOICE', pageWidth / 2, 20, { align: 'center' });

    pdf.setFontSize(12);
    pdf.text(`Invoice Number: ${this.selectedInvoice.invoice_number}`, margin, 40);
    pdf.text(`Issue Date: ${new Date(this.selectedInvoice.issue_date).toLocaleDateString()}`, margin, 50);
    pdf.text(`Due Date: ${new Date(this.selectedInvoice.due_date).toLocaleDateString()}`, margin, 60);

    pdf.text('Bill To:', margin, 80);
    pdf.text(this.selectedInvoice.client?.name || 'N/A', margin, 90);

    let yPos = 120;
    const lineHeight = 10;
    const colWidth = (pageWidth - 2 * margin) / 5;

    pdf.setFont('helvetica', 'bold');
    pdf.text('Description', margin, yPos);
    pdf.text('Qty', margin + colWidth * 2, yPos);
    pdf.text('Price', margin + colWidth * 3, yPos);
    pdf.text('Total', margin + colWidth * 4, yPos);

    pdf.setFont('helvetica', 'normal');
    yPos += lineHeight;

    this.selectedInvoice.items.forEach((item: any) => {
      pdf.text(item.description, margin, yPos);
      pdf.text(item.quantity.toString(), margin + colWidth * 2, yPos);
      pdf.text(`$${item.price.toFixed(2)}`, margin + colWidth * 3, yPos);
      const itemTotal = item.quantity * item.price * (1 - item.discount / 100);
      pdf.text(`$${itemTotal.toFixed(2)}`, margin + colWidth * 4, yPos);
      yPos += lineHeight;
    });

    yPos += lineHeight;
    pdf.text('Subtotal:', margin + colWidth * 3, yPos);
    pdf.text(`$${this.selectedInvoice.subtotal.toFixed(2)}`, margin + colWidth * 4, yPos);

    yPos += lineHeight;
    pdf.text(`Tax (${this.selectedInvoice.tax_rate}%):`, margin + colWidth * 3, yPos);
    pdf.text(`$${this.selectedInvoice.tax.toFixed(2)}`, margin + colWidth * 4, yPos);

    yPos += lineHeight;
    pdf.setFont('helvetica', 'bold');
    pdf.text('Total:', margin + colWidth * 3, yPos);
    pdf.text(`$${this.selectedInvoice.total.toFixed(2)}`, margin + colWidth * 4, yPos);

    pdf.save(`invoice-${this.selectedInvoice.invoice_number}.pdf`);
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
}
