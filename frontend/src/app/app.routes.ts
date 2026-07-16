import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { LoginSelectionComponent } from './auth/login-selection/login-selection.component';
import { OrganizationDashboardComponent } from './organization-dashboard/organization-dashboard.component';
import { AuthGuard } from './auth/auth.guard';  // Ensure this path is correct

export const routes: Routes = [
  { path: '', redirectTo: 'auth/select', pathMatch: 'full' },
  { 
    path: 'auth', 
    children: [
      { path: 'select', component: LoginSelectionComponent },
      { path: 'login', component: LoginComponent },
      { path: 'register', component: RegisterComponent }
    ]
  },
  { 
    path: 'dashboard', 
    loadChildren: () => import('./dashboard/dashboard.module').then(m => m.DashboardModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'organization-dashboard',
    component: OrganizationDashboardComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'clients',
    loadChildren: () => import('./clients/clients.module').then(m => m.ClientsModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'invoices',
    loadChildren: () => import('./invoices/invoices.module').then(m => m.InvoicesModule),
    canActivate: [AuthGuard]
  },
  { path: '**', redirectTo: 'auth/login' }
];
