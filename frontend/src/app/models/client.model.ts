export interface Client {
  id?: number;
  name: string;
  email: string;
  phone: string;
  registrationNumber?: string; // Add this property
  companySize?: string;        // Add this property
  address?: string;            // Add this property
  organizationName?: string;
  taxId?: string;
  website?: string;
  industry?: string;
  notes?: string;
}