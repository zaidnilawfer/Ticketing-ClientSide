import { environment } from '../../../environments/environment';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { webSocket, WebSocketSubject } from 'rxjs/webSocket';
import { HttpClient } from '@angular/common/http';
import { TicketStateService } from '../../services/ticket-state.service';

@Component({
  selector: 'app-vendor-portal',
  templateUrl: './vendor-portal.component.html',
  styleUrls: ['./vendor-portal.component.scss']
})
export class VendorPortalComponent implements OnInit, OnDestroy {
  tickets: number = 0;
  ticketPool: number = 0;
  soldTickets: number = 0;
  private socket$!: WebSocketSubject<any>;
  showSoldModal: boolean = false;
  showUnsoldModal: boolean = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectInterval = 3000;
  private destroyed = false;
  responseMessage: string = '';

  ticketDetails = {
    eventName: "Lord_of_the_Rings",
    eventDate: "2024-12-01",
    price: 289.0,
    seatNumber: "A1"
  };

  constructor(
    private http: HttpClient,
    private ticketState: TicketStateService
  ) {}

  ngOnInit() {
    this.initializeWebSocket();
    // Subscribe to ticket state changes
    this.ticketState.getTicketCount().subscribe(count => {
      this.ticketPool = count;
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
          this.ticketPool = data;
          this.ticketState.updateTicketCount(data);
        } else if (data && typeof data === 'object') {
          if (data.type === 'INITIAL_STATE' || data.type === 'UPDATE') {
            const count = data.availableTickets || data.tickets || 0;
            this.ticketPool = count;
            this.ticketState.updateTicketCount(count);
            this.soldTickets = data.soldTickets || 0;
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

  addTicket() {
    if (this.tickets <= 0) return;
    
    const vendorId = 1; // Replace with actual vendor ID if dynamic
    const url = `${environment.apiUrl}/vendors/${vendorId}/${this.tickets}/tickets`;
    
    this.http.post(url, this.ticketDetails).subscribe(
      (response: any) => {
        console.log('Tickets added successfully:', response);
        this.tickets = 0;
        this.socket$.next({ type: 'REQUEST_UPDATE' });
      },
      (error) => {
        console.error('Error adding tickets:', error);
      }
    );
  }

  toggleSoldModal() {
    this.showSoldModal = !this.showSoldModal;
    this.showUnsoldModal = false;
  }

  toggleUnsoldModal() {
    this.showUnsoldModal = !this.showUnsoldModal;
    this.showSoldModal = false;
  }
}
