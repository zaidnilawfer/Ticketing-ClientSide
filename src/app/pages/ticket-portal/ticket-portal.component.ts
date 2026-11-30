import { environment } from '../../../environments/environment';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { webSocket, WebSocketSubject } from 'rxjs/webSocket';
import { TicketStateService } from '../../services/ticket-state.service';

interface Movie {
  title: string;
  image: string;
  price: number;
  date: string;
}

interface PurchasedTicket {
  id: number;
  ticketUuid: string;
  vendor: {
    vendorId: number;
    name: string;
    email: string;
    contactInfo: string;
  };
  customer: {
    customer_id: number;
    name: string;
    email: string;
    phone: string;
  };
  eventName: string;
  price: number;
  sold: boolean;
}

@Component({
  selector: 'app-ticket-portal',
  templateUrl: './ticket-portal.component.html',
  styleUrls: ['./ticket-portal.component.scss']
})
export class TicketPortalComponent implements OnInit, OnDestroy {
  movie: Movie = {
    title: 'Lord of the Rings', // Updated movie title
    image: 'assets/images/movie-photo.jpg', // Updated image path
    price: 12.99,
    date: '2024-02-20 19:30'
  };
  
  ticketCount: number = 1;
  errorMessage: string = '';
  private socket$!: WebSocketSubject<any>;
  availableTickets: number = 0;
  showPurchasedTickets: boolean = false;
  purchasedTickets: PurchasedTicket[] = [];
  ticketsLoadError: string = '';
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectInterval = 3000;
  private destroyed = false;

  constructor(
    private http: HttpClient,
    private ticketState: TicketStateService
  ) {}

  ngOnInit() {
    this.initializeWebSocket();
    // Subscribe to ticket state changes
    this.ticketState.getTicketCount().subscribe(count => {
      this.availableTickets = count;
    });
  }

  private initializeWebSocket() {
    if (this.destroyed) return;

    this.socket$ = webSocket({
      url: environment.wsUrl,
      openObserver: {
        next: () => {
          console.log('WebSocket connected');
          this.reconnectAttempts = 0;
          // Request initial state when connected
          this.socket$.next({ type: 'GET_INITIAL_STATE' });
        }
      },
      closeObserver: {
        next: () => {
          console.log('WebSocket disconnected');
          if (!this.destroyed) {
            this.handleWebSocketError();
          }
        }
      }
    });

    this.socket$.subscribe({
      next: (data) => {
        console.log('WebSocket message received:', data);
        if (typeof data === 'number') {
          this.availableTickets = data;
          this.ticketState.updateTicketCount(data);
        } else if (data && typeof data === 'object') {
          if (data.type === 'INITIAL_STATE' || data.type === 'UPDATE') {
            const count = data.availableTickets || data.tickets || 0;
            this.availableTickets = count;
            this.ticketState.updateTicketCount(count);
          }
        }
      },
      error: (error) => {
        console.error('WebSocket error:', error);
        this.handleWebSocketError();
      }
    });
  }

  private handleWebSocketError() {
    if (this.destroyed) return;
    
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
      
      setTimeout(() => {
        this.initializeWebSocket();
      }, this.reconnectInterval);
    } else {
      console.error('Max reconnection attempts reached');
    }
  }

  ngOnDestroy() {
    this.destroyed = true;
    if (this.socket$) {
      this.socket$.complete();
    }
  }

  calculateTotal(): number {
    return this.movie.price * (this.ticketCount || 0);
  }

  isValidPurchase(): boolean {
    return this.ticketCount >= 1 && this.ticketCount <= 10;
  }

  purchaseTickets() {
    if (!this.isValidPurchase()) {
      this.errorMessage = 'Please select between 1 and 10 tickets.';
      return;
    }

    const eventName = this.movie.title.replace(/\s+/g, '_'); // Replace spaces with underscores
    const customerId = 1; // Assuming customer ID is 1, adjust as needed
    const apiUrl = `${environment.apiUrl}/customers/${customerId}/${this.ticketCount}/purchase-async?eventName=${eventName}`;

    this.http.post(apiUrl, {}).subscribe({
      next: (response) => {
        alert('Tickets purchased successfully!');
        this.errorMessage = '';
        // Request latest ticket count
        this.socket$.next({ type: 'REQUEST_UPDATE' });
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage = error.status === 0 
          ? 'Network error. Please check your connection.' 
          : 'Failed to purchase tickets. Please try again.';
      }
    });
  }

  viewPurchasedTickets() {
    this.ticketsLoadError = '';
    const apiUrl = `${environment.apiUrl}/customers/customer/1`;
    this.http.get<PurchasedTicket[]>(apiUrl)
      .subscribe({
        next: (tickets) => {
          this.purchasedTickets = tickets;
          this.showPurchasedTickets = true;
        },
        error: (error: HttpErrorResponse) => {
          this.ticketsLoadError = 'Failed to load purchased tickets.';
          this.showPurchasedTickets = false;
        }
      });
  }

  closePurchasedTickets() {
    this.showPurchasedTickets = false;
  }
}
