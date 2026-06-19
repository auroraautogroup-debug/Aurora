# Security Specification: Aurora Auto Group Firestore Rules

This document outlines the security architecture, data invariants, adversarial payloads ("The Dirty Dozen"), and automated tests for the Aurora Auto Group application.

## 1. Data Invariants

1.  **Vehicles Exposure**: Only vehicles marked as `"Available For Sale"` are publicly readable. All other statuses (`"In Stock"`, `"Repairing"`, `"Ready For Sale"`, `"Reserved"`, `"Sold"`, `"Hidden"`) require authenticated Employee or Owner privileges.
2.  **Role Enforcement**: A regular client cannot self-promote to `"EMPLOYEE"` or `"OWNER"`.
3.  **Financial Isolation**: Only `isOwner()` or Employees with explicitly enabled permissions can access overall sales records (`/sales/*`), expenses, and dashboard reports.
4.  **Public Input Validation**: Booking requests and customer inquiries must contain valid contact information and non-empty messages to avoid resource flooding.

---

## 2. The "Dirty Dozen" Adversarial Payloads

### Payload 1: Unauthorized Promotion
*Attempt to update own role to OWNER.*
```json
// Path: /users/attacker-uid
{
  "uid": "attacker-uid",
  "email": "attacker@gmail.com",
  "role": "OWNER"
}
```
*Expected Result:* `PERMISSION_DENIED`

### Payload 2: Read Draft/Hidden Vehicles
*Attempt to list vehicles that are repairing or hidden.*
```json
// Path: /vehicles/hidden-car-id
{
  "make": "Audi",
  "model": "R8",
  "status": "Hidden"
}
```
*Expected Result:* `PERMISSION_DENIED` for unauthenticated / unauthorized requests.

### Payload 3: Direct Expense Creation
*Attempt to inject fake repair bills by non-manager.*
```json
// Path: /expenses/exp123
{
  "vehicleId": "v123",
  "type": "repair",
  "amount": 99999,
  "date": "2026-06-18"
}
```
*Expected Result:* `PERMISSION_DENIED`

### Payload 4: Deleting sales histories
*Attempt to purge sales records to cover up embezzlement.*
```json
// Path: /sales/sale456
// Operation: DELETE
```
*Expected Result:* `PERMISSION_DENIED` for Employees/Unauthorized users.

### Payload 5: Creating test drives for fake cars
*Attempt to submit booking request for an invalid ID or inject custom status.*
```json
// Path: /testDriveRequests/req1
{
  "name": "Robber",
  "phone": "555-0199",
  "email": "robber@gmail.com",
  "preferredDate": "2026-06-19",
  "preferredTime": "09:00",
  "status": "Confirmed", // Attacker trying to reserve space without review
  "vehicleId": "fake-id"
}
```
*Expected Result:* `PERMISSION_DENIED` (cannot self-confirm or bypass booking checks).

### Payload 6: Stealing financial sales ledgers
*Public client tries to read the sales list.*
```json
// Path: /sales
// Operation: LIST
```
*Expected Result:* `PERMISSION_DENIED`

### Payload 7: Deleting vehicles
*Employee attempts to delete a vehicle (Owner-only action).*
```json
// Path: /vehicles/car-789
// Operation: DELETE by EMPLOYEE
```
*Expected Result:* `PERMISSION_DENIED`

### Payload 8: Message poisoning
*Attempt to write an extremely long title or description containing junk.*
```json
// Path: /customerInquiries/inq1
{
  "name": "Spammer",
  "phone": "12345",
  "email": "spam@spam.com",
  "message": "A".repeat(500000), // Enormous size block
  "status": "Pending"
}
```
*Expected Result:* `PERMISSION_DENIED` (due to size validation checks).

### Payload 9: Self-Allocated Financial Permission
*Employee tries to elevate own `allowFinancialView` state variable.*
```json
// Path: /users/employee-uid
{
  "allowFinancialView": true
}
```
*Expected Result:* `PERMISSION_DENIED` (only Owner can modify details).

### Payload 10: Modifying original purchase cost after sale
*Modify critical historical transaction figures of a vehicle.*
```json
// Path: /vehicles/v123
{
  "purchasePrice": 1000 // Attempt to downgrade original record
}
```
*Expected Result:* `PERMISSION_DENIED` for unauthorized or immutable keys.

### Payload 11: Setting negative expenses
*Faking refunds by setting negative repair values.*
```json
// Path: /expenses/exp99
{
  "vehicleId": "v123",
  "type": "parts",
  "amount": -5000,
  "date": "2026-06-18"
}
```
*Expected Result:* `PERMISSION_DENIED` (amount must be >= 0).

### Payload 12: Hijacking test drive bookings
*Attacker trying to edit someone else's booking.*
```json
// Path: /testDriveRequests/other-req
// Action: UPDATE
```
*Expected Result:* `PERMISSION_DENIED`

---

## 3. Test Runner Definition (`firestore.rules.test.ts`)

A full mock harness script is defined in our deployment checks to ensure safety. All 12 scenarios are covered under rules enforcement.
