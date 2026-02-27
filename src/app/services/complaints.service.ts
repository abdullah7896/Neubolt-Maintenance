// src/app/services/complaints.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Complaint {
  complaint_id: string;
  complaint_name: string;
  complaint_register_time: string;
  description: string;
  driver_name: string;
  driver_number: string;
  ev_id: string | null;
  status: string;
  type?: string;
  resolved_time?: string | null;
  location?: string | null;
  user_id?: string;
  dr_id?: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  user_id: string;
  user_type: string;
  success: boolean;
}

export interface ComplaintsAdminResponse {
  complaints: Complaint[];
  summary: {
    total: number;
    active: number;
    resolved: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class ComplaintsService {
  private readonly baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  login(username: string, password: string): Observable<AuthResponse> {
    const body = { username, password };
    return this.http.post<AuthResponse>(`${this.baseUrl}/login`, body).pipe(
      tap((response: AuthResponse) => {
        if (response && response.access_token) {
          localStorage.setItem('access_token', response.access_token);
          localStorage.setItem('refresh_token', response.refresh_token);
        }
      })
    );
  }

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('access_token');
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  getComplaints(): Observable<ComplaintsAdminResponse> {
    return this.http.get<ComplaintsAdminResponse>(
      `${this.baseUrl}/admin/get-complaints`,
      { headers: this.getAuthHeaders() }
    );
  }

  updateComplaint(complaintId: string, status: string): Observable<unknown> {
    const body = {
      status,
      resolved_time: status === 'Resolved' ? new Date().toISOString() : null
    };

    return this.http.put<unknown>(
      `${this.baseUrl}/complaints/${complaintId}`,
      body,
      { headers: this.getAuthHeaders() }
    );
  }

  logout(): void {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  }
}
