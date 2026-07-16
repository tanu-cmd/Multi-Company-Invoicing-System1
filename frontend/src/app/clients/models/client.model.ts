export interface Client {
  id?: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  organizationName?: string;
  taxId?: string;
  website?: string;
  industry?: string;
  notes?: string;
}