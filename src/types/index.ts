// Shared types for the tenant-facing application

export const InvoiceStatus = {
  DRAFT: 'draft',
  SENT: 'sent',
  PAID: 'paid',
  OVERDUE: 'overdue',
  CANCELLED: 'cancelled',
} as const;

export type InvoiceStatus = typeof InvoiceStatus[keyof typeof InvoiceStatus];

export interface InvoiceLineItem {
  id: string;
  label: string;
  amount: number;
  quantity?: number;
  unit?: string;
  description?: string;
}

export interface Invoice {
  id: string;
  code: string;
  period: string; // YYYY-MM
  issueDate: Date;
  dueDate: Date;
  status: InvoiceStatus;
  totalAmount: number;
  balanceDue: number;
  lineItems: InvoiceLineItem[];
  notes?: string;
  paidAt?: Date;
  sentAt?: Date;
  downloadUrl?: string;
}

export const RequestStatus = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
} as const;

export type RequestStatus = typeof RequestStatus[keyof typeof RequestStatus];

export type RequestPriority = 'low' | 'medium' | 'high';

export interface ServiceRequest {
  id: string;
  title: string;
  description: string;
  category: 'maintenance' | 'service' | 'billing' | 'other';
  status: RequestStatus;
  priority: RequestPriority;
  progress: number; // 0 - 100
  requestedAt: Date;
  updatedAt: Date;
  images?: string[];
}

export type NotificationCategory = 'announcement' | 'maintenance' | 'billing' | 'community';

export interface TenantNotification {
  id: string;
  title: string;
  content: string;
  category: NotificationCategory;
  createdAt: Date;
  read: boolean;
  highlighted?: boolean;
}

export interface UtilityUsage {
  id: string;
  label: string;
  unit: string;
  previousReading: number;
  currentReading: number;
  usage: number;
  cost: number;
  updatedAt: Date;
}

export interface TenantRoomInfo {
  building: string;
  block: string;
  roomNumber: string;
  floor: number;
  area: number;
  roommates: Array<{
    id: string;
    fullName: string;
    phone: string;
  }>;
}

export interface TenantProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  moveInDate: Date;
  contractEndDate: Date;
  deposit: number;
  monthlyRent: number;
  emergencyContact: {
    name: string;
    phone: string;
    relation: string;
  };
  room: TenantRoomInfo;
}
