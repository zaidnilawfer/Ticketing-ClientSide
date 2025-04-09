import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { LoginModalService } from '../services/login-modal.service';

@Component({
  selector: 'app-landing-page',
  templateUrl: './landing-page.component.html',
  styleUrls: ['./landing-page.component.scss']
})
export class LandingPageComponent {
  constructor(
    private router: Router,
    private loginModalService: LoginModalService
  ) {}

  navigateToLogin(userType: string) {
    if (userType === 'ticket' || userType === 'vendor') {
      this.loginModalService.showModal(userType as 'ticket' | 'vendor');
    } else {
      this.router.navigate([userType]);
    }
  }
}
