import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TicketStateService {
  private ticketCountSubject = new BehaviorSubject<number>(0);

  constructor() { }

  updateTicketCount(count: number) {
    this.ticketCountSubject.next(count);
  }

  getTicketCount() {
    return this.ticketCountSubject.asObservable();
  }
}