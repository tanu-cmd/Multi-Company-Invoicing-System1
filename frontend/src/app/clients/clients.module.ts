import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ClientsComponent } from './clients.component';

const routes: Routes = [
  {
    path: '',
    component: ClientsComponent
  }
];

@NgModule({
  imports: [
    RouterModule.forChild(routes),
    ClientsComponent  // This is correct - standalone components go in imports
  ]
  // Remove the declarations array since the component is standalone
})
export class ClientsModule { }