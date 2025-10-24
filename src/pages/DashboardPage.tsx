import {
  Box,
  SimpleGrid,
  Heading,
  Text,
  Stat,
  Card,
  Flex,
  Stack,
  Avatar,
  Badge,
  Button,
  Progress,
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { useTenantContext } from '../contexts/TenantContext';
import { InvoiceStatus, RequestStatus } from '../types';

const currencyFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat('vi-VN');

function calculateDaysBetween(from: Date, to: Date) {
  const difference = Math.ceil((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24));
  return difference > 0 ? difference : 0;
}

const roomStatusLabels: Record<string, string> = {
  available: 'Phòng trống',
  occupied: 'Đang sử dụng',
  maintenance: 'Đang bảo trì',
  reserved: 'Đã giữ chỗ',
};

const tenantStatusLabels: Record<string, string> = {
  active: 'Bạn cùng phòng',
  expired: 'Đã rời phòng',
  pending: 'Sắp chuyển vào',
};

function getInvoiceBalance(invoice: { status: InvoiceStatus; totalAmount: number }) {
  return invoice.status === InvoiceStatus.PAID || invoice.status === InvoiceStatus.CANCELLED
    ? 0
    : invoice.totalAmount;
}

function formatInvoicePeriod(period: Date) {
  const month = (period.getMonth() + 1).toString().padStart(2, '0');
  const year = period.getFullYear();
  return `Tháng ${month}/${year}`;
}

export function DashboardPage() {
  const { profile, invoices, serviceRequests, notifications, utilities } = useTenantContext();
  const navigate = useNavigate();

  const outstandingBalance = invoices
    .filter((invoice) => invoice.status !== InvoiceStatus.PAID && invoice.status !== InvoiceStatus.CANCELLED)
    .reduce((sum, invoice) => sum + getInvoiceBalance(invoice), 0);

  const overdueInvoices = invoices.filter((invoice) => invoice.status === InvoiceStatus.OVERDUE);

  const upcomingInvoice = [...invoices]
    .filter((invoice) => invoice.status === InvoiceStatus.PENDING)
    .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime())[0] ?? null;

  const activeRequests = serviceRequests.filter(
    (request) =>
      request.status === RequestStatus.PENDING || request.status === RequestStatus.IN_PROGRESS,
  );

  const recentNotifications = [...notifications]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 3);

  const utilitiesOverview = utilities.slice(0, 2);

  const contractDaysLeft = profile.contractEndDate
    ? calculateDaysBetween(new Date(), profile.contractEndDate)
    : 0;

  return (
    <Box>
      <Flex
        justify="space-between"
        align={{ base: 'stretch', sm: 'center' }}
        direction={{ base: 'column', sm: 'row' }}
        gap={{ base: 3, sm: 0 }}
        mb={{ base: 5, md: 8 }}
      >
        <Box>
          <Heading fontSize={{ base: '2xl', md: '3xl' }} color="gray.800">
            Chào {profile.fullName.split(' ')[profile.fullName.split(' ').length - 1]} 👋
          </Heading>
          <Text color="gray.600" fontSize={{ base: 'sm', md: 'md' }}>
            Cập nhật nhanh trạng thái phòng, hóa đơn và yêu cầu của bạn.
          </Text>
        </Box>

        <Button
          colorScheme="blue"
          variant="solid"
          size={{ base: 'sm', md: 'md' }}
          w={{ base: 'full', sm: 'auto' }}
          onClick={() => navigate('/requests')}
        >
          Gửi yêu cầu mới
        </Button>
      </Flex>

      <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} gap={{ base: 4, md: 6 }} mb={{ base: 6, md: 8 }}>
        <StatCard
          label="Số dư cần thanh toán"
          value={currencyFormatter.format(outstandingBalance)}
          color="blue.500"
        />
        <StatCard
          label="Yêu cầu đang xử lý"
          value={activeRequests.length}
          color="purple.500"
        />
        <StatCard
          label="Thông báo mới"
          value={notifications.filter((notification) => !notification.read).length}
          color="orange.500"
        />
        <StatCard
          label="Ngày còn lại của hợp đồng"
          value={contractDaysLeft}
          color="green.600"
        />
      </SimpleGrid>

      <SimpleGrid columns={{ base: 1, lg: 2 }} gap={{ base: 4, md: 6 }}>
        <Card.Root>
          <Card.Body p={{ base: 4, md: 5 }} display="flex" flexDirection="column" gap={4}>
            <Flex align="center" justify="space-between">
              <Heading fontSize="lg" color="gray.800">
                Thông tin phòng
              </Heading>
              <Badge colorScheme="blue" borderRadius="full">
                {profile.room.roomNumber}
              </Badge>
            </Flex>
            <Box h="1px" bg="gray.100" borderRadius="full" />
            <Stack gap={3}>
              <Flex align="center" justify="space-between">
                <Text color="gray.500" fontSize="sm">
                  Tòa / Block
                </Text>
                <Text fontWeight="medium">
                  {profile.room.building.name} — {profile.room.block.name}
                </Text>
              </Flex>
              <Flex align="center" justify="space-between">
                <Text color="gray.500" fontSize="sm">
                  Trạng thái
                </Text>
                <Text fontWeight="medium">
                  {roomStatusLabels[profile.room.status] ?? profile.room.status}
                </Text>
              </Flex>
              <Flex align="center" justify="space-between">
                <Text color="gray.500" fontSize="sm">
                  Diện tích
                </Text>
                <Text fontWeight="medium">{profile.room.area} m²</Text>
              </Flex>
              <Flex align="center" justify="space-between">
                <Text color="gray.500" fontSize="sm">
                  Tiền phòng
                </Text>
                <Text fontWeight="medium">
                  {currencyFormatter.format(profile.monthlyRent)}/tháng
                </Text>
              </Flex>
            </Stack>
            <Box h="1px" bg="gray.100" borderRadius="full" />
            <Stack gap={3}>
              <Text fontWeight="semibold" color="gray.700">
                Thành viên phòng
              </Text>
              <Stack gap={3}>
                {profile.room.roommates.map((roommate) => (
                  <Flex key={roommate.id} align="center" justify="space-between">
                    <Flex align="center" gap={3}>
                      <Avatar.Root size="sm">
                        <Avatar.Fallback name={roommate.fullName} />
                      </Avatar.Root>
                      <Box>
                        <Text fontWeight="medium" color="gray.800">
                          {roommate.fullName}
                        </Text>
                        <Text color="gray.500" fontSize="sm">
                          {roommate.phone}
                        </Text>
                      </Box>
                    </Flex>
                    <Badge variant="subtle" colorScheme="gray">
                      {tenantStatusLabels[roommate.status] ?? 'Bạn cùng phòng'}
                    </Badge>
                  </Flex>
                ))}
              </Stack>
            </Stack>
          </Card.Body>
        </Card.Root>

        <Card.Root>
          <Card.Body p={{ base: 4, md: 5 }} display="flex" flexDirection="column" gap={5}>
            <Flex align="center" justify="space-between">
              <Heading fontSize="lg" color="gray.800">
                Hóa đơn & Thanh toán
              </Heading>
              {overdueInvoices.length > 0 && (
                <Badge colorScheme="red" borderRadius="full">
                  {overdueInvoices.length} quá hạn
                </Badge>
              )}
            </Flex>

            <Stack gap={4}>
              <Flex align="center" justify="space-between">
                <Text color="gray.500" fontSize="sm">
                  Số dư hiện tại
                </Text>
                <Text fontWeight="semibold" color="gray.900">
                  {currencyFormatter.format(outstandingBalance)}
                </Text>
              </Flex>
              {upcomingInvoice ? (
                <Box>
                  <Text color="gray.500" fontSize="sm">
                    Kỳ thanh toán kế tiếp
                  </Text>
                  <Flex justify="space-between" align="flex-end" mt={1}>
                    <Box>
                      <Text fontWeight="medium" color="gray.800">
                        {formatInvoicePeriod(upcomingInvoice.month)}
                      </Text>
                      <Text color="gray.500" fontSize="sm">
                        Hạn thanh toán: {dateFormatter.format(upcomingInvoice.dueDate)}
                      </Text>
                    </Box>
                    <Badge colorScheme="blue" borderRadius="full">
                      {currencyFormatter.format(upcomingInvoice.totalAmount)}
                    </Badge>
                  </Flex>
                </Box>
              ) : (
                <Text color="gray.500" fontSize="sm">
                  Không có hóa đơn cần thanh toán.
                </Text>
              )}

              <Box h="1px" bg="gray.100" borderRadius="full" />

              <Stack gap={3}>
                <Flex justify="space-between" align="center">
                  <Text fontWeight="semibold" color="gray.700">
                    Yêu cầu gần đây
                  </Text>
                  <Button
                    variant="ghost"
                    colorScheme="blue"
                    size="sm"
                    onClick={() => navigate('/requests')}
                  >
                    Xem tất cả
                  </Button>
                </Flex>
                {activeRequests.slice(0, 2).map((request) => (
                  <Box key={request.id} p={3} bg="gray.50" borderRadius="md">
                    <Flex justify="space-between" align="center">
                      <Text fontWeight="medium" color="gray.800">
                        {request.title}
                      </Text>
                      <Badge colorScheme="purple" variant="subtle">
                        {request.category === 'maintenance'
                          ? 'Bảo trì'
                          : request.category === 'billing'
                            ? 'Hóa đơn'
                            : request.category === 'service'
                              ? 'Dịch vụ'
                              : 'Khác'}
                      </Badge>
                    </Flex>
                    <Progress.Root value={request.progress} max={100} mt={2}>
                      <Progress.Track bg="gray.200" h="2" borderRadius="full">
                        <Progress.Range bg="blue.500" borderRadius="full" />
                      </Progress.Track>
                    </Progress.Root>
                    <Text fontSize="xs" color="gray.500" mt={1}>
                      Cập nhật {calculateDaysBetween(request.updatedAt, new Date())} ngày trước
                    </Text>
                  </Box>
                ))}
                {activeRequests.length === 0 && (
                  <Text color="gray.500" fontSize="sm">
                    Không có yêu cầu đang xử lý.
                  </Text>
                )}
              </Stack>
            </Stack>
          </Card.Body>
        </Card.Root>
      </SimpleGrid>

      <SimpleGrid columns={{ base: 1, md: 2, xl: 3 }} gap={{ base: 4, md: 6 }} mt={{ base: 6, md: 8 }}>
        {utilitiesOverview.map((utility) => (
          <Card.Root key={utility.id}>
            <Card.Body p={{ base: 4, md: 5 }} display="flex" flexDirection="column" gap={3}>
              <Flex align="center" justify="space-between">
                <Text fontWeight="semibold" color="gray.700">
                  {utility.label}
                </Text>
                <Badge variant="subtle" colorScheme="blue">
                  {dateFormatter.format(utility.updatedAt)}
                </Badge>
              </Flex>
              <Flex justify="space-between">
                <Box>
                  <Text color="gray.500" fontSize="sm">
                    Chỉ số trước
                  </Text>
                  <Text fontWeight="medium">{utility.previousReading} {utility.unit}</Text>
                </Box>
                <Box textAlign="right">
                  <Text color="gray.500" fontSize="sm">
                    Chỉ số mới
                  </Text>
                  <Text fontWeight="medium">{utility.currentReading} {utility.unit}</Text>
                </Box>
              </Flex>
            <Box h="1px" bg="gray.100" borderRadius="full" />
              <Flex justify="space-between" align="center">
                <Text color="gray.500" fontSize="sm">
                  Tiêu thụ
                </Text>
                <Text fontWeight="semibold" color="gray.900">
                  {utility.usage} {utility.unit}
                </Text>
              </Flex>
              <Flex justify="space-between" align="center">
                <Text color="gray.500" fontSize="sm">
                  Chi phí
                </Text>
                <Text fontWeight="semibold" color="green.600">
                  {currencyFormatter.format(utility.cost)}
                </Text>
              </Flex>
            </Card.Body>
          </Card.Root>
        ))}

        <Card.Root>
          <Card.Body p={{ base: 4, md: 5 }} display="flex" flexDirection="column" gap={4}>
            <Heading fontSize="lg" color="gray.800">
              Thông báo gần đây
            </Heading>
            <Stack gap={3}>
              {recentNotifications.map((notification) => (
                <Box key={notification.id} p={3} bg="gray.50" borderRadius="md">
                  <Flex justify="space-between" align="flex-start" gap={3}>
                    <Box>
                      <Text fontWeight="medium" color="gray.800">
                        {notification.title}
                      </Text>
                      <Text color="gray.500" fontSize="sm" mt={1}>
                        {notification.content}
                      </Text>
                    </Box>
                    {!notification.read && (
                      <Badge colorScheme="blue" borderRadius="full">
                        Mới
                      </Badge>
                    )}
                  </Flex>
                  <Text fontSize="xs" color="gray.500" mt={2}>
                    {dateFormatter.format(notification.createdAt)}
                  </Text>
                </Box>
              ))}
            </Stack>
            <Button
              variant="ghost"
              colorScheme="blue"
              alignSelf="flex-start"
              onClick={() => navigate('/notifications')}
            >
              Xem tất cả thông báo
            </Button>
          </Card.Body>
        </Card.Root>
      </SimpleGrid>
    </Box>
  );
}

interface StatCardProps {
  label: string;
  value: string | number;
  color: string;
}

function StatCard({ label, value, color }: StatCardProps) {
  return (
    <Card.Root>
      <Card.Body p={{ base: 4, md: 6 }}>
        <Stat.Root>
          <Stat.Label color="gray.600" fontSize={{ base: 'xs', md: 'sm' }}>
            {label}
          </Stat.Label>
          <Stat.ValueText color={color} fontSize={{ base: '2xl', md: '3xl' }} fontWeight="bold">
            {value}
          </Stat.ValueText>
        </Stat.Root>
      </Card.Body>
    </Card.Root>
  );
}
