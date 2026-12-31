# Security Specification — Real and Random Admin Panel

## Data Invariants
1. Only the single verified Super Admin account (`realandrandomartistry@gmail.com` with `email_verified == true`) may create, update, or delete `/products`, `/gallery`, `/services`, `/siteContent/*`, or `/auditLogs`.
2. Ordinary visitors (unauthenticated or signed in with any other email) have read-only access to published storefront documents: `/products`, `/services`, `/siteContent/{home,about,contact}`, and only `/gallery` documents where `visible == true`.
3. `/auditLogs` is strictly admin-only and immutable (no updates or deletes allowed even by admin).
4. Document IDs must match `^[a-zA-Z0-9_\-]+$` and stay `<= 128` characters.
5. Image and link URLs must start with `/` (safe local asset path) or `https://` — never `javascript:` or `data:`.
6. Timestamps (`createdAt`, `updatedAt`) must equal server `request.time`; `createdAt` is immutable on update.
7. Every entity validation helper enforces strict key allowlists (`hasAll` + `hasOnly`) and explicit string length / numeric bounds.

## Dirty Dozen Adversarial Payloads
1. **Unauthenticated Product Create**: Anonymous caller writes `/products/fake-card` → `PERMISSION_DENIED`.
2. **Non-Admin Authenticated Write**: Signed-in user `attacker@gmail.com` (`email_verified: true`) writes `/products/hacked` → `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoof**: Caller with `email: 'realandrandomartistry@gmail.com'`, `email_verified: false` writes `/siteContent/contact` → `PERMISSION_DENIED`.
4. **Shadow Ghost Field**: Admin attempts to create product with extra field `{ isVerified: true }` → `PERMISSION_DENIED` (`hasOnly` rejects).
5. **ID Poisoning**: Admin attempts to create `/products/a...200chars` or `/products/bad$id` → `PERMISSION_DENIED` (`isValidId` rejects).
6. **JavaScript URL Injection**: Admin writes `image: 'javascript:alert(1)'` on a product → `PERMISSION_DENIED` (regex rejects).
7. **Data URI Blob Injection**: Admin writes `image: 'data:image/png;base64,...'` on a gallery item → `PERMISSION_DENIED` (regex rejects).
8. **Negative Price / Value Poisoning**: Admin sets `price: -500` or `price: "free"` → `PERMISSION_DENIED`.
9. **Client Timestamp Forgery**: Admin writes `createdAt: Timestamp(2020-01-01)` instead of `serverTimestamp()` → `PERMISSION_DENIED`.
10. **Immutable Field Mutation**: Admin updates `createdAt` on an existing product → `PERMISSION_DENIED`.
11. **Hidden Gallery Scraping**: Unauthenticated visitor queries `/gallery` without `where('visible', '==', true)` → `PERMISSION_DENIED`.
12. **Audit Log Tampering / Snooping**: Non-admin reads `/auditLogs`, or admin attempts `update`/`delete` on `/auditLogs/{id}` → `PERMISSION_DENIED`.
