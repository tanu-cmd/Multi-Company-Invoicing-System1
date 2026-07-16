import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { ClientService } from './services/client.service';
import { Client } from './models/client.model';
import { HttpClientModule } from '@angular/common/http';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-clients',
  templateUrl: './clients.component.html',
  styleUrls: ['./clients.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonicModule,
    FormsModule,
    HttpClientModule
  ]
})
export class ClientsComponent implements OnInit, OnDestroy {
  private subscription: Subscription;
  showViewClientModal = false;
  clients: Client[] = [];
  showAddClientModal = false;
  showEditClientModal = false;
  selectedClient: Client | null = null;
  newClient: Client = this.initializeNewClient();
  sidebarCollapsed = false;
  isDeleting = false;
  isLoading = false;
  error = '';
  searchQuery = '';
  filteredClients: Client[] = [];

  constructor(
    private clientService: ClientService,
    private router: Router,
    private toastController: ToastController
  ) {
    this.subscription = this.clientService.clientUpdates$.subscribe(
      async update => {
        let message = '';
        switch (update.action) {
          case 'update':
            message = `Client ${update.client.name} has been updated`;
            break;
          case 'delete':
            message = `A client has been deleted`;
            break;
        }
        await this.showToast(message);
        this.loadClients();
      }
    );
  }

  ngOnInit() {
    this.loadClients();
    this.listenForNotifications();
  }

  private async showToast(message: string) {
    const toast = await this.toastController.create({
      message: message,
      duration: 2000,
      position: 'top'
    });
    toast.present();
  }

  private listenForNotifications() {
    // Implement logic to listen for notifications
    console.log('Listening for notifications...');
  }

  loadClients() {
    this.isLoading = true;
    this.error = '';
    
    this.clientService.getClients().subscribe({
      next: (data: Client[]) => {
        this.clients = data;
        this.filteredClients = data; // Initialize filteredClients
        this.isLoading = false;
      },
      error: (error: any) => {
        console.error('Error loading clients', error);
        this.error = 'Failed to load clients. Please try again.';
        this.isLoading = false;
      }
    });
  }

  filterClients() {
    const query = this.searchQuery.toLowerCase();
    this.filteredClients = this.clients.filter(client =>
      client.organizationName?.toLowerCase().includes(query) ||
      client.name.toLowerCase().includes(query) ||
      client.email.toLowerCase().includes(query)
    );
  }

  openAddClientModal() {
    this.resetNewClient();
    this.showAddClientModal = true;
  }

  editClient(client: Client) {
    this.selectedClient = { ...client };
    this.showEditClientModal = true;
  }

  updateClient() {
    if (!this.selectedClient || !this.validateClient(this.selectedClient)) {
      return;
    }

    this.isLoading = true;
    this.error = '';
    
    // Add null check and type assertion
    const clientId = this.selectedClient.id;
    if (!clientId) {
      this.error = 'Client ID is missing';
      this.isLoading = false;
      return;
    }

    this.clientService.updateClient(clientId, this.selectedClient).subscribe({
      next: (response: Client) => {
        // Update the client in the local array
        const index = this.clients.findIndex(c => c.id === clientId);
        if (index !== -1) {
          this.clients[index] = response;
        }
        this.showEditClientModal = false;
        this.selectedClient = null;
        this.isLoading = false;
      },
      error: (error: any) => {
        console.error('Error updating client', error);
        this.error = 'Failed to update client. Please try again.';
        this.isLoading = false;
      }
    });
  }

  deleteClient(id: number | undefined) {
    // Add null check
    if (!id) {
      console.error('Invalid client ID');
      this.error = 'Invalid client ID';
      return;
    }
    
    if (confirm('Are you sure you want to delete this client?')) {
      this.isDeleting = true;
      this.error = '';
      
      this.clientService.deleteClient(id).subscribe({
        next: () => {
          // Remove the client from the local array
          this.clients = this.clients.filter(client => client.id !== id);
          this.isDeleting = false;
        },
        error: (error) => {
          console.error('Error deleting client:', error);
          this.error = 'Failed to delete client. Please try again.';
          this.isDeleting = false;
        }
      });
    }
  }

  initializeNewClient(): Client {
    return {
      name: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      state: '',
      country: '',
      postalCode: '',
      organizationName: '',
      taxId: '',
      website: '',
      industry: '',
      notes: ''
    };
  }

  resetNewClient() {
    this.newClient = this.initializeNewClient();
  }

  validateClient(client: Client): boolean {
    if (!client.name || !client.name.trim()) {
      alert('Name is a required field');
      return false;
    }
    
    if (!client.email || !client.email.trim()) {
      alert('Email is a required field');
      return false;
    }
    
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(client.email)) {
      alert('Please enter a valid email address');
      return false;
    }
    
    return true;
  }

  viewClient(client: Client) {
    this.selectedClient = { ...client };
    this.showViewClientModal = true;
  }

  closeViewClientModal() {
    this.showViewClientModal = false;
    this.selectedClient = null;
  }

  editFromView() {
    this.showViewClientModal = false;
    this.showEditClientModal = true;
  }

  closeAddClientModal() {
    this.showAddClientModal = false;
    this.showEditClientModal = false;
    this.selectedClient = null;
  }

  saveClient() {
    if (!this.validateClient(this.newClient)) {
      return;
    }

    this.isLoading = true;
    this.error = '';
    
    this.clientService.createClient(this.newClient).subscribe({
      next: (response: Client) => {
        this.clients.push(response);
        this.showAddClientModal = false;
        this.resetNewClient();
        this.isLoading = false;
      },
      error: (error: any) => {
        console.error('Error creating client', error);
        this.error = 'Failed to create client. Please try again.';
        this.isLoading = false;
      }
    });
  }

  navigateTo(route: string) {
    this.router.navigate([`/${route}`]);
  }

  logout() {
    // TODO: Implement proper logout logic with AuthService
    localStorage.removeItem('token');
    this.router.navigate(['/auth/login']);
  }

  toggleSidebar() {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
}