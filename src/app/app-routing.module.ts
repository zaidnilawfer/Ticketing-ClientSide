import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LandingPageComponent } from './pages/landing-page.component';
import { TicketPortalComponent } from './pages/ticket-portal/ticket-portal.component';
import { VendorPortalComponent } from './pages/vendor-portal/vendor-portal.component';
import { AdminPortalComponent } from './pages/admin-portal/admin-portal.component';

const routes: Routes = [
  { path: '', component: LandingPageComponent },
  { path: 'ticket-portal', component: TicketPortalComponent },
  { path: 'vendor-portal', component: VendorPortalComponent },  // Changed from 'vendor' to 'vendor-portal'
  { path: 'admin', component: AdminPortalComponent },
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
