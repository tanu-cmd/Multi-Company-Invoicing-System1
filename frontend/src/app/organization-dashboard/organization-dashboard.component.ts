import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { ClientService } from '../services/client.service';
import { Client } from '../models/client.model';
import { InvoiceService } from '../invoices/services/invoice.service'; // Correct the path

interface Company {
  id?: number;
  name: string;
  registrationNumber: string;
  taxId: string;
  industryType: string;
  companySize: string;
  email: string;
  phone: string;
  address: string;
}

@Component({
  selector: 'app-organization-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule],
  templateUrl: './organization-dashboard.component.html',
  styleUrls: ['./organization-dashboard.component.scss']
})
export class OrganizationDashboardComponent implements OnInit {
  invoices: any[] = []; // Already added
  isSidebarCollapsed = false;
  companies: Company[] = [];
  newCompany: Company = {
    name: '',
    registrationNumber: '',
    taxId: '',
    industryType: '',
    companySize: '',
    email: '',
    phone: '',
    address: ''
  };
  clients: Client[] = [];

  constructor(private router: Router, private clientService: ClientService, private invoiceService: InvoiceService) {} // Add invoiceService

  ngOnInit() {
    this.loadCompanies();
    this.loadClients();
    this.loadInvoices(); // Already added
  }

  loadInvoices() {
    this.invoiceService.getInvoices().subscribe({
      next: (data: any[]) => { // Specify type for data
        this.invoices = data;
        console.log('Invoices loaded:', this.invoices);
      },
      error: (error: any) => { // Specify type for error
        console.error('Error loading invoices:', error);
        alert('Error loading invoices');
      }
    });
  }

  toggleSidebar() {
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
  }

  loadCompanies() {
    const storedCompanies = localStorage.getItem('companies');
    if (storedCompanies) {
      this.companies = JSON.parse(storedCompanies);
    } else {
      this.companies = [
        {
          id: 1,
          name: 'Tech Corp',
          registrationNumber: 'REG123',
          taxId: 'TAX456',
          industryType: 'technology',
          companySize: '11-50',
          email: 'contact@techcorp.com',
          phone: '123-456-7890',
          address: '123 Tech Street'
        }
      ];
      localStorage.setItem('companies', JSON.stringify(this.companies));
    }
  }

  onSubmit() {
    if (this.validateCompany()) {
      if (this.newCompany.id) {
        const index = this.companies.findIndex(c => c.id === this.newCompany.id);
        if (index !== -1) {
          this.companies[index] = { ...this.newCompany };
        }
      } else {
        const newId = Math.max(...this.companies.map(c => c.id || 0)) + 1;
        this.companies.push({ ...this.newCompany, id: newId });
      }
      localStorage.setItem('companies', JSON.stringify(this.companies));
      this.resetForm();
    }
  }

  editCompany(company: Company) {
    this.newCompany = { ...company };
  }

  deleteCompany(id: number | undefined) {
    if (id) {
      this.companies = this.companies.filter(c => c.id !== id);
      localStorage.setItem('companies', JSON.stringify(this.companies));
    }
  }

  resetForm() {
    this.newCompany = {
      name: '',
      registrationNumber: '',
      taxId: '',
      industryType: '',
      companySize: '',
      email: '',
      phone: '',
      address: ''
    };
  }

  private validateCompany(): boolean {
    if (!this.newCompany.name || !this.newCompany.email || 
        !this.newCompany.phone || !this.newCompany.address ||
        !this.newCompany.registrationNumber || !this.newCompany.taxId ||
        !this.newCompany.industryType || !this.newCompany.companySize) {
      alert('Please fill in all fields');
      return false;
    }
    return true;
  }

  logout() {
    console.log('Logging out...');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigate(['/auth/login']);
  }

  loadClients() {
    this.clientService.getClients().subscribe({
      next: (data: Client[]) => {
        this.clients = data;
      },
      error: (error) => {
        console.error('Error fetching clients:', error);
        const errorMessage = error.message || 'An error occurred while fetching clients.';
        alert(`Error fetching clients: ${errorMessage}`);
      }
    });
  }

  viewClient(client: Client) {
    // Logic to view client details
    console.log('Viewing client:', client);
    alert(`Viewing client: ${client.name}`);
  }

  editClient(client: Client) {
    // Logic to edit client details
    console.log('Editing client:', client);
    // Ensure all required properties are present or handle conversion
    this.newCompany = {
      id: client.id,
      name: client.name,
      registrationNumber: client.registrationNumber || '',
      taxId: client.taxId || '',
      industryType: client.industry || '',
      companySize: client.companySize || '',
      email: client.email,
      phone: client.phone,
      address: client.address || ''
    };
  }

  addNoteToInvoice(invoice: any) {
    const note = prompt('Enter your note:');
    if (note) {
      // Implement addNoteToInvoice method in InvoiceService
      this.invoiceService.addNoteToInvoice(invoice, note).subscribe({
        next: (updatedInvoice: any) => { // Specify type for updatedInvoice
          alert(`Note added to invoice #${updatedInvoice.invoice_number}`);
          console.log('Note added:', note);
        },
        error: (error: any) => { // Specify type for error
          console.error('Error adding note:', error);
          alert(`Error adding note: ${error}`);
        }
      });
    }
  }

  deleteClient(clientId: number) {
    // Logic to delete a client
    if (confirm('Are you sure you want to delete this client?')) {
      this.clients = this.clients.filter(c => c.id !== clientId);
      console.log('Client deleted:', clientId);
      alert('Client deleted successfully');
    }
  }

  addNoteToClient(client: Client) {
    const note = prompt('Enter your note:');
    if (note) {
      // Assuming clientService has a method to add notes
      this.clientService.addNoteToClient(client, note).subscribe({
        next: updatedClient => {
          alert(`Note added to ${updatedClient.name}`);
          console.log('Note added:', note);
        },
        error: error => {
          console.error('Error adding note:', error);
          alert(`Error adding note: ${error}`);
        }
      });
    }
  }

  viewInvoice(invoice: any) {
    // Implement logic to view invoice details
    console.log('Viewing invoice:', invoice);
    alert(`Viewing invoice: ${invoice.invoice_number}`);
  }

  editInvoice(invoice: any) {
    // Implement logic to edit invoice details
    console.log('Editing invoice:', invoice);
    // Assuming you have a form or modal to edit invoice details
  }

  deleteInvoice(invoiceId: number) {
    // Implement logic to delete invoice
    if (confirm('Are you sure you want to delete this invoice?')) {
      this.invoices = this.invoices.filter(inv => inv.id !== invoiceId);
      console.log('Invoice deleted:', invoiceId);
      alert('Invoice deleted successfully');
    }
  }
}
    