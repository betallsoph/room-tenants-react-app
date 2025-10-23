import {
  InvoiceStatus,
  type TenantProfile,
  type TenantNotification,
  type Invoice,
  type ServiceRequest,
  type UtilityUsage,
  RequestStatus,
} from '../types';

export const mockTenantProfile: TenantProfile = {
  id: 'tenant-001',
  fullName: 'Nguyễn Thị Minh Anh',
  email: 'minhanh@example.com',
  phone: '0987 654 321',
  moveInDate: new Date('2023-06-15'),
  contractEndDate: new Date('2025-06-14'),
  deposit: 8000000,
  monthlyRent: 6500000,
  emergencyContact: {
    name: 'Nguyễn Văn Nam',
    phone: '0912 345 678',
    relation: 'Anh trai',
  },
  room: {
    building: 'Tòa Sapphire',
    block: 'Block B',
    roomNumber: 'B-1203',
    floor: 12,
    area: 35,
    roommates: [
      { id: 'tenant-002', fullName: 'Trần Hoài Phương', phone: '0966 888 222' },
      { id: 'tenant-003', fullName: 'Đỗ Khánh Vy', phone: '0977 333 555' },
    ],
  },
};

export const mockNotifications: TenantNotification[] = [
  {
    id: 'notif-001',
    title: 'Cập nhật lịch bảo trì thang máy',
    content:
      'Thang máy block B sẽ được bảo trì định kỳ từ 20h đến 23h ngày 12/03. Vui lòng sử dụng thang máy số 2 trong thời gian này.',
    category: 'maintenance',
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
    read: false,
    highlighted: true,
  },
  {
    id: 'notif-002',
    title: 'Thông báo hóa đơn tháng 02/2025',
    content:
      'Hóa đơn tiền phòng tháng 02/2025 đã được phát hành. Vui lòng kiểm tra và thanh toán trước ngày 05/03.',
    category: 'billing',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    read: false,
  },
  {
    id: 'notif-003',
    title: 'Sự kiện cuối tuần tại khu sinh hoạt chung',
    content:
      'Ban quản lý tổ chức workshop trồng cây tại khu sinh hoạt chung vào 9h sáng Chủ nhật tuần này. Mời bạn và gia đình tham gia.',
    category: 'community',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    read: true,
  },
  {
    id: 'notif-004',
    title: 'Nhắc nhở bảo trì điều hòa',
    content:
      'Kỹ thuật viên sẽ ghé phòng bạn để bảo trì điều hòa định kỳ vào sáng thứ Hai tuần tới. Vui lòng sắp xếp thời gian có mặt.',
    category: 'maintenance',
    createdAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000),
    read: true,
  },
];

