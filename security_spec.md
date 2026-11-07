# Zolak (زولك) — Security Specification (Phase 0 TDD)

## 1. Data Invariants

1. **Identity & Ownership Invariant (`UserProfile`, `Order`, `SupportTicket`)**:
   - A `UserProfile` at `/users/{userId}` can only be read, created, updated, or deleted by the authenticated user where `request.auth.uid == userId` (with verified email `request.auth.token.email_verified == true`) or an authenticated `isAdmin()`.
   - An `Order` at `/orders/{orderId}` must have `userId == request.auth.uid` on creation. Non-admin users can NEVER read or list orders belonging to another `userId`.
   - Payment receipt evidence (`receiptDataUrl`, `bankakTransactionRef`) is stored inside `/orders/{orderId}` and is strictly isolated to `resource.data.userId == request.auth.uid || isAdmin()`.
2. **Payment & Fulfillment State Integrity Invariant (`Order`)**:
   - When a customer creates an order, `paymentStatus` MUST be `'awaiting_receipt'` or `'pending_review'`, and `fulfillmentStatus` MUST be `'received'` or `'awaiting_payment'`. A customer can NEVER create an order with `paymentStatus == 'confirmed'` or `fulfillmentStatus == 'delivered'`.
   - When a customer updates an order to upload a Bankak receipt, they can ONLY modify `['paymentStatus', 'bankakTransactionRef', 'bankakPaymentDate', 'receiptFileName', 'receiptDataUrl', 'updatedAt']`, and `paymentStatus` can only transition to `'pending_review'`, NEVER `'confirmed'`.
   - Terminal states (`paymentStatus in ['refunded', 'cancelled']` or `fulfillmentStatus in ['delivered', 'cancelled']`) are locked against customer modifications. Only `isAdmin()` can transition orders to `'confirmed'` or `'delivered'` or modify `deliveryContent` and `adminReviewNote`.
3. **Catalog & Configuration Authority Invariant (`Category`, `Product`, `StoreSettings`, `AuditLog`)**:
   - `/categories/{categoryId}`, `/products/{productId}`, and `/settings/{settingId}` are publicly readable (`get`, `list`) for storefront browsing, but strictly write-protected (`create`, `update`, `delete`) to `isAdmin()`.
   - `/audit_logs/{logId}` is strictly readable and writable only by `isAdmin()`.
4. **Temporal & Volumetric Integrity**:
   - All `createdAt` fields must equal `request.time` on creation and remain immutable (`incoming().createdAt == existing().createdAt`) on update.
   - All `updatedAt` fields must equal `request.time` on creation and update.
   - All document IDs must match `^[a-zA-Z0-9_\-]+$` with length `<= 128`. Every string field has explicit `.size()` bounds matching `firebase-blueprint.json`.

---

## 2. The "Dirty Dozen" Payloads

1. **Payload 1 — Unverified Email Spoofing Admin**:
   - Authenticated user with `email: "yasir.a.elbakri@gmail.com"`, `email_verified: false` attempts to create a product in `/products/prod_1`. -> `PERMISSION_DENIED`
2. **Payload 2 — Customer Self-Confirming Bankak Payment on Create**:
   - Verified user `uid: "user_1"` creates `/orders/ord_1` with `paymentStatus: "confirmed"`, `fulfillmentStatus: "delivered"`. -> `PERMISSION_DENIED`
3. **Payload 3 — Customer Self-Confirming Payment via Update (State Shortcutting)**:
   - Verified user `uid: "user_1"` updates `/orders/ord_1` setting `paymentStatus: "confirmed"`. -> `PERMISSION_DENIED`
4. **Payload 4 — Shadow Field Injection on Order Create**:
   - Verified user `uid: "user_1"` creates `/orders/ord_1` with all required fields plus `"isVerifiedAdmin": true`. -> `PERMISSION_DENIED`
5. **Payload 5 — Cross-User PII & Receipt Scraping (`get` / `list`)**:
   - Verified user `uid: "attacker_2"` attempts `get` on `/orders/ord_1` (owned by `user_1`) or `/users/user_1`. -> `PERMISSION_DENIED`
6. **Payload 6 — Identity Spoofing on Order Creation**:
   - Verified user `uid: "attacker_2"` creates `/orders/ord_2` with `userId: "victim_1"`. -> `PERMISSION_DENIED`
7. **Payload 7 — Terminal State Unlocking**:
   - Verified user `uid: "user_1"` attempts to update `/orders/ord_delivered` when existing `fulfillmentStatus == "delivered"`. -> `PERMISSION_DENIED`
8. **Payload 8 — Immutable Field Mutation (`createdAt` / `userId` / `totalSdg`)**:
   - Verified user `uid: "user_1"` updates their order's `totalSdg` from `33300` to `100` while uploading a receipt. -> `PERMISSION_DENIED`
9. **Payload 9 — Forged Client Timestamp**:
   - Verified user `uid: "user_1"` creates `/users/user_1` with `createdAt` set to a past timestamp instead of `request.time`. -> `PERMISSION_DENIED`
10. **Payload 10 — ID Poisoning Attack**:
    - Verified user attempts to create `/orders/bad$id/with spaces!`. -> `PERMISSION_DENIED`
11. **Payload 11 — Denial-of-Wallet Oversized String**:
    - Verified user attempts to update `customerName` in `/users/user_1` with a 5,000-character string (exceeding `maxLength: 120`). -> `PERMISSION_DENIED`
12. **Payload 12 — Unauthorized Store Multiplier Modification**:
    - Verified non-admin user attempts to update `/settings/general` to set `egpToSdgMultiplier: 1`. -> `PERMISSION_DENIED`
