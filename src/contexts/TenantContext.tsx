import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  mockTenantProfile,
  mockNotifications,
  mockInvoices,
  mockServiceRequests,
  mockUtilityUsage,
} from '../services/mockData';
import {
  InvoiceStatus,
  RequestStatus,
  type TenantProfile,
  type TenantNotification,
  type Invoice,
  type ServiceRequest,
  type UtilityUsage,
  type RequestPriority,
} from '../types';

interface CreateServiceRequestInput {
  title: string;
  description: string;
  category: ServiceRequest['category'];
  priority: RequestPriority;
  images?: string[];
}

interface TenantContextValue {
  profile: TenantProfile;
  notifications: TenantNotification[];
  unreadNotifications: number;
  markNotificationAsRead: (notificationId: string) => void;
  markAllNotificationsAsRead: () => void;

  invoices: Invoice[];
  markInvoicePaid: (invoiceId: string) => void;

  serviceRequests: ServiceRequest[];
  addServiceRequest: (input: CreateServiceRequestInput) => ServiceRequest;
  updateServiceRequestStatus: (requestId: string, status: RequestStatus, progress?: number) => void;

  utilities: UtilityUsage[];
}

const TenantContext = createContext<TenantContextValue | undefined>(undefined);

export function TenantProvider({ children }: { children: ReactNode }) {
  const [profile] = useState<TenantProfile>(mockTenantProfile);
  const [notifications, setNotifications] = useState<TenantNotification[]>(mockNotifications);
  const [invoices, setInvoices] = useState<Invoice[]>(mockInvoices);
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>(mockServiceRequests);
  const [utilities] = useState<UtilityUsage[]>(mockUtilityUsage);

  const unreadNotifications = useMemo(
    () => notifications.filter((notification) => !notification.read).length,
    [notifications],
  );

  const markNotificationAsRead = useCallback((notificationId: string) => {
    setNotifications((prev) =>
      prev.map((notification) =>
        notification.id === notificationId
          ? { ...notification, read: true, highlighted: false }
          : notification,
      ),
    );
  }, []);

  const markAllNotificationsAsRead = useCallback(() => {
    setNotifications((prev) =>
      prev.map((notification) => ({ ...notification, read: true, highlighted: false })),
    );
  }, []);

  const markInvoicePaid = useCallback((invoiceId: string) => {
    setInvoices((prev) =>
      prev.map((invoice) =>
        invoice.id === invoiceId
          ? {
              ...invoice,
              status: InvoiceStatus.PAID,
              paidAt: new Date(),
              updatedAt: new Date(),
            }
          : invoice,
      ),
    );
  }, []);

  const addServiceRequest = useCallback((input: CreateServiceRequestInput) => {
    const now = new Date();
    const newRequest: ServiceRequest = {
      id: `req-${now.getTime()}`,
      title: input.title,
      description: input.description,
      category: input.category,
      priority: input.priority,
      status: RequestStatus.PENDING,
      progress: 10,
      requestedAt: now,
      updatedAt: now,
      images: input.images,
    };

    setServiceRequests((prev) => [newRequest, ...prev]);
    return newRequest;
  }, []);

  const updateServiceRequestStatus = useCallback(
    (requestId: string, status: RequestStatus, progress?: number) => {
      setServiceRequests((prev) =>
        prev.map((request) =>
          request.id === requestId
            ? {
                ...request,
                status,
                progress:
                  progress !== undefined
                    ? progress
                    : status === RequestStatus.COMPLETED
                      ? 100
                      : request.progress,
                updatedAt: new Date(),
              }
            : request,
        ),
      );
    },
    [],
  );

  const value = useMemo<TenantContextValue>(
    () => ({
      profile,
      notifications,
      unreadNotifications,
      markNotificationAsRead,
      markAllNotificationsAsRead,
      invoices,
      markInvoicePaid,
      serviceRequests,
      addServiceRequest,
      updateServiceRequestStatus,
      utilities,
    }),
    [
      profile,
      notifications,
      unreadNotifications,
      markNotificationAsRead,
      markAllNotificationsAsRead,
      invoices,
      markInvoicePaid,
      serviceRequests,
      addServiceRequest,
      updateServiceRequestStatus,
      utilities,
    ],
  );

  return <TenantContext.Provider value={value}>{children}</TenantContext.Provider>;
}

export function useTenantContext(): TenantContextValue {
  const context = useContext(TenantContext);
  if (!context) {
    throw new Error('useTenantContext must be used within a TenantProvider');
  }
  return context;
}