export const mockInvoices: Invoice[] = [
  {
    id: 'inv-2025-02',
    code: 'INV-2025-02-001',
    period: '2025-02',
    issueDate: new Date('2025-02-01'),
    dueDate: new Date('2025-02-05'),
    status: InvoiceStatus.SENT,
    totalAmount: 7350000,
    balanceDue: 7350000,
    lineItems: [
      { id: 'item-1', label: 'Tiền phòng', amount: 6500000 },
      { id: 'item-2', label: 'Phí quản lý', amount: 450000 },
      { id: 'item-3', label: 'Điện tháng 01', amount: 280000, description: '145 kWh' },
      { id: 'item-4', label: 'Nước tháng 01', amount: 120000, description: '10 m³' },
    ],
    notes: 'Vui lòng thanh toán trước 23h59 ngày 05/02.',
    sentAt: new Date('2025-02-01T08:30:00'),
  },
  {
    id: 'inv-2025-01',
    code: 'INV-2025-01-001',
    period: '2025-01',
    issueDate: new Date('2025-01-01'),
    dueDate: new Date('2025-01-05'),
    status: InvoiceStatus.PAID,
    totalAmount: 7280000,
    balanceDue: 0,
    lineItems: [
      { id: 'item-1', label: 'Tiền phòng', amount: 6500000 },
      { id: 'item-2', label: 'Phí quản lý', amount: 450000 },
      { id: 'item-3', label: 'Điện tháng 12', amount: 210000, description: '109 kWh' },
      { id: 'item-4', label: 'Nước tháng 12', amount: 110000, description: '9 m³' },
    ],
    notes: 'Thanh toán bằng chuyển khoản vào ngày 03/01.',
    paidAt: new Date('2025-01-03T18:15:00'),
  },
  {
    id: 'inv-2024-12',
    code: 'INV-2024-12-001',
    period: '2024-12',
    issueDate: new Date('2024-12-01'),
    dueDate: new Date('2024-12-05'),
    status: InvoiceStatus.OVERDUE,
    totalAmount: 7420000,
    balanceDue: 920000,
    lineItems: [
      { id: 'item-1', label: 'Tiền phòng', amount: 6500000 },
      { id: 'item-2', label: 'Phí quản lý', amount: 450000 },
      { id: 'item-3', label: 'Điện tháng 11', amount: 300000, description: '158 kWh' },
      { id: 'item-4', label: 'Nước tháng 11', amount: 120000, description: '10 m³' },
    ],
    notes: 'Còn thiếu 920,000đ. Vui lòng thanh toán sớm để tránh phát sinh phí phạt.',
    sentAt: new Date('2024-12-01T09:00:00'),
  },
];

export const mockServiceRequests: ServiceRequest[] = [
  {
    id: 'req-2025-03-01',
    title: 'Kiểm tra áp lực nước phòng tắm',
    description:
      'Nước ở phòng tắm trong giờ cao điểm khá yếu. Nhờ kỹ thuật kiểm tra giúp xem có bị dơ lọc hay đường ống có vấn đề không.',
    category: 'maintenance',
    status: RequestStatus.IN_PROGRESS,
    priority: 'medium',
    progress: 45,
    requestedAt: new Date('2025-02-24T09:10:00'),
    updatedAt: new Date('2025-02-26T14:20:00'),
  },
  {
    id: 'req-2025-02-12',
    title: 'Đăng ký gói vệ sinh định kỳ',
    description: 'Đăng ký vệ sinh phòng 2 tuần/lần, bắt đầu từ tuần sau.',
    category: 'service',
    status: RequestStatus.PENDING,
    priority: 'low',
    progress: 15,
    requestedAt: new Date('2025-02-12T16:00:00'),
    updatedAt: new Date('2025-02-12T16:00:00'),
  },
  {
    id: 'req-2025-01-20',
    title: 'Báo cáo tiền điện chưa chính xác',
    description:
      'Hóa đơn điện tháng 12 cao hơn bình thường. Nhờ ban quản lý kiểm tra lại chỉ số công tơ.',
    category: 'billing',
    status: RequestStatus.COMPLETED,
    priority: 'high',
    progress: 100,
    requestedAt: new Date('2025-01-20T08:30:00'),
    updatedAt: new Date('2025-01-23T10:45:00'),
  },
];

export const mockUtilityUsage: UtilityUsage[] = [
  {
    id: 'utility-electric',
    label: 'Điện năng',
    unit: 'kWh',
    previousReading: 1186,
    currentReading: 1331,
    usage: 145,
    cost: 280000,
    updatedAt: new Date('2025-01-31'),
  },
  {
    id: 'utility-water',
    label: 'Nước sinh hoạt',
    unit: 'm³',
    previousReading: 58,
    currentReading: 68,
    usage: 10,
    cost: 120000,
    updatedAt: new Date('2025-01-31'),
  },
  {
    id: 'utility-wifi',
    label: 'Dịch vụ internet',
    unit: 'tháng',
    previousReading: 1,
    currentReading: 1,
    usage: 1,
    cost: 220000,
    updatedAt: new Date('2025-02-01'),
  },
];
