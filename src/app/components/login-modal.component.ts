import { environment } from '../../environments/environment';
import { Component, EventEmitter, Output, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { LoginModalService } from '../services/login-modal.service';

interface LoginResponse {
  success: boolean;
  message?: string;
  token?: string;
}

interface LoginConfig {
  apiUrl: string;
  redirectPath: string;
}

@Component({
  selector: 'app-login-modal',
  templateUrl: './login-modal.component.html',
  styleUrls: ['./login-modal.component.css']
})
export class LoginModalComponent implements OnInit {
  isVisible = false;
  email = '';
  password = '';
  errorMessage = '';
  @Output() closeModal = new EventEmitter<void>();
  private portalType: string = 'ticket';

  constructor(
    private http: HttpClient, 
    private router: Router,
    private loginModalService: LoginModalService
  ) {}

  ngOnInit() {
    this.loginModalService.showModal$.subscribe((config) => {
      this.portalType = config.type;
      this.show();
    });
  }

  show() {
    this.isVisible = true;
  }

  close() {
    this.isVisible = false;
    this.email = '';
    this.password = '';
    this.errorMessage = '';
    this.closeModal.emit();
  }

  onSubmit(event: Event) {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const email = (form.querySelector('input[type="email"]') as HTMLInputElement).value;
    const password = (form.querySelector('input[type="password"]') as HTMLInputElement).value;

    const formData = new FormData();
    formData.append('email', email);
    formData.append('password', password);

    const apiUrl = this.portalType === 'ticket' 
      ? `${environment.apiUrl}/customers/login`
      : `${environment.apiUrl}/vendors/login`;

    this.http.post<any>(apiUrl, formData)
      .subscribe({
        next: (response) => {
          console.log('Response:', response);
          if (response === true) {
            this.close();
            this.router.navigate([`/${this.portalType}-portal`]);
          } else {
            this.errorMessage = 'Invalid credentials';
          }
        },
        error: (error) => {
          console.error('Login error:', error);
          this.errorMessage = 'Login failed. Please try again.';
        }
      });
  }
}