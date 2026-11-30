import { environment } from '../../../environments/environment';
import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-admin-portal',
  templateUrl: './admin-portal.component.html',
  styleUrls: ['./admin-portal.component.scss']
})
export class AdminPortalComponent implements OnInit {
  stats = {
    batchSize: 0,
    poolCapacity: 0,
    threadPoolSize: 0
  };

  updateValues = {
    batchSize: 0,
    poolCapacity: 0,
    threadPoolSize: 0
  };

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadStats();
  }

  private getConfigKey(setting: string): string {
    switch(setting) {
      case 'threadPoolSize':
        return 'vendor.thread.pool.size';
      case 'batchSize':
        return 'vendor.batch.size';
      case 'poolCapacity':
        return 'ticket.pool.capacity';
      default:
        return `vendor.${setting}`;
    }
  }

  loadStats() {
    const settings = ['batchSize', 'poolCapacity', 'threadPoolSize'];
    settings.forEach(setting => {
      this.http.get<number>(`${environment.apiUrl}/config/get?key=${this.getConfigKey(setting)}`)
        .subscribe({
          next: (value) => {
            this.stats[setting as keyof typeof this.stats] = value;
          },
          error: (error) => {
            console.error(`Error loading ${setting}:`, error);
          }
        });
    });
  }

  updateStat(key: string) {
    const value = this.updateValues[key as keyof typeof this.updateValues];
    
    this.http.post<any>(`${environment.apiUrl}/config/update?key=${this.getConfigKey(key)}&value=${value}`, null)
      .subscribe({
        next: (response) => {
          if (response === null || response === undefined) {
            this.updateValues[key as keyof typeof this.updateValues] = 0;
            this.loadStats();
          } else {
            console.error('Unexpected response:', response);
          }
        },
        error: (error) => {
          if (error.status === 200) {
            // If we get here with status 200, it means the update was successful
            // but the response wasn't in the expected format
            this.updateValues[key as keyof typeof this.updateValues] = 0;
            this.loadStats();
          } else {
            console.error('Error updating value:', error);
          }
        }
      });
  }
}
