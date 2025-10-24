# Data Sync Guide for Admin App ↔ Tenant App

This note explains how data managed in the admin portal should stay in sync with the tenant-facing application. Everything is expressed in terms of the existing admin TypeScript types (`src/types/index.ts`) and MongoDB schemas so no additional translation layer is required.

## 1. Shared entity contract

| Admin Type | Used by Admin Screens | Consumed by Tenant App | Key fields to keep in sync |
|------------|-----------------------|------------------------|-----------------------------|
| `Building` | Buildings, Dashboard | Tenant profile (nested) | `id`, `name`, `address`, `description`, `totalBlocks`, timestamps |
| `Block` | Blocks, Rooms, Dashboard | Tenant profile, notifications filters | `id`, `buildingId`, `name`, `description`, `totalRooms` |
| `Room` | Rooms CRUD, Dashboard | Tenant profile, invoice context | `id`, `blockId`, `roomNumber`, `name`, `area`, `capacity`, `price`, `status`, `amenities`, `description` |
| `Tenant` | Tenants CRUD, Dashboard | Tenant profile screen, roommates | `id`, `roomId`, `fullName`, `phone`, `email`, `idCard`, `dateOfBirth`, `moveInDate`, `moveOutDate`, `deposit`, `monthlyRent`, `status`, `notes` |
| `Invoice` | Invoices workspace | Tenant invoices list & detail | `id`, `tenantId`, `roomId`, `issueDate`, `dueDate`, `period`, `status`, `totalAmount`, `balanceDue`, `notes`, `sentAt`, `paidAt`, `lineItems`, `attachments` |
| `Notification` | Notifications tool | Tenant notifications feed | `id`, `title`, `content`, `targetType`, `targetIds`, `createdAt` |
| `ServiceRequest` (a.k.a. Maintenance Ticket) | Manage page (tasks) | Tenant requests page | `id`, `tenantId`, `roomId`, `title`, `description`, `category`, `status`, `priority`, `progress`, `requestedAt`, `updatedAt`, `images` |

> **Reminder:** Enums must stay identical.  
> - `RoomStatus`: `available`, `occupied`, `maintenance`, `reserved`  
> - `TenantStatus`: `active`, `expired`, `pending`  
> - `InvoiceStatus`: `draft`, `sent`, `paid`, `overdue`, `cancelled`

## 2. CRUD workflow expectations

### 2.1 Tenant lifecycle

1. **Creation:** Admin creates a `Tenant` record and assigns it to a `roomId`.  
   - The tenant app will surface the profile immediately if the tenant logs in.  
   - Optional: set a `registrationCode` (custom field) or send a magic link for self-service signup.
2. **Status updates:** Setting `status !== 'active'` should trigger backend to reject tenant logins (`403`), so the admin app should expose that toggle carefully.
3. **Room transfer:** When admin changes `roomId`, backend must update the tenant’s profile relationship and close any open service requests/invoices for the old room.

### 2.2 Room and inventory changes

- Whenever admin marks `Room.status` as `occupied`/`available`, backend should adjust the linked `Tenant.status` where relevant and broadcast change streams so the tenant app refreshes.
- `Room.price` and `Room.amenities` flow straight into the tenant app’s dashboard cards. Keep descriptions concise and localized.

### 2.3 Billing

- The admin app already creates invoices with `lineItems`, `attachments`, and status transitions. Tenant app expects the same transitions (`draft → sent → paid / overdue`).  
- When admin marks an invoice as paid, ensure `paidAt` is set and `balanceDue` becomes `0`. The tenant UI surfaces these fields directly.
- Attachments: Store objects `{ id, name, url, uploadedAt }` as in the admin mock data; tenants display them as downloadable proofs.

### 2.4 Notifications

- Use `targetType` exactly as defined (`all`, `building`, `block`, `room`, `tenant`).  
- `targetIds` should contain the `id` values from the respective collections.  
- Tenant app filters unread notifications client-side, so admin should mark read-state via backend endpoints when needed (e.g., after tenant acknowledges).

### 2.5 Service requests

- Tenants can `POST` a request; admin staff should see the new ticket instantly.  
- Updates performed in the admin app (`status`, `progress`, internal notes) propagate back to the tenant view.  
- `progress` is numeric (0–100). Keep the same increments in both UIs to avoid confusion.

## 3. API alignment checklist

- `/api/admin/*` and `/api/client/*` controllers must manipulate the same collections.  
- If admin UI introduces new optional fields, default them server-side so the tenant app continues to receive valid payloads (e.g., add `taxCode` → return empty string if not set).  
- Maintain consistent date serialization (`ISO 8601 strings`) and currency values (VND numbers, no thousand separators).

## 4. Suggested sync triggers

| Action in admin app | Backend side-effect | Tenant app behaviour |
|---------------------|---------------------|----------------------|
| Create/update tenant | Upsert document in `tenants` collection | Profile updates on next fetch or via change stream |
| Change room status | Update `rooms.status` | Tenant dashboard occupancy badge updates |
| Send invoice | Update `invoices.status = 'sent'`, set `sentAt` | Tenant receives push notification and sees invoice in list |
| Mark invoice paid | Set `status = 'paid'`, `paidAt`, `balanceDue = 0` | Tenant sees green badge, outstanding balance recalculates |
| Publish notification | Insert into `notifications` collection | Tenants with matching `targetIds` display it, `highlighted = true` option for emphasis |
| Update request progress | Patch `service_requests` doc | Tenant sees progress bar update |

## 5. Data quality guardrails

1. **Referential integrity:**  
   - `Block.buildingId` must reference an existing building.  
   - `Room.blockId` must reference an existing block.  
   - `Tenant.roomId` must reference an existing room. Backend should reject invalid assignments so tenants never receive broken references.
2. **Cascade deletes:** Follow the sample transaction in `database-structure.md` when deleting a building to avoid orphaned data. Tenant app already expects cascading removal (rooms disappear along with invoices/tenants).
3. **Localization:** Store all display labels in Vietnamese (as in admin mock data). Tenant app mirrors the same copy to stay consistent.

## 6. Release checklist

- [ ] New/changed fields documented in `docs/backend-data-contract.md`.  
- [ ] Admin UI mocks updated to show any new statuses or categories.  
- [ ] Seed data (if any) uses the same IDs/types as production.  
- [ ] QA verifies both admin and tenant flows against the same database snapshot.

Keeping this contract ensures the two front-ends stay perfectly aligned while sharing the MongoDB layer defined in the admin project.
