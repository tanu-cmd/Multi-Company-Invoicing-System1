import { Component } from '@angular/core';
import { AuthService } from '../auth.service';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Router, ActivatedRoute } from '@angular/router';
import { addIcons } from 'ionicons';
import {
  personOutline,
  lockClosedOutline,
  arrowForwardOutline,
  createOutline,
  documentTextOutline,
  arrowBackOutline,
  trendingUpOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule, RouterModule],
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

    .form-card {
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

    .form-title {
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

    .form-group {
      margin-bottom: 1.5rem;
      animation: slideUp 0.6s ease-out both;

      @for $i from 1 through 4 {
        &:nth-child(#{$i}) {
          animation-delay: #{$i * 0.1}s;
        }
      }
    }

    @keyframes slideUp {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .custom-input {
      --background: rgba(255, 255, 255, 0.9);
      --border-radius: 12px;
      --border-width: 1px;
      --border-color: rgba(0, 0, 0, 0.1);
      --padding-start: 1rem;
      --padding-end: 1rem;
      margin-bottom: 1rem;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
      transition: all 0.3s ease;

      &:hover, &.item-has-focus {
        --background: rgba(255, 255, 255, 1);
        --border-color: var(--ion-color-primary);
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
      }

      ion-icon {
        color: var(--ion-color-medium);
        margin-right: 0.5rem;
      }

      ion-label {
        color: black;
      }

      ion-input {
        --color: black;
      }
        
    }

    .split-container {
      display: flex;
      width: 100%;
      height: 100%;
      align-items: center;
      justify-content: center;
    }

    .quote-section {
      flex: 0 0 50%;  /* Takes exactly 50% of the width */
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem;
      color: white;
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(5px);
    }

    .auth-container {
      flex: 0 0 50%;  /* Takes exactly 50% of the width */
      max-width: none;  /* Remove max-width constraint */
      padding: 2.5rem;
      margin: 0;  /* Remove margin */
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }

    .form-card {
      width: 100%;
      max-width: 450px;  /* Maximum width for the form card */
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

    .form-title {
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

    .form-group {
      margin-bottom: 1.5rem;
      animation: slideUp 0.6s ease-out both;

      @for $i from 1 through 4 {
        &:nth-child(#{$i}) {
          animation-delay: #{$i * 0.1}s;
        }
      }
    }

    @keyframes slideUp {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .custom-input {
      --background: rgba(255, 255, 255, 0.9);
      --border-radius: 12px;
      --border-width: 1px;
      --border-color: rgba(0, 0, 0, 0.1);
      --padding-start: 1rem;
      --padding-end: 1rem;
      margin-bottom: 1rem;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
      transition: all 0.3s ease;

      &:hover, &.item-has-focus {
        --background: rgba(255, 255, 255, 1);
        --border-color: var(--ion-color-primary);
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
      }

      ion-icon {
        color: var(--ion-color-medium);
        margin-right: 0.5rem;
      }

      ion-label {
        color: black;
      }

      ion-input {
        --color: black;
      }
        
    }

    .submit-button {
      --background: linear-gradient(135deg, #2196F3, #1565C0);
      --background-hover: linear-gradient(135deg, #1E88E5, #1565C0);
      --background-activated: linear-gradient(135deg, #1976D2, #0D47A1);
      --border-radius: 12px;
      --box-shadow: none;
      height: 54px;
      font-size: 16px;
      font-weight: 600;
      letter-spacing: 0.5px;
      margin: 2rem 0;
      overflow: hidden;
      transition: transform 0.3s ease, box-shadow 0.3s ease;

      &:hover {
        transform: translateY(-2px);
        --box-shadow: 0 8px 20px rgba(33, 150, 243, 0.3);
      }

      .button-text {
        margin-right: 0.5rem;
      }

      .button-icon {
        font-size: 20px;
      }
    }

    .back-button {
      --color: var(--ion-color-medium);
      font-size: 14px;
      height: 40px;
      margin: 0;

      ion-icon {
        margin-right: 0.5rem;
      }
    }

    .auth-footer {
      text-align: center;
      margin-top: 2rem;
      color: var(--ion-color-medium);

      p {
        margin: 0 0 0.5rem;
      }

      .link-button {
        --color: var(--ion-color-primary);
        font-weight: 500;
        text-transform: none;

        ion-icon {
          margin-left: 0.5rem;
        }
      }
    }
  `]
})
export class LoginComponent {
  loginData = {
    username: '',
    password: ''
  };
  userType: string = 'company';

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    addIcons({
      personOutline,
      lockClosedOutline,
      arrowForwardOutline,
      createOutline,
      documentTextOutline,
      arrowBackOutline,
      trendingUpOutline
    });
    this.route.queryParams.subscribe(params => {
      if (params['userType']) {
        this.userType = params['userType'];
      }
    });
  }

  onSubmit() {
    console.log('onSubmit triggered. Current userType:', this.userType);

    // Use the same login logic for both company and organization
    this.authService.login({
      username: this.loginData.username,
      password: this.loginData.password
    }).subscribe({
      next: response => {
        console.log('Login response:', response);
        if (response.token) {
          localStorage.setItem('token', response.token);
        }
        if (response.user) {
          localStorage.setItem('user', JSON.stringify(response.user));
        }

        // Redirect based on userType
        if (this.userType === 'organization') {
          console.log('Redirecting to /organization-dashboard');
          this.router.navigate(['/organization-dashboard']);
        } else {
          console.log('Redirecting to /dashboard');
          this.router.navigate(['/dashboard']);
        }
      },
      error: error => {
        alert('Login failed');
      }
    });
  }
}
