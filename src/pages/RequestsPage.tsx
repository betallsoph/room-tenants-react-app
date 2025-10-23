import {
  Box,
  Heading,
  Text,
  Flex,
  Button,
  Stack,
  Card,
  Progress,
  Textarea,
  Input,
  ButtonGroup,
  SimpleGrid,
  chakra,
} from '@chakra-ui/react';
import { useMemo, useState } from 'react';
import type { FormEvent, ChangeEvent } from 'react';
import { useTenantContext } from '../contexts/TenantContext';
import { RequestStatus, type ServiceRequest, type RequestPriority } from '../types';
import { PriorityBadge, RequestStatusBadge } from '../components/RequestStatusBadge';
import { appToaster } from '../lib/toaster';

type RequestFilter = 'active' | 'completed' | 'cancelled' | 'all';

const filterOptions: Array<{ id: RequestFilter; label: string }> = [
  { id: 'active', label: 'Đang xử lý' },
  { id: 'completed', label: 'Hoàn tất' },
  { id: 'cancelled', label: 'Đã hủy' },
  { id: 'all', label: 'Tất cả' },
];

const categoryLabels: Record<ServiceRequest['category'], string> = {
  maintenance: 'Bảo trì',
  service: 'Dịch vụ',
  billing: 'Hóa đơn',
  other: 'Khác',
};

const defaultFormState = {
  title: '',
  description: '',
  category: 'maintenance' as ServiceRequest['category'],
  priority: 'medium' as RequestPriority,
};

export function RequestsPage() {
  const { serviceRequests, addServiceRequest } = useTenantContext();
  const [filter, setFilter] = useState<RequestFilter>('active');
  const [formState, setFormState] = useState(defaultFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredRequests = useMemo(() => {
    return [...serviceRequests]
      .filter((request) => {
        if (filter === 'all') return true;
        if (filter === 'active') {
          return (
            request.status === RequestStatus.PENDING ||
            request.status === RequestStatus.IN_PROGRESS
          );
        }
        if (filter === 'completed') {
          return request.status === RequestStatus.COMPLETED;
        }
        if (filter === 'cancelled') {
          return request.status === RequestStatus.CANCELLED;
        }
        return true;
      })
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }, [serviceRequests, filter]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      const newRequest = addServiceRequest({
        title: formState.title || 'Yêu cầu mới',
        description: formState.description || 'Bạn chưa cung cấp mô tả chi tiết.',
        category: formState.category,
        priority: formState.priority,
      });

      appToaster.success({
        title: 'Đã gửi yêu cầu',
        description: `Yêu cầu "${newRequest.title}" được tạo thành công.`,
      });

      setFormState(defaultFormState);
    } catch (error) {
      appToaster.error({
        title: 'Không thể gửi yêu cầu',
        description:
          error instanceof Error ? error.message : 'Đã có lỗi xảy ra. Vui lòng thử lại sau.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box>
      <Heading fontSize={{ base: '2xl', md: '3xl' }} color="gray.800" mb={{ base: 4, md: 6 }}>
        Yêu cầu & hỗ trợ
      </Heading>

      <SimpleGrid columns={{ base: 1, md: 2 }} gap={{ base: 4, md: 6 }} mb={{ base: 6, md: 8 }}>
        <Card.Root>
          <Card.Body p={{ base: 4, md: 5 }} display="flex" flexDirection="column" gap={4}>
            <Heading fontSize="lg" color="gray.800">
              Gửi yêu cầu mới
            </Heading>
            <Text color="gray.600" fontSize="sm">
              Điền thông tin mô tả chi tiết vấn đề để đội ngũ hỗ trợ xử lý nhanh chóng.
            </Text>
            <form onSubmit={handleSubmit}>
              <Stack gap={4}>
                <Box display="flex" flexDirection="column" gap={2}>
                  <chakra.label htmlFor="request-title" fontSize="sm" color="gray.600">
                    Tiêu đề
                  </chakra.label>
                  <Input
                    id="request-title"
                    placeholder="Ví dụ: Sửa vòi nước trong phòng tắm"
                    value={formState.title}
                    onChange={(event) =>
                      setFormState((prev) => ({ ...prev, title: event.target.value }))
                    }
                  />
                </Box>
                <Box display="flex" flexDirection="column" gap={2}>
                  <chakra.label htmlFor="request-description" fontSize="sm" color="gray.600">
                    Mô tả chi tiết
                  </chakra.label>
                  <Textarea
                    id="request-description"
                    placeholder="Cung cấp thông tin chi tiết để ban quản lý nắm rõ vấn đề."
                    minH="120px"
                    value={formState.description}
                    onChange={(event) =>
                      setFormState((prev) => ({ ...prev, description: event.target.value }))
                    }
                  />
                  <Text fontSize="xs" color="gray.500">
                    Bạn có thể bổ sung hình ảnh sau khi gửi yêu cầu.
                  </Text>
                </Box>
                <Flex gap={4} direction={{ base: 'column', sm: 'row' }}>
                  <Box flex="1" display="flex" flexDirection="column" gap={2}>
                    <chakra.label htmlFor="request-category" fontSize="sm" color="gray.600">
                      Loại yêu cầu
                    </chakra.label>
                    <chakra.select
                      id="request-category"
                      value={formState.category}
                      onChange={(event: ChangeEvent<HTMLSelectElement>) =>
                        setFormState((prev) => ({
                          ...prev,
                          category: event.target.value as ServiceRequest['category'],
                        }))
                      }
                      border="1px solid"
                      borderColor="gray.300"
                      borderRadius="md"
                      padding="0.625rem 0.75rem"
                      bg="white"
                      color="gray.800"
                    >
                      <option value="maintenance">Bảo trì</option>
                      <option value="service">Dịch vụ</option>
                      <option value="billing">Hóa đơn</option>
                      <option value="other">Khác</option>
                    </chakra.select>
                  </Box>
                  <Box flex="1" display="flex" flexDirection="column" gap={2}>
                    <chakra.label htmlFor="request-priority" fontSize="sm" color="gray.600">
                      Mức ưu tiên
                    </chakra.label>
                    <chakra.select
                      id="request-priority"
                      value={formState.priority}
                      onChange={(event: ChangeEvent<HTMLSelectElement>) =>
                        setFormState((prev) => ({
                          ...prev,
                          priority: event.target.value as RequestPriority,
                        }))
                      }
                      border="1px solid"
                      borderColor="gray.300"
                      borderRadius="md"
                      padding="0.625rem 0.75rem"
                      bg="white"
                      color="gray.800"
                    >
                      <option value="low">Thấp</option>
                      <option value="medium">Trung bình</option>
                      <option value="high">Cao</option>
                    </chakra.select>
                  </Box>
                </Flex>
                <Button type="submit" colorScheme="blue" loading={isSubmitting}>
                  Gửi yêu cầu
                </Button>
              </Stack>
            </form>
          </Card.Body>
        </Card.Root>

        <Card.Root>
          <Card.Body p={{ base: 4, md: 5 }} display="flex" flexDirection="column" gap={4}>
            <Heading fontSize="lg" color="gray.800">
              Hướng dẫn nhanh
            </Heading>
            <Stack gap={3} color="gray.600" fontSize="sm">
              <Text>
                • Hệ thống ưu tiên xử lý yêu cầu bảo trì khẩn cấp và các vấn đề liên quan đến an
                toàn.
              </Text>
              <Text>
                • Đối với yêu cầu dịch vụ, ban quản lý sẽ liên hệ lại trong vòng 24 giờ để lên lịch
                cụ thể.
              </Text>
              <Text>
                • Bạn có thể kiểm tra trạng thái và cập nhật tiến độ yêu cầu ngay tại trang này.
              </Text>
            </Stack>
            <Box bg="blue.50" borderRadius="md" p={4}>
              <Text fontWeight="semibold" color="blue.700" mb={2}>
                Kênh liên hệ khẩn cấp:
              </Text>
              <Text color="blue.700" fontSize="sm">
                Hotline: 1900 636 789 (24/7)
              </Text>
              <Text color="blue.700" fontSize="sm">
                Email: support@roomtenant.vn
              </Text>
            </Box>
          </Card.Body>
        </Card.Root>
      </SimpleGrid>

      <Flex
        direction={{ base: 'column', md: 'row' }}
        justify="space-between"
        align={{ base: 'stretch', md: 'center' }}
        gap={{ base: 3, md: 0 }}
        mb={{ base: 4, md: 6 }}
      >
        <Box>
          <Heading fontSize="lg" color="gray.800">
            Trạng thái yêu cầu
          </Heading>
          <Text color="gray.600" fontSize="sm">
            Theo dõi tiến độ xử lý các yêu cầu đã gửi.
          </Text>
        </Box>

        <ButtonGroup size="sm" variant="outline" colorScheme="blue" attached>
          {filterOptions.map((option) => (
            <Button
              key={option.id}
              onClick={() => setFilter(option.id)}
              colorScheme={filter === option.id ? 'blue' : undefined}
              variant={filter === option.id ? 'solid' : 'outline'}
            >
              {option.label}
            </Button>
          ))}
        </ButtonGroup>
      </Flex>

      <Stack gap={4}>
        {filteredRequests.map((request) => (
          <Card.Root key={request.id}>
            <Card.Body p={{ base: 4, md: 5 }} display="flex" flexDirection="column" gap={4}>
              <Flex justify="space-between" align={{ base: 'flex-start', md: 'center' }} gap={3}>
                <Box>
                  <Heading fontSize={{ base: 'md', md: 'lg' }} color="gray.800">
                    {request.title}
                  </Heading>
                  <Text color="gray.500" fontSize="sm" mt={1}>
                    Cập nhật lần cuối: {new Intl.DateTimeFormat('vi-VN').format(request.updatedAt)}
                  </Text>
                </Box>
                <Stack direction={{ base: 'column', sm: 'row' }} gap={2}>
                  <RequestStatusBadge status={request.status} />
                  <PriorityBadge priority={request.priority} />
                </Stack>
              </Flex>

              <Text color="gray.600" fontSize={{ base: 'sm', md: 'md' }}>
                {request.description}
              </Text>

              <Flex justify="space-between" align={{ base: 'flex-start', sm: 'center' }} gap={3}>
                <Text color="gray.500" fontSize="sm">
                  Loại yêu cầu: {categoryLabels[request.category]}
                </Text>
                <Text color="gray.500" fontSize="sm">
                  Ngày gửi:{' '}
                  {new Intl.DateTimeFormat('vi-VN', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                  }).format(request.requestedAt)}
                </Text>
              </Flex>

              <Box>
                <Flex justify="space-between" align="center">
                  <Text color="gray.500" fontSize="sm">
                    Tiến độ xử lý
                  </Text>
                  <Text fontWeight="medium" color="gray.700">
                    {request.progress}%
                  </Text>
                </Flex>
                <Progress.Root value={request.progress} max={100} mt={2}>
                  <Progress.Track
                    bg="gray.200"
                    h="2"
                    borderRadius="full"
                  >
                    <Progress.Range
                      borderRadius="full"
                      bg={
                        request.status === RequestStatus.COMPLETED
                          ? 'green.500'
                          : request.status === RequestStatus.CANCELLED
                            ? 'gray.400'
                            : 'blue.500'
                      }
                    />
                  </Progress.Track>
                </Progress.Root>
              </Box>
            </Card.Body>
          </Card.Root>
        ))}

        {filteredRequests.length === 0 && (
          <Card.Root>
            <Card.Body p={{ base: 4, md: 5 }} textAlign="center" color="gray.500">
              Hiện chưa có yêu cầu nào trong danh sách này.
            </Card.Body>
          </Card.Root>
        )}
      </Stack>
    </Box>
  );
}
