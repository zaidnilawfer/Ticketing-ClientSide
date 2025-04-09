import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export type PortalType = 'ticket' | 'vendor';

interface ModalConfig {
  type: PortalType;
}

@Injectable({
  providedIn: 'root'
})
export class LoginModalService {
  private showModalSource = new Subject<ModalConfig>();
  showModal$ = this.showModalSource.asObservable();

  showModal(type: PortalType) {
    this.showModalSource.next({ type });
  }
}