# Tenant App ↔️ Backend Data Contract

This document defines the payloads that the tenant-facing web app expects from the API. It mirrors the MongoDB schemas already agreed in the admin app (`Building`, `Block`, `Room`, `Tenant`, `Invoice`) so both front-ends consume the same source of truth.

## 1. Core entities

| Collection | Key fields (match admin schema) | Notes |
|------------|----------------------------------|-------|
| `buildings` | `_id`, `name`, `address`, `description`, `totalBlocks`, `createdAt`, `updatedAt` | Used to resolve the tenant’s building reference. |
| `blocks` | `_id`, `buildingId`, `name`, `description`, `totalRooms`, `createdAt`, `updatedAt` | `buildingId` must correspond with tenant profile. |
| `rooms` | `_id`, `blockId`, `roomNumber`, `name`, `area`, `capacity`, `price`, `status`, `amenities`, `description`, `createdAt`, `updatedAt` | Tenant app reads current `status` and room meta. |
| `tenants` | `_id`, `roomId`, `fullName`, `phone`, `email`, `idCard`, `dateOfBirth`, `hometown`, `moveInDate`, `moveOutDate`, `deposit`, `monthlyRent`, `status`, `notes`, `createdAt`, `updatedAt` | Tenant profile is pulled from this collection. |
| `invoices` | `_id`, `tenantId`, `roomId`, `issueDate`, `dueDate`, `period`, `status`, `totalAmount`, `balanceDue`, `notes`, `sentAt`, `paidAt`, `lineItems`, `attachments`, `createdAt`, `updatedAt` | Line items follow the admin schema (`label`, `amount`, `quantity`, `unit`, `description`). |
| `notifications` | `_id`, `title`, `content`, `targetType`, `targetIds`, `createdAt` | Tenant app filters to notifications targeting the specific tenant or their room/block/building. |
| `service_requests` | `_id`, `tenantId`, `roomId`, `title`, `description`, `category`, `status`, `priority`, `progress`, `requestedAt`, `updatedAt`, `images` | Same structure the admin portal uses for tasks. |

## 2. Authentication & identity

| Endpoint | Method | Request | Response |
|----------|--------|---------|----------|
| `/api/client/auth/login` | `POST` | `{ email: string; password: string; }` | `{ token: string; tenantId: string; expiresIn: number }` |
| `/api/client/auth/register` | `POST` | `{ fullName: string; email: string; phone: string; password: string; roomCode?: string; }` | `{ tenantId: string; token?: string }` |
| `/api/client/auth/me` | `GET` | Bearer token | `{ tenant: TenantProfile }` (see section 3.1) |

- Tokens should match the admin app’s auth format (JWT recommended).  
- Optional `roomCode` allows the tenant to pair themselves with a pre-created `Tenant` record; otherwise the admin flow can approve later.

## 3. Tenant-facing resources

### 3.1 Profile (`GET /api/client/profile`)

```jsonc
{
  "tenant": {
    "_id": "tenant-001",
    "fullName": "Nguyễn Thị Minh Anh",
    "email": "minhanh@example.com",
    "phone": "0987654321",
    "idCard": "0123456789",
    "dateOfBirth": "1998-05-20T00:00:00.000Z",
    "moveInDate": "2023-06-15T00:00:00.000Z",
    "moveOutDate": null,
    "deposit": 8000000,
    "monthlyRent": 6500000,
    "status": "active",
    "emergencyContact": {
      "name": "Nguyễn Văn Nam",
      "phone": "0912345678",
      "relation": "Anh trai"
    },
    "room": {
      "_id": "room-1203",
      "roomNumber": "B-1203",
      "name": "Căn hộ 1203",
      "area": 35,
      "capacity": 4,
      "price": 6500000,
      "status": "occupied",
      "amenities": ["wifi", "máy lạnh"],
      "block": {
        "_id": "block-b",
        "name": "Block B",
        "buildingId": "building-001"
      },
      "building": {
        "_id": "building-001",
        "name": "Tòa Sapphire",
        "address": "123 Nguyễn Huệ, Q1, TP.HCM"
      },
      "roommates": [
        { "_id": "tenant-002", "fullName": "Trần Hoài Phương", "phone": "0966888222" }
      ]
    }
  }
}
```

