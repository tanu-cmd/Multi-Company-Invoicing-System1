import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { Invoice, InvoiceItem } from '../models/invoice.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class InvoiceService {
  private apiUrl = `${environment.apiUrl}/invoices/`;

  constructor(private http: HttpClient) { }

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    });
  }

  getInvoices(): Observable<Invoice[]> {
    console.log('Getting invoices from:', this.apiUrl);
    return this.http.get<Invoice[]>(this.apiUrl, { headers: this.getHeaders() })
      .pipe(
        tap(data => console.log('Invoices retrieved:', data)),
        catchError(this.handleError)
      );
  }

  createInvoice(invoice: Invoice): Observable<Invoice> {
    console.log('Creating invoice at:', this.apiUrl);
    console.log('Invoice data:', invoice);
    return this.http.post<Invoice>(this.apiUrl, invoice, { headers: this.getHeaders() })
      .pipe(
        tap(data => console.log('Invoice created:', data)),
        catchError(this.handleError)
      );
  }

  getInvoice(id: number): Observable<Invoice> {
    const url = `${this.apiUrl}${id}/`;
    console.log('Getting invoice from:', url);
    return this.http.get<Invoice>(url, { headers: this.getHeaders() })
      .pipe(
        tap(data => console.log('Invoice retrieved:', data)),
        catchError(this.handleError)
      );
  }

  updateInvoice(id: number, invoice: Invoice): Observable<Invoice> {
    const url = `${this.apiUrl}${id}/`;
    console.log('Updating invoice at:', url);
    console.log('Invoice data:', invoice);
    return this.http.put<Invoice>(url, invoice, { headers: this.getHeaders() })
      .pipe(
        tap(data => console.log('Invoice updated:', data)),
        catchError(this.handleError)
      );
  }

  deleteInvoice(id: number): Observable<void> {
    const url = `${this.apiUrl}${id}/`;
    console.log('Deleting invoice at:', url);
    return this.http.delete<void>(url, { headers: this.getHeaders() })
      .pipe(
        tap(() => console.log('Invoice deleted')),
        catchError(this.handleError)
      );
  }

  getRecentInvoices(): Observable<Invoice[]> {
      const url = `${this.apiUrl}recent/`;
      return this.http.get<Invoice[]>(url, { headers: this.getHeaders() })
        .pipe(
          tap(data => console.log('Recent invoices retrieved:', data)),
          catchError(this.handleError)
        );
  }

  // Keep existing calculation methods
  calculateItemTotal(item: InvoiceItem): number {
    if (!item) return 0;

    const quantity = Number(item.quantity) || 0;
    const price = Number(item.price) || 0;
    const discount = Number(item.discount) || 0;

    const subtotal = quantity * price;
    const discountAmount = subtotal * (discount / 100);
    return parseFloat((subtotal - discountAmount).toFixed(2));
  }

  calculateTotals(items: InvoiceItem[], taxRate: number) {
    let subtotal = 0;
    items.forEach(item => {
      const quantity = Number(item.quantity) || 0;
      const price = Number(item.price) || 0;
      const discount = Number(item.discount) || 0;

      const itemTotal = quantity * price * (1 - discount / 100);
      subtotal += itemTotal;
    });

    const taxAmount = subtotal * (taxRate / 100);
    const total = subtotal + taxAmount;

    return {
      subtotal: parseFloat(subtotal.toFixed(2)),
      taxAmount: parseFloat(taxAmount.toFixed(2)),
      total: parseFloat(total.toFixed(2))
    };
  }

  private handleError(error: HttpErrorResponse) {
    let errorMessage = '';
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Error: ${error.error.message}`;
    } else {
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
    }
    console.error(errorMessage);
    return throwError(() => new Error(errorMessage));
  }

  addNoteToInvoice(invoice: any, note: string): Observable<any> {
    const url = `${this.apiUrl}${invoice.id}/add-note/`;
    return this.http.post(url, { note }, { headers: this.getHeaders() })
      .pipe(
        tap(data => console.log('Note added to invoice:', data)),
        catchError(this.handleError)
      );
  }
}
