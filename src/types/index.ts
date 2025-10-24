// Shared types for the tenant-facing application

export const InvoiceStatus = {
  PENDING: 'pending',
  PAID: 'paid',
  OVERDUE: 'overdue',
  CANCELLED: 'cancelled',
} as const;

export type InvoiceStatus = typeof InvoiceStatus[keyof typeof InvoiceStatus];

export const RoomStatus = {
  AVAILABLE: 'available',
  OCCUPIED: 'occupied',
  MAINTENANCE: 'maintenance',
  RESERVED: 'reserved',
} as const;

export type RoomStatus = typeof RoomStatus[keyof typeof RoomStatus];

export const TenantStatus = {
  ACTIVE: 'active',
  EXPIRED: 'expired',
  PENDING: 'pending',
} as const;

export type TenantStatus = typeof TenantStatus[keyof typeof TenantStatus];

export interface Invoice {
  id: string;
  tenantId: string;
  roomId: string;
  month: Date;
  dueDate: Date;
  rentAmount: number;
  electricFee: number;
  waterFee: number;
  otherFees: number;
  totalAmount: number;
  status: InvoiceStatus;
  paidAt?: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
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
  building: {
    id: string;
    name: string;
    address: string;
  };
  block: {
    id: string;
    name: string;
  };
  roomId: string;
  roomNumber: string;
  name: string;
  area: number;
  capacity: number;
  price: number;
  status: RoomStatus;
  amenities?: string[];
  description?: string;
  roommates: Array<{
    id: string;
    fullName: string;
    phone: string;
    status: TenantStatus;
  }>;
}

export interface TenantProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  idCard: string;
  dateOfBirth: Date;
  hometown?: string;
  moveInDate: Date;
  moveOutDate?: Date;
  contractEndDate?: Date;
  deposit: number;
  monthlyRent: number;
  status: TenantStatus;
  emergencyContact: {
    name: string;
    phone: string;
    relation: string;
  };
  room: TenantRoomInfo;
}
