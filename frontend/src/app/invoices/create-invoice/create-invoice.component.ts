import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { InvoiceService } from '../services/invoice.service';
import { ClientService } from '../../clients/services/client.service';

@Component({
  selector: 'app-create-invoice',
  templateUrl: './create-invoice.component.html',
  styleUrls: ['./create-invoice.component.scss']
})
export class CreateInvoiceComponent implements OnInit {
  invoiceForm!: FormGroup;
  previewMode = false;
  clients: any[] = [];

  constructor(
    private fb: FormBuilder,
    private invoiceService: InvoiceService,
    private clientService: ClientService
  ) {
    this.createForm();
  }

  ngOnInit() {
    // Load clients when component initializes
    this.loadClients();

    // Subscribe to form value changes
    this.invoiceForm.get('items')?.valueChanges.subscribe(() => {
      this.updateItemTotals();
      this.calculateTotals();
    });

    this.invoiceForm.get('taxRate')?.valueChanges.subscribe(() => {
      this.calculateTotals();
    });
  }

  createForm() {
    this.invoiceForm = this.fb.group({
      client: ['', Validators.required],
      taxRate: [10, [Validators.required, Validators.min(0), Validators.max(100)]],
      issueDate: [new Date(), Validators.required],
      dueDate: [new Date(), Validators.required],
      items: this.fb.array([this.createItem()]),
      notes: [''],
      subtotal: [0],
      taxAmount: [0],
      total: [0]
    });
  }

  createItem(): FormGroup {
    return this.fb.group({
      description: ['', Validators.required],
      quantity: [1, [Validators.required, Validators.min(1)]],
      price: [0, [Validators.required, Validators.min(0)]],
      discount: [0, [Validators.min(0), Validators.max(100)]],
      total: [0]
    });
  }

  get items() {
    return this.invoiceForm.get('items') as FormArray;
  }

  addItem() {
    this.items.push(this.createItem());
  }

  removeItem(index: number) {
    this.items.removeAt(index);
    this.calculateTotals();
  }

  calculateItemTotal(item: any): number {
    return this.invoiceService.calculateItemTotal(item);
  }

  updateItemTotals() {
    const items = this.items.controls;
    items.forEach(item => {
      const quantity = item.get('quantity')?.value || 0;
      const price = item.get('price')?.value || 0;
      const discount = item.get('discount')?.value || 0;

      const total = this.invoiceService.calculateItemTotal({
        description: item.get('description')?.value || '',
        quantity: quantity,
        price: price,
        discount: discount,
        total: 0
      });

      item.patchValue({ total: total }, { emitEvent: false });
    });
  }

  calculateTotals() {
    const items = this.items.value;
    const taxRate = this.invoiceForm.get('taxRate')?.value || 0;
    const totals = this.invoiceService.calculateTotals(items, taxRate);

    this.invoiceForm.patchValue({
      subtotal: totals.subtotal,
      taxAmount: totals.taxAmount,
      total: totals.total
    }, { emitEvent: false });
  }

  previewInvoice() {
    this.previewMode = true;
  }

  editInvoice() {
    this.previewMode = false;
  }

  async createInvoice() {
    if (this.invoiceForm.valid) {
      try {
        const invoice = await this.invoiceService.createInvoice(this.invoiceForm.value).toPromise();
        // Handle success (e.g., show notification, redirect)
      } catch (error) {
        // Handle error
        console.error('Error creating invoice:', error);
      }
    }
  }

  loadClients() {
    this.clientService.getClients().subscribe({
        next: (data) => {
            this.clients = data;
        },
        error: (error) => {
            console.error('Error loading clients:', error);
        }
    });
}
}
