# Security Specification & "Dirty Dozen" Audit Payloads
## Smart Inventory Management System (MSME) — CAP:205 Academic Project

### 1. Core Data Invariants
1. **Stock Non-Negativity Invariant:** `currentStock >= 0` at all times. No transaction may deduct quantity resulting in `currentStock < 0`.
2. **Atomic Movement Invariant:** Any inventory balance mutation MUST correspond to an immutable entry in `/stockMovements/`. Direct overwrite of `currentStock` via `/items/{itemId}` update is strictly rejected.
3. **SKU Uniqueness Invariant:** Each inventory item MUST possess a unique SKU code matching `^[A-Z0-9_-]+$`.
4. **Append-Only Ledger Invariant:** `/stockMovements/` records can never be deleted (`allow delete: if false;`) or updated (`allow update: if false;`).
5. **Role Escalation Invariant:** A user with role `staff` cannot self-promote to `admin` or modify their own role.

---

### 2. The "Dirty Dozen" Malicious / Invalid Test Payloads

| # | Test Attack Scenario | Malicious Payload / Operation | Expected Result | Reason |
|---|---|---|---|---|
| 1 | **Negative Stock Out Attempt** | Requesting 50 units when only 10 are available | `REJECTED (400)` | Violates Stock Non-Negativity Invariant |
| 2 | **Negative Quantity Stock-In** | `{ quantity: -15, movementType: 'stock_in' }` | `REJECTED (400)` | Stock-in quantities must be strictly `> 0` |
| 3 | **Direct Stock Overwrite** | `PATCH /items/item-01 { currentStock: 9999 }` | `REJECTED (403)` | Stock changes must originate via ledger |
| 4 | **Shadow Update Field Injection** | `{ name: 'Bolt', isAdmin: true, bypass: 1 }` | `REJECTED (403)` | `affectedKeys().hasOnly()` rejects ghost fields |
| 5 | **SKU Collision Injection** | Creating item with existing SKU `FAS-HEX-M10` | `REJECTED (409)` | SKU uniqueness enforcement |
| 6 | **Staff Role Self-Promotion** | Staff user PATCHing `/users/self { role: 'admin' }` | `REJECTED (403)` | RBAC boundary gate denies self-assignment |
| 7 | **Ledger Deletion / Tampering** | `DELETE /stockMovements/mov-003` | `REJECTED (403)` | Movements ledger is append-only and immutable |
| 8 | **Negative Price / Min Stock** | `{ purchasePrice: -50, minimumStock: -5 }` | `REJECTED (400)` | Boundary limits require non-negative numbers |
| 9 | **Unauthenticated Route Access** | Requesting protected inventory data without auth | `REJECTED (401)` | Unauthenticated reads are denied |
| 10 | **ID Poisoning / Denial of Wallet** | Sending 5KB junk string as `itemId` | `REJECTED (400)` | `isValidId()` enforces max 128 chars |
| 11 | **Zero Quantity Stock-Out** | `{ quantity: 0, reason: 'Sale' }` | `REJECTED (400)` | Transaction quantity must be `> 0` |
| 12 | **Deactivated User Action** | Deactivated staff user executing stock issue | `REJECTED (403)` | Account `active: false` check blocks execution |
