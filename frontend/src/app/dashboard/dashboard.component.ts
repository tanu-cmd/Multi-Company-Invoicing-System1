import { Component, OnInit } from '@angular/core';
import { ClientService } from '../clients/services/client.service';
import { CommonModule, DatePipe } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { UserService } from '../auth/services/user.service';
import { HttpClientModule } from '@angular/common/http';
import { InvoiceService } from '../invoices/services/invoice.service'; // Import InvoiceService

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonicModule,
    DatePipe,
    HttpClientModule
  ],
  providers: [UserService]  // Add UserService to providers
})
export class DashboardComponent implements OnInit {
  invoices: any[] = []; // Already added
  recentClients: any[] = [];
  recentInvoices: any[] = []; // Add this property
  companyName: string = 'Your Company Name'; // Define companyName property
  user: { username: string } = { username: '' }; // Initialize user property without a default name
  sidebarCollapsed: boolean = false; // Add sidebarCollapsed property

  constructor(
    public router: Router,  // Change from private to public
    private userService: UserService,
    private clientService: ClientService,
    private invoiceService: InvoiceService // Correct syntax by adding a comma
  ) {}

  ngOnInit() {
    this.loadInvoices(); // Already added
    this.loadRecentClients();
    this.loadUserData(); // Load user data on initialization
  }

  loadInvoices() {
    this.invoiceService.getInvoices().subscribe({
      next: (data: any[]) => { // Specify type for data
        this.invoices = data;
        this.recentInvoices = data.slice(0, 5); // Example: Fetch the 5 most recent invoices
        console.log('Invoices loaded:', this.invoices);
      },
      error: (error: any) => { // Specify type for error
        console.error('Error loading invoices:', error);
        alert('Error loading invoices');
      }
    });
  }

  loadRecentClients() {
    this.clientService.getRecentClients().subscribe({
      next: (clients) => {
        this.recentClients = clients;
      },
      error: (error) => {
        console.error('Error fetching recent clients:', error);
      }
    });
  }

  loadUserData() {
    this.userService.getUser().subscribe({
      next: (user: { username: string }) => {
        this.user = user; // Ensure this line correctly sets the user data
      },
      error: (error: any) => {
        console.error('Error fetching user data:', error);
      }
    });
  }

  toggleSidebar() { // Add toggleSidebar method
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  logout() { // Update logout method
    console.log('Logging out...');
    // Clear user session data
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    // Redirect to login page
    this.router.navigate(['/auth/login']); // Ensure this route exists
  }

  navigateTo(route: string) {
    const token = localStorage.getItem('token');
    if (!token) {
      this.router.navigate(['/auth/login']);
      return;
    }
    this.router.navigate(['/' + route]); // Add forward slash to make it absolute path
  }
}