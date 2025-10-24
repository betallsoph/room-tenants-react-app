import {
  Box,
  Heading,
  Text,
  Flex,
  Button,
  Table,
  Card,
  Stack,
  ButtonGroup,
  Input,
} from '@chakra-ui/react';
import { useMemo, useState } from 'react';
import { useTenantContext } from '../contexts/TenantContext';
import { InvoiceStatus, type Invoice } from '../types';
import { InvoiceStatusBadge, invoiceStatusLabels } from '../components/InvoiceStatusBadge';
import { appToaster } from '../lib/toaster';

const currencyFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat('vi-VN');

type InvoiceFilter = 'all' | 'open' | 'paid' | 'overdue';

const filterOptions: Array<{ id: InvoiceFilter; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'open', label: 'Đang cần thanh toán' },
  { id: 'overdue', label: invoiceStatusLabels.overdue },
  { id: 'paid', label: invoiceStatusLabels.paid },
];

function matchesFilter(invoice: Invoice, filter: InvoiceFilter) {
  if (filter === 'all') return true;
  if (filter === 'overdue') return invoice.status === InvoiceStatus.OVERDUE;
  if (filter === 'paid') return invoice.status === InvoiceStatus.PAID;
  if (filter === 'open') {
    return invoice.status === InvoiceStatus.PENDING || invoice.status === InvoiceStatus.OVERDUE;
  }
  return true;
}

function matchesKeyword(invoice: Invoice, keyword: string) {
  const query = keyword.trim().toLowerCase();
  if (!query) return true;
  const periodLabel = formatPeriod(invoice.month).toLowerCase();
  const breakdown = getInvoiceBreakdown(invoice);

  return (
    periodLabel.includes(query) ||
    invoice.status.toLowerCase().includes(query) ||
    invoice.notes?.toLowerCase().includes(query) ||
    breakdown.some((item) => item.label.toLowerCase().includes(query))
  );
}

export function InvoicesPage() {
  const { invoices, markInvoicePaid } = useTenantContext();
  const [statusFilter, setStatusFilter] = useState<InvoiceFilter>('open');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredInvoices = useMemo(() => {
    return [...invoices]
      .filter((invoice) => matchesFilter(invoice, statusFilter))
      .filter((invoice) => matchesKeyword(invoice, searchQuery))
      .sort((a, b) => b.month.getTime() - a.month.getTime());
  }, [invoices, statusFilter, searchQuery]);

  const stats = useMemo(() => {
    const totals = {
      total: 0,
      outstanding: 0,
      overdue: 0,
      paid: 0,
    };

    for (const invoice of invoices) {
      totals.total += invoice.totalAmount;
      const balance = getInvoiceBalance(invoice);
      if (invoice.status === InvoiceStatus.PAID) {
        totals.paid += invoice.totalAmount;
      } else if (invoice.status === InvoiceStatus.OVERDUE) {
        totals.overdue += balance;
        totals.outstanding += balance;
      } else {
        totals.outstanding += balance;
      }
    }

    return totals;
  }, [invoices]);

  const handleMarkPaid = (invoiceId: string) => {
    const target = invoices.find((invoice) => invoice.id === invoiceId);
    if (!target) return;

    if (target.status === InvoiceStatus.PAID) {
      appToaster.info({
        title: 'Hóa đơn đã được thanh toán',
        description: 'Bạn có thể tải lại biên lai nếu cần.',
      });
      return;
    }

    markInvoicePaid(invoiceId);
    appToaster.success({
      title: 'Cảm ơn bạn đã thanh toán!',
      description: `Hóa đơn ${formatPeriod(target.month)} được cập nhật sang trạng thái Đã thanh toán.`,
    });
  };

  return (
    <Box>
      <Heading fontSize={{ base: '2xl', md: '3xl' }} color="gray.800" mb={{ base: 4, md: 6 }}>
        Hóa đơn & thanh toán
      </Heading>

      <Card.Root mb={{ base: 5, md: 8 }}>
        <Card.Body p={{ base: 4, md: 5 }}>
          <SimpleStats
            total={currencyFormatter.format(stats.total)}
            outstanding={currencyFormatter.format(stats.outstanding)}
            overdue={currencyFormatter.format(stats.overdue)}
            paid={currencyFormatter.format(stats.paid)}
          />
        </Card.Body>
      </Card.Root>

      <Card.Root mb={{ base: 4, md: 6 }}>
        <Card.Body p={{ base: 4, md: 5 }}>
          <Flex direction={{ base: 'column', md: 'row' }} gap={{ base: 3, md: 4 }} align="stretch">
            <ButtonGroup size="sm" variant="outline" colorScheme="blue" attached>
              {filterOptions.map((option) => (
                <Button
                  key={option.id}
                  onClick={() => setStatusFilter(option.id)}
                  colorScheme={statusFilter === option.id ? 'blue' : undefined}
                  variant={statusFilter === option.id ? 'solid' : 'outline'}
                >
                  {option.label}
                </Button>
              ))}
            </ButtonGroup>

            <Input
              placeholder="Tìm kiếm theo mã, kỳ thanh toán, mục phí..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              size="sm"
            />
          </Flex>
        </Card.Body>
      </Card.Root>

      <Box
        bg="white"
        borderRadius="md"
        overflow={{ base: 'hidden', md: 'hidden' }}
        boxShadow="sm"
        display={{ base: 'none', md: 'block' }}
      >
        <Table.Root>
          <Table.Header>
            <Table.Row bg="gray.50">
              <Table.ColumnHeader color="gray.700" fontWeight="semibold">
                Kỳ
              </Table.ColumnHeader>
              <Table.ColumnHeader color="gray.700" fontWeight="semibold">
                Phát hành
              </Table.ColumnHeader>
              <Table.ColumnHeader color="gray.700" fontWeight="semibold">
                Hạn thanh toán
              </Table.ColumnHeader>
              <Table.ColumnHeader color="gray.700" fontWeight="semibold">
                Tổng tiền
              </Table.ColumnHeader>
              <Table.ColumnHeader color="gray.700" fontWeight="semibold">
                Còn nợ
              </Table.ColumnHeader>
              <Table.ColumnHeader color="gray.700" fontWeight="semibold">
                Trạng thái
              </Table.ColumnHeader>
              <Table.ColumnHeader textAlign="right" color="gray.700" fontWeight="semibold">
                Thao tác
              </Table.ColumnHeader>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {filteredInvoices.length === 0 ? (
              <Table.Row>
                <Table.Cell colSpan={7} textAlign="center" py={8}>
                  <Text color="gray.500">Không có hóa đơn phù hợp.</Text>
                </Table.Cell>
              </Table.Row>
            ) : (
              filteredInvoices.map((invoice) => (
                <Table.Row key={invoice.id}>
                  <Table.Cell fontWeight="medium" color="gray.800">
                    {formatPeriod(invoice.month)}
                  </Table.Cell>
                  <Table.Cell color="gray.600">{dateFormatter.format(invoice.createdAt)}</Table.Cell>
                  <Table.Cell color="gray.600">{dateFormatter.format(invoice.dueDate)}</Table.Cell>
                  <Table.Cell color="gray.800" fontWeight="semibold">
                    {currencyFormatter.format(invoice.totalAmount)}
                  </Table.Cell>
                  <Table.Cell
                    color={getInvoiceBalance(invoice) === 0 ? 'gray.500' : 'red.500'}
                    fontWeight="medium"
                  >
                    {currencyFormatter.format(getInvoiceBalance(invoice))}
                  </Table.Cell>
                  <Table.Cell>
                    <InvoiceStatusBadge status={invoice.status} />
                  </Table.Cell>
                  <Table.Cell textAlign="right">
                    {invoice.status !== InvoiceStatus.PAID && (
                      <Button size="xs" colorScheme="blue" onClick={() => handleMarkPaid(invoice.id)}>
                        Đánh dấu đã trả
                      </Button>
                    )}
                  </Table.Cell>
                </Table.Row>
              ))
            )}
          </Table.Body>
        </Table.Root>
      </Box>

      <Stack gap={4} display={{ base: 'flex', md: 'none' }}>
        {filteredInvoices.map((invoice) => (
          <Card.Root key={invoice.id}>
            <Card.Body p={4} display="flex" flexDirection="column" gap={3}>
              <Flex justify="space-between" align="center">
                <Text fontWeight="semibold" color="gray.800">
                  {formatPeriod(invoice.month)}
                </Text>
                <InvoiceStatusBadge status={invoice.status} />
              </Flex>
              <Stack gap={2}>
                <Flex justify="space-between" fontSize="sm">
                  <Text color="gray.500">Phát hành</Text>
                  <Text>{dateFormatter.format(invoice.createdAt)}</Text>
                </Flex>
                <Flex justify="space-between" fontSize="sm">
                  <Text color="gray.500">Hạn thanh toán</Text>
                  <Text>{dateFormatter.format(invoice.dueDate)}</Text>
                </Flex>
                <Flex justify="space-between" fontSize="sm">
                  <Text color="gray.500">Tổng tiền</Text>
                  <Text fontWeight="semibold">{currencyFormatter.format(invoice.totalAmount)}</Text>
                </Flex>
                <Flex justify="space-between" fontSize="sm">
                  <Text color="gray.500">Còn nợ</Text>
                  <Text
                    fontWeight="semibold"
                    color={getInvoiceBalance(invoice) === 0 ? 'gray.600' : 'red.500'}
                  >
                    {currencyFormatter.format(getInvoiceBalance(invoice))}
                  </Text>
                </Flex>
                <Box>
                  <Text color="gray.500" fontSize="sm">
                    Chi tiết
                  </Text>
                  <Stack gap={1} mt={1}>
                    {getInvoiceBreakdown(invoice).map((item) => (
                      <Flex key={item.id} justify="space-between" fontSize="xs">
                        <Text color="gray.600">
                          • {item.label}
                        </Text>
                        <Text fontWeight="medium">
                          {currencyFormatter.format(item.amount)}
                        </Text>
                      </Flex>
                    ))}
                  </Stack>
                </Box>
              </Stack>
              {invoice.status !== InvoiceStatus.PAID && (
                <Button size="sm" colorScheme="blue" onClick={() => handleMarkPaid(invoice.id)}>
                  Đánh dấu đã trả
                </Button>
              )}
            </Card.Body>
          </Card.Root>
        ))}
      </Stack>
    </Box>
  );
}

function getInvoiceBalance(invoice: Invoice) {
  if (invoice.status === InvoiceStatus.PAID || invoice.status === InvoiceStatus.CANCELLED) {
    return 0;
  }
  return invoice.totalAmount;
}

function getInvoiceBreakdown(invoice: Invoice) {
  return [
    { id: 'rent', label: 'Tiền phòng', amount: invoice.rentAmount },
    { id: 'electric', label: 'Điện', amount: invoice.electricFee },
    { id: 'water', label: 'Nước', amount: invoice.waterFee },
    { id: 'other', label: 'Phí khác', amount: invoice.otherFees },
  ].filter((item) => item.amount > 0);
}

function formatPeriod(period: Date) {
  const month = period.getMonth() + 1;
  const year = period.getFullYear();
  return `Tháng ${month.toString().padStart(2, '0')}/${year}`;
}

function SimpleStats(props: { total: string; outstanding: string; overdue: string; paid: string }) {
  const items: Array<{ label: string; value: string; color?: string }> = [
    { label: 'Tổng phát sinh', value: props.total },
    { label: 'Còn phải trả', value: props.outstanding, color: 'blue.600' },
    { label: 'Quá hạn', value: props.overdue, color: 'red.500' },
    { label: 'Đã thanh toán', value: props.paid, color: 'green.500' },
  ];

  return (
    <Flex direction={{ base: 'column', md: 'row' }} gap={{ base: 3, md: 10 }}>
      {items.map((item) => (
        <Box key={item.label}>
          <Text fontSize="sm" color="gray.500">
            {item.label}
          </Text>
          <Text fontSize={{ base: 'xl', md: '2xl' }} fontWeight="bold" color={item.color ?? 'gray.800'}>
            {item.value}
          </Text>
        </Box>
      ))}
    </Flex>
  );
}
