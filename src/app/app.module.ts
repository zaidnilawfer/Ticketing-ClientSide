import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LandingPageComponent } from './pages/landing-page.component';
import { TicketPortalComponent } from './pages/ticket-portal/ticket-portal.component';
import { VendorPortalComponent } from './pages/vendor-portal/vendor-portal.component';
import { AdminPortalComponent } from './pages/admin-portal/admin-portal.component';
import { LoginModalComponent } from './components/login-modal.component';

@NgModule({
  declarations: [
    AppComponent,
    LandingPageComponent,
    TicketPortalComponent,
    VendorPortalComponent,
    AdminPortalComponent,
    LoginModalComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
