import { Badge } from '@chakra-ui/react';
import type { InvoiceStatus } from '../types';

export const invoiceStatusLabels: Record<InvoiceStatus, string> = {
  pending: 'Chờ thanh toán',
  paid: 'Đã thanh toán',
  overdue: 'Quá hạn',
  cancelled: 'Đã hủy',
};

const colorMap: Record<InvoiceStatus, string> = {
  pending: 'blue',
  paid: 'green',
  overdue: 'red',
  cancelled: 'gray',
};

export function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  return (
    <Badge colorScheme={colorMap[status]} fontSize="xs" px={2} py={1} borderRadius="full">
      {invoiceStatusLabels[status]}
    </Badge>
  );
}
