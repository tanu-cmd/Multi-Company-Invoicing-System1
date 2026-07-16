import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-login-selection',
  standalone: true,
  imports: [CommonModule, IonicModule, RouterModule],
  template: `
    <ion-content class="auth-content">
      <div class="auth-container">
        <div class="logo-container">
          <div class="logo-circle">
            <ion-icon name="document-text-outline" class="logo-icon"></ion-icon>
          </div>
          <h1 class="app-title">Invoice Manager</h1>
        </div>
        
        <div class="selection-container">
          <h2 class="selection-title">Choose Login Type</h2>
          
          <div class="button-container">
            <ion-button 
              class="selection-button company-button" 
              expand="block"
              (click)="navigateToLogin('company')">
              <ion-icon name="business-outline" slot="start"></ion-icon>
              Login as Company
            </ion-button>

            <ion-button 
              class="selection-button org-button" 
              expand="block"
              (click)="navigateToLogin('organization')">
              <ion-icon name="people-outline" slot="start"></ion-icon>
              Login as Organization
            </ion-button>
          </div>
        </div>
      </div>
    </ion-content>
  `,
  styles: [`
    .auth-content {
      --background: linear-gradient(135deg, #6B73FF 0%, #000DFF 100%);
      --padding-top: 2rem;
      animation: gradientBG 15s ease infinite;
      background-size: 400% 400%;
    }

    @keyframes gradientBG {
      0% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
      100% { background-position: 0% 50%; }
    }

    .auth-container {
      max-width: 450px;
      margin: 0 auto;
      padding: 2.5rem;
      animation: fadeIn 0.8s ease-out;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .logo-container {
      text-align: center;
      margin-bottom: 3rem;
      animation: floatAnimation 3s ease-in-out infinite;
    }

    @keyframes floatAnimation {
      0% { transform: translateY(0px); }
      50% { transform: translateY(-10px); }
      100% { transform: translateY(0px); }
    }

    .logo-circle {
      width: 80px;
      height: 80px;
      background: rgba(255, 255, 255, 0.9);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 1rem;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
      transition: transform 0.3s ease;

      &:hover {
        transform: scale(1.05);
      }
    }

    .logo-icon {
      font-size: 40px;
      color: var(--ion-color-primary);
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0% { transform: scale(1); }
      50% { transform: scale(1.05); }
      100% { transform: scale(1); }
    }

    .app-title {
      color: white;
      font-size: 28px;
      margin: 0;
      text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
      font-weight: bold;
      letter-spacing: 1px;
    }

    .selection-container {
      background: rgba(255, 255, 255, 0.95);
      border-radius: 20px;
      padding: 2.5rem;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
      backdrop-filter: blur(10px);
      transform: translateY(0);
      transition: transform 0.3s ease, box-shadow 0.3s ease;

      &:hover {
        transform: translateY(-5px);
        box-shadow: 0 15px 35px rgba(0, 0, 0, 0.25);
      }
    }

    .selection-title {
      text-align: center;
      color: #1565C0;
      margin-bottom: 2.5rem;
      font-size: 24px;
      font-weight: 700;
      position: relative;
      
      &:after {
        content: '';
        display: block;
        width: 50px;
        height: 3px;
        background: var(--ion-color-primary);
        margin: 10px auto 0;
        border-radius: 2px;
      }
    }

    .button-container {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
      animation: slideUp 0.6s ease-out 0.3s both;
    }

    @keyframes slideUp {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    ion-button.selection-button {
      --border-radius: 12px;
      --box-shadow: none;
      height: 54px;
      font-size: 16px;
      font-weight: 600;
      letter-spacing: 0.5px;
      text-transform: none;
      margin: 0;
      position: relative;
      overflow: hidden;
      transition: transform 0.3s ease, box-shadow 0.3s ease;

      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(45deg, rgba(255,255,255,0.1), rgba(255,255,255,0));
        opacity: 0;
        transition: opacity 0.3s ease;
      }

      &:hover {
        transform: translateY(-2px);
        --box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);

        &::before {
          opacity: 1;
        }
      }

      ion-icon {
        font-size: 24px;
        margin-right: 10px;
      }
    }

    .company-button {
      --background: linear-gradient(135deg, #4CAF50, #2E7D32);
      --background-hover: linear-gradient(135deg, #43A047, #2E7D32);
      --background-activated: linear-gradient(135deg, #388E3C, #1B5E20);
    }

    .org-button {
      --background: linear-gradient(135deg, #2196F3, #1565C0);
      --background-hover: linear-gradient(135deg, #1E88E5, #1565C0);
      --background-activated: linear-gradient(135deg, #1976D2, #0D47A1);
    }

    ion-icon {
      font-size: 24px;
      margin-right: 10px;
    }
  `]
})
export class LoginSelectionComponent {
  constructor(private router: Router) {}

  navigateToLogin(userType: 'company' | 'organization') {
    this.router.navigate(['/auth/login'], { queryParams: { userType } });
  }
}