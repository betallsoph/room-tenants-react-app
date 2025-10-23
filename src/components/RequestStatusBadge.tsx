import { Badge } from '@chakra-ui/react';
import type { RequestStatus, RequestPriority } from '../types';

export const requestStatusLabels: Record<RequestStatus, string> = {
  pending: 'Đang chờ',
  in_progress: 'Đang xử lý',
  completed: 'Hoàn tất',
  cancelled: 'Đã hủy',
};

const statusColorMap: Record<RequestStatus, string> = {
  pending: 'yellow',
  in_progress: 'blue',
  completed: 'green',
  cancelled: 'gray',
};

const priorityColorMap: Record<RequestPriority, string> = {
  low: 'gray',
  medium: 'purple',
  high: 'red',
};

export function RequestStatusBadge({ status }: { status: RequestStatus }) {
  return (
    <Badge colorScheme={statusColorMap[status]} fontSize="xs" px={2} py={1} borderRadius="full">
      {requestStatusLabels[status]}
    </Badge>
  );
}

export function PriorityBadge({ priority }: { priority: RequestPriority }) {
  const labelMap: Record<RequestPriority, string> = {
    low: 'Thấp',
    medium: 'Trung bình',
    high: 'Cao',
  };

  return (
    <Badge variant="subtle" colorScheme={priorityColorMap[priority]} fontSize="xs" px={2} py={1} borderRadius="full">
      Ưu tiên {labelMap[priority]}
    </Badge>
  );
}
