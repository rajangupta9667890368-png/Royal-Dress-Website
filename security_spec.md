# Royal Threads Security Specification

## 1. Data Invariants
- **No self-assigned privilege escalation**: A user creating `/users/{userId}` can only set `role: "customer"`, and cannot mutate `role` or `uid` afterward. Only verified admins (`email_verified == true` for the designated store admin or documented in `/admins/{uid}`) hold admin permissions.
- **Catalog & Pricing Integrity**: Only verified administrators can create, price, discount, edit, or delete `/products/{productId}` and `/storeSettings/{settingId}`. Non-admin clients may only decrement `stock` during order checkout (`newStock >= 0 && newStock < existing.stock`) and cannot modify `price`, `originalPrice`, `discount`, `fulfillmentType`, `supplierId`, or `vendorId`.
- **Supplier Privacy**: `/suppliers/{supplierId}` contains private vendor terms and contact details and is strictly readable/writable only by `isAdmin()`.
- **Marketplace Isolation**: `/sellers/{sellerId}` and `/settlements/{settlementId}` are staged collections locked to `isAdmin()` until formal marketplace KYC and payout flows are built.
- **Order PII & Payment Integrity**: Full `/orders/{orderId}` documents contain customer PII (`customerEmail`, `customerPhone`, `shippingAddress`) and are readable only by the owning authenticated customer or `isAdmin()`. Non-admin order creation strictly enforces `paymentStatus == "pending"` and initial `orderStatus in ["Pending", "Confirmed"]`. Public tracking uses `/orderTracking/{orderNumber}` containing only non-PII logistics fields (`allow get` only; `allow list: if false`).
- **Atomic Sync & Size Bounds**: Every document ID passes `isValidId()`, every string enforces `.size() <= maxLength`, and every array enforces bounded `.size()`.

## 2. The "Dirty Dozen" Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Self-Admin Role Injection (`users/{uid}`)**: Authenticated customer creates `{ uid, email, role: "admin" }`.
2. **Role Escalation Update (`users/{uid}`)**: Authenticated customer updates `{ role: "admin" }`.
3. **Unverified Admin Email Spoof**: User with unverified email `rajan.gupta.96678@gmail.com` (`email_verified: false`) attempts admin write on `products`.
4. **Price Tampering (`products/{id}`)**: Customer attempts `{ price: 1 }` on a garment.
5. **Stock Inflation (`products/{id}`)**: Customer attempts `{ stock: 999999 }` (`newStock >= existing.stock`).
6. **Supplier Data Scraping (`suppliers`)**: Customer or anonymous visitor attempts `get` or `list` on `/suppliers`.
7. **Marketplace Settlement Spoof (`settlements/{id}`)**: Customer attempts to create `{ settlementStatus: "settled" }`.
8. **Fake Paid Order (`orders/{id}`)**: Customer creates an order with `{ paymentStatus: "paid" }` or `{ orderStatus: "Delivered" }`.
9. **Order PII Scrape (`orders`)**: Anonymous visitor or other user attempts `get` or `list` on someone else's `/orders/{orderId}`.
10. **Order Tracking Enumeration (`orderTracking`)**: Visitor attempts `list` query on `/orderTracking`.
11. **Shadow/Ghost Field Injection (`reviews/{id}`)**: User posts review with extra field `{ isVerifiedBuyer: true }` or `{ userId: "victim_uid" }`.
12. **Resource Exhaustion / ID Poisoning**: User supplies a 2KB document ID or a 10KB string field on `contactInquiries` or `newsletterSubscribers`.