All nested objects reuse admin fields to avoid mapping conversions.

### 3.2 Notifications (`GET /api/client/notifications`)

- Input: optional query `?unreadOnly=true`.  
- Response array of notifications sorted by `createdAt desc`. Payload per item:

```jsonc
{
  "_id": "notif-001",
  "title": "Cập nhật lịch bảo trì thang máy",
  "content": "Thang máy block B sẽ được bảo trì...",
  "category": "maintenance",
  "targetType": "block",
  "targetIds": ["block-b"],
  "createdAt": "2025-03-10T09:00:00.000Z",
  "read": false,
  "highlighted": true
}
```

### 3.3 Invoices (`GET /api/client/invoices`)

- Query params: `status`, `period`, `page`, `limit`.  
- Response includes pagination metadata and invoice list:

```jsonc
{
  "data": [
    {
      "_id": "inv-2025-02",
      "tenantId": "tenant-001",
      "roomId": "room-1203",
      "period": "2025-02",
      "issueDate": "2025-02-01T00:00:00.000Z",
      "dueDate": "2025-02-05T00:00:00.000Z",
      "status": "sent",
      "totalAmount": 7350000,
      "balanceDue": 7350000,
      "lineItems": [
        { "id": "item-1", "label": "Tiền phòng", "amount": 6500000 },
        { "id": "item-2", "label": "Phí quản lý", "amount": 450000 }
      ],
      "attachments": []
    }
  ],
  "pagination": { "page": 1, "limit": 20, "total": 12, "totalPages": 1 }
}
```

`status` values must match the enum in the admin app (`draft`, `sent`, `paid`, `overdue`, `cancelled`).

### 3.4 Service requests

| Endpoint | Purpose | Payload |
|----------|---------|---------|
| `GET /api/client/service-requests` | List all requests by `tenantId`. | Returns array sorted by `updatedAt desc`. |
| `POST /api/client/service-requests` | Create new request. | `{ title, description, category, priority, images? }` — server should copy defaults: `status: 'pending', progress: 0`. |
| `PATCH /api/client/service-requests/:id/read` | Optional ack or cancellation flows. | Accepts `status`, `progress`, `notes`. |

The persisted document should remain compatible with admin dashboards so staff can track and update the same record.

### 3.5 Utilities & usage (optional)

If usage data is stored outside the `invoices` collection, expose it via `GET /api/client/utilities` with per-record mapping:

```jsonc
{
  "_id": "utility-electric-2025-01",
  "tenantId": "tenant-001",
  "label": "Điện năng",
  "unit": "kWh",
  "previousReading": 1186,
  "currentReading": 1331,
  "usage": 145,
  "cost": 280000,
  "updatedAt": "2025-01-31T00:00:00.000Z"
}
```

## 4. Event sourcing / synchronization

- **Single source of truth** remains the admin-managed collections.  
- When admin staff updates a tenant, invoice, or room status, the records are instantly visible to the tenant app because both read from the same collections.  
- Optional: emit MongoDB change streams to Firebase/WebSocket for real-time updates (`notifications`, `service_requests`, `invoices`).

## 5. Error handling

| Status | Meaning | Front-end expectation |
|--------|---------|-----------------------|
| `401` | Invalid or expired token | Tenant app will redirect to `/login`. |
| `403` | Tenant disabled (`status !== 'active'`) | Front-end shows inactive account message. |
| `409` | Duplicate email / phone during registration | Return `{ field: 'email', message: '...' }` for inline display. |
| `422` | Validation errors | `{ errors: { field: message } }`. |

## 6. Versioning

- Prefix tenant routes with `/api/client` (distinct from `/api/admin`).  
- If schemas change, bump `X-Api-Version` header. Tenant app can fall back or prompt user to refresh.

---

By adhering to these structures the admin panel, backend services, and tenant app remain perfectly aligned without additional mapping layers.
