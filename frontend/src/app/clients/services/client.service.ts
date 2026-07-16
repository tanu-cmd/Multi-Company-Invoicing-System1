import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { Client } from '../models/client.model';
import { environment } from '../../../environments/environment';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})

export class ClientService {
  private apiUrl = `${environment.apiUrl}/clients/`;  // Added trailing slash

  constructor(private http: HttpClient) { }

  // Add HTTP headers
  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    });
  }

  getClients(): Observable<Client[]> {
    console.log('Getting clients from:', this.apiUrl);
    return this.http.get<Client[]>(this.apiUrl, { headers: this.getHeaders() })
      .pipe(
        tap(data => console.log('Clients retrieved:', data)),
        catchError(this.handleError)
      );
  }

  createClient(client: Client): Observable<Client> {
    console.log('Creating client at:', this.apiUrl);
    console.log('Client data:', client);
    return this.http.post<Client>(this.apiUrl, client, { headers: this.getHeaders() })
      .pipe(
        tap(data => console.log('Client created:', data)),
        catchError(this.handleError)
      );
  }

  getClient(id: number): Observable<Client> {
    const url = `${this.apiUrl}/${id}`;
    console.log('Getting client from:', url);
    return this.http.get<Client>(url, { headers: this.getHeaders() })
      .pipe(
        tap(data => console.log('Client retrieved:', data)),
        catchError(this.handleError)
      );
  }

  private clientUpdatesSubject = new Subject<{action: string, client: Client}>();
  clientUpdates$ = this.clientUpdatesSubject.asObservable();

  updateClient(id: number, client: Client): Observable<Client> {
    const url = `${this.apiUrl}${id}/`;
    return this.http.put<Client>(url, client, { headers: this.getHeaders() })
      .pipe(
        tap(updatedClient => {
          this.clientUpdatesSubject.next({
            action: 'update',
            client: updatedClient
          });
        }),
        catchError(this.handleError)
      );
  }

  deleteClient(id: number): Observable<any> {
    const url = `${this.apiUrl}${id}/`;
    return this.http.delete(url, { headers: this.getHeaders() })
      .pipe(
        tap(() => {
          this.clientUpdatesSubject.next({
            action: 'delete',
            client: { id } as Client
          });
        }),
        catchError(this.handleError)
      );
  }

  getRecentClients(): Observable<Client[]> {
    const url = `${this.apiUrl}recent/`;
    return this.http.get<Client[]>(url, { headers: this.getHeaders() })
      .pipe(
        tap(data => console.log('Recent clients retrieved:', data)),
        catchError(this.handleError)
      );
  }

  private handleError(error: HttpErrorResponse) {
    let errorMessage = '';
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
    }
    console.error(errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}