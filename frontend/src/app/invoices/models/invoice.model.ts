export interface Invoice {
  id?: number;
  company: {
    name: string;
  };
  client: {
    name: string;
  };
  invoice_number?: string;
  issue_date: string;
  due_date: string;
  status: 'DRAFT' | 'PENDING' | 'PAID' | 'OVERDUE' | 'CANCELLED';
  notes?: string;
  tax_rate: number;
  items: InvoiceItem[];
  subtotal: number;
  tax_amount: number;
  total: number;
}

export interface InvoiceItem {
  id?: number;
  description: string;
  quantity: number;
  price: number;
  discount: number;
  total: number;
}

