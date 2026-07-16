import { Component } from '@angular/core';
import { IonApp, IonRouterOutlet, IonIcon } from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { addIcons } from 'ionicons';
import { 
  documentTextOutline, 
  personOutline, 
  lockClosedOutline, 
  arrowForwardOutline, 
  createOutline,
  logInOutline,
  gridOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  standalone: true,
  imports: [
    CommonModule,
    IonApp, 
    IonRouterOutlet,
    IonIcon
  ],
})
export class AppComponent {
  constructor() {
    addIcons({
      documentTextOutline,
      personOutline,
      lockClosedOutline,
      arrowForwardOutline,
      createOutline,
      logInOutline,
      gridOutline
    });
  }
}
