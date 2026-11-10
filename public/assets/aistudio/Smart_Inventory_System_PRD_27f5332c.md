# Product Requirements Document (PRD)

## Smart Inventory Management System for Small-Scale Enterprises

**Project type:** Academic web application prototype\
**Course:** CAP:205 -- Next Gen Computing Project\
**Institution:** Lovely Professional University, Punjab\
**Prepared for:** Google AI Studio\
**Project owner:** Sahib Singh\
**Version:** 1.0\
**Status:** Initial product specification

------------------------------------------------------------------------

## 1. Product overview

### 1.1 Product vision

Build a simple, affordable, user-friendly inventory management web
application for Indian micro and small enterprises (MSMEs). It should
replace fragmented stock records with a centralised system for
maintaining item records, recording stock movement, monitoring
suppliers, identifying low-stock items and generating basic reports.

The application should prioritise clarity, reliable stock calculations
and low-friction daily workflows over enterprise-level complexity.

### 1.2 Problem statement

Many small enterprises manage stock through notebooks, spreadsheets,
memory-based records or disconnected billing applications. These
approaches can lead to inaccurate stock information, delayed
replenishment, overstocking, stock-outs, wastage, weak supplier tracking
and time-consuming reporting.

The product addresses the lack of a simple, inventory-focused system
that gives authorised users a dependable view of current stock and its
movement.

### 1.3 Target users

-   **Owner / Administrator:** Oversees inventory, users, suppliers and
    reports.
-   **Storekeeper:** Records received goods and stock issues; checks
    stock availability.
-   **Purchase staff:** Maintains supplier information and purchase
    records.
-   **Sales staff:** Checks availability and records stock-out
    transactions.
-   **Other authorised user:** Uses the functions allowed by their
    assigned role.

The first prototype may use a small set of roles. Do not build a complex
enterprise permission system.

------------------------------------------------------------------------

## 2. Product goals and success criteria

### 2.1 Goals

1.  Maintain a centralised item master.
2.  Record stock-in and stock-out transactions.
3.  Calculate current stock consistently from recorded movements.
4.  Highlight items at or below their minimum-stock threshold.
5.  Maintain supplier profiles and purchase history.
6.  Provide useful dashboard summaries and basic reports.
7.  Protect business records through authentication and role-based
    access.
8.  Keep common workflows understandable to users with limited software
    experience.

### 2.2 Prototype success criteria

The prototype is successful when: - An authorised user can sign in and
access the application. - Users can create, view, edit and deactivate
inventory items. - Users can add and maintain supplier records. - A
stock-in transaction increases the correct item's stock. - A stock-out
transaction decreases the correct item's stock. - The dashboard and item
list show the updated stock after a transaction. - A stock alert appears
when current stock is at or below the configured minimum level. - Users
can search and filter items and transactions. - Users can generate and
export basic inventory reports. - Important stock transactions are
traceable. - Core workflows pass functional tests using sample data.

Do not claim measurable reductions in cost, stock-outs or wastage unless
those outcomes have actually been evaluated with real users and
evidence.

------------------------------------------------------------------------

## 3. Scope

### 3.1 In scope --- first version

-   Authentication and sign-out.
-   Basic role-based access: Administrator and Staff.
-   Dashboard with inventory summaries and alerts.
-   Item/category/unit management.
-   Supplier management.
-   Purchase and stock-in recording.
-   Sales, issue and stock-out recording.
-   Current-stock calculation.
-   Minimum-stock thresholds and low-stock alerts.
-   Transaction history and audit trail.
-   Search, filtering and date-range selection.
-   Item-wise, transaction-wise and low-stock reports.
-   CSV export for relevant reports.
-   Basic backup/export capability appropriate to the selected backend.
-   Responsive web interface for desktop, tablet and mobile browsers.
-   Demo/sample data clearly labelled as demo data.

### 3.2 Out of scope --- first version

-   Full ERP functionality.
-   Complete accounting, bookkeeping or financial statements.
-   GST filing or statutory compliance.
-   Government portal integration.
-   Payment gateway or e-commerce integration.
-   Automatic purchase orders sent to suppliers.
-   Automatic supplier ordering without human approval.
-   Advanced AI demand forecasting.
-   Large-scale multi-warehouse optimisation.
-   Guaranteed offline operation.
-   Production-grade commercial SaaS deployment.
-   Complex manufacturing planning or bill-of-materials management.

These may be considered only as future enhancements after the core
prototype works.

------------------------------------------------------------------------

## 4. Functional requirements

Priority: **Must** = essential for the prototype; **Should** = important
if time permits.

### FR-01: Authentication

**Priority:** Must

-   Users must sign in before accessing protected business data.
-   Users must be able to sign out.
-   Authentication must use a recognised authentication provider; do not
    store plaintext passwords.
-   Unauthenticated users must not be able to access protected
    application routes or data.
-   Provide clear loading, invalid-credential and session-expiry states.

### FR-02: User roles

**Priority:** Must

Implement two initial roles: - **Administrator:** Full access to items,
suppliers, transactions, reports and user management. - **Staff:**
Access to normal inventory workflows, subject to permissions configured
by the administrator.

Enforce permissions in backend security rules or server-side logic, not
only by hiding buttons in the UI.

### FR-03: Item management

**Priority:** Must

Users with permission must be able to: - Add an item. - View item
details. - Edit item details. - Search items. - Filter by category and
stock status. - Deactivate an item without deleting its historical
transactions.

Each item should support: - Unique item code / SKU. - Item name. -
Category. - Unit of measurement (for example: piece, packet, kg, litre,
metre). - Description (optional). - Purchase price / unit cost. -
Selling price (optional). - Minimum-stock level. - Active/inactive
status. - Creation and last-updated timestamps.

Validation: - Item code must be unique within the business workspace. -
Item name and unit are required. - Prices and minimum-stock level cannot
be negative. - Do not allow duplicate item codes.

### FR-04: Category and unit handling

**Priority:** Should

-   Allow users to select from common categories and units.
-   Allow an administrator to add or edit categories if practical.
-   Store units consistently. Do not silently mix incompatible units for
    the same item.
-   Keep the initial interface simple; avoid an elaborate
    unit-conversion engine.

### FR-05: Supplier management

**Priority:** Must

Users with permission must be able to: - Add, view, edit and deactivate
suppliers. - Search suppliers. - View purchase history associated with a
supplier.

Supplier fields: - Supplier name (required). - Contact person
(optional). - Phone number (optional). - Email (optional). - Address
(optional). - Notes (optional). - Active/inactive status. -
Created/updated timestamps.

Do not invent supplier details in demo data that could be mistaken for
real contacts.

### FR-06: Stock-in / purchase recording

**Priority:** Must

A user must be able to record goods received or purchased.

Fields: - Transaction/reference number (system-generated or validated
unique identifier). - Date and time. - Item. - Quantity received. - Unit
cost (optional if not available). - Supplier (optional where the receipt
is not supplier-based). - Reference/invoice number (optional). - Notes
(optional). - User who recorded the transaction.

On successful save: - Increase the item's available stock by the
received quantity. - Create a permanent stock-movement record. - Update
dashboard and reports. - Show a clear success or error message.

Quantity must be greater than zero.

### FR-07: Stock-out recording

**Priority:** Must

A user must be able to record goods leaving inventory.

Stock-out reasons should include: - Sale. - Internal issue. - Production
consumption. - Damage / wastage. - Other.

Fields: - Transaction/reference number. - Date and time. - Item. -
Quantity issued. - Reason/type. - Reference number (optional). - Notes
(optional). - User who recorded the transaction.

On successful save: - Decrease available stock. - Create a permanent
stock-movement record. - Update dashboard and reports. - Show a clear
success or error message.

**Critical validation:** Do not permit stock-out quantity greater than
available stock. Prevent negative stock in the first version. If a
correction is required, record an authorised adjustment transaction
rather than silently changing historical records.

### FR-08: Current-stock calculation

**Priority:** Must

Current stock must be calculated consistently:

`Current stock = Opening stock + Total stock-in - Total stock-out`

If opening stock is not implemented as a separate field, provide an
explicit opening-stock transaction during item setup or initial data
entry.

Requirements: - Every successful movement must affect the correct item
only. - Failed or cancelled transactions must not change stock. -
Repeated submissions must not create duplicate movements. - Stock
figures on the dashboard, item list and reports must reconcile. -
Historical transactions must remain traceable.

Do not maintain unrelated, independently editable stock totals in
multiple places. Use a single reliable source of truth and
atomic/transaction-safe updates where supported by the backend.

### FR-09: Low-stock alerts

**Priority:** Must

-   Compare current stock with the item's minimum-stock level.
-   Mark an item as low stock when `current stock <= minimum stock`.
-   Show low-stock items on the dashboard.
-   Show low-stock status in the item list.
-   Allow filtering to show only low-stock items.
-   Update the alert after each successful stock movement.
-   Clearly distinguish zero stock from low-but-available stock.

Do not send SMS, WhatsApp or email notifications in version 1 unless
separately approved and implemented.

### FR-10: Dashboard

**Priority:** Must

Provide a concise overview containing: - Total active items. - Total
units in stock (label this carefully; units may differ between
products). - Number of low-stock items. - Number of out-of-stock
items. - Recent stock movements. - Recent purchases / stock-ins. -
Recent stock-outs. - A low-stock list with item name, SKU, current stock
and minimum level.

Optional if reliable: - Inventory valuation based on recorded unit
cost. - Simple transaction trend chart.

Do not show fabricated business performance metrics. If sample data is
used, visibly label the workspace as demo.

### FR-11: Search and filtering

**Priority:** Must

Support: - Item search by name or SKU. - Supplier search by name. -
Transaction filtering by item, date range and transaction type. - Item
filtering by category and stock status. - Clear filters and empty-result
states.

### FR-12: Reports

**Priority:** Must

Provide: 1. **Current stock report:** Item, SKU, category, unit, current
quantity, minimum level and stock status. 2. **Stock movement report:**
Date, item, movement type, quantity, reference and recorded-by user. 3.
**Low-stock report:** Items at or below minimum stock. 4. **Supplier /
purchase history:** Supplier, date, item, quantity and reference where
available.

Reports must support appropriate filters and CSV export. CSV export must
use the currently selected filters and clearly named columns.

### FR-13: Audit trail

**Priority:** Must

-   Record each successful stock movement.
-   Record movement type, item, quantity, timestamp, reference, reason
    and user.
-   Do not allow ordinary users to silently edit or delete historical
    stock movements.
-   Corrections should be represented by a new authorised
    adjustment/reversal record.
-   Record important item and supplier changes where practical.

### FR-14: User management

**Priority:** Should

Administrator can: - View users. - Assign or change the initial role. -
Deactivate a user.

Do not allow a staff user to promote themselves to administrator.

### FR-15: Backup and recovery

**Priority:** Must

-   Provide a practical export/backup path for inventory and transaction
    data.
-   Explain what is included in the backup.
-   Do not claim automated scheduled backups unless configured in the
    backend.
-   Document the recovery procedure for the selected database.

------------------------------------------------------------------------

## 5. Non-functional requirements

### NFR-01: Usability

-   Use plain language and familiar inventory terminology.
-   Keep frequent actions easy to find.
-   Use clear form labels, validation messages and confirmation states.
-   Avoid unnecessary steps for stock-in and stock-out.
-   Provide useful empty states and onboarding guidance.

### NFR-02: Responsive design

-   Support current desktop, tablet and mobile browser layouts.
-   Tables must remain usable on smaller screens, using responsive
    layouts or horizontal scrolling.
-   Forms and dialogs must fit smaller screens.

### NFR-03: Security and privacy

-   Protect all business data behind authentication.
-   Enforce authorisation in backend rules or trusted server logic.
-   Never expose private service credentials or admin keys in frontend
    code.
-   Validate inputs before writing data.
-   Do not store plaintext passwords.
-   Use demo data for academic demonstrations unless permission is
    obtained to use real business data.
-   Avoid collecting unnecessary personal information.

### NFR-04: Reliability and data integrity

-   Stock movement and stock update must be atomic where the backend
    supports transactions.
-   Prevent duplicate submissions.
-   Prevent negative stock.
-   Preserve historical movement records.
-   Display errors instead of silently failing.
-   Ensure the same stock value appears across all screens.

### NFR-05: Performance

-   Common screens should load promptly with a modest prototype dataset.
-   Use pagination or bounded queries for growing transaction histories.
-   Avoid loading the entire transaction database for every page.

### NFR-06: Maintainability

-   Use modular components and clearly separated data-access logic.
-   Keep business rules out of presentation components.
-   Use consistent naming and reusable validation.
-   Document environment configuration and deployment steps.

### NFR-07: Accessibility

-   Use readable contrast and font sizes.
-   Provide labels for form controls.
-   Ensure keyboard access for primary workflows.
-   Do not communicate stock status through colour alone; include text
    labels or icons.

------------------------------------------------------------------------

## 6. Recommended technical approach

The synopsis does not prescribe a technology stack. The following is a
practical recommended stack for a Google AI Studio-generated prototype.
Confirm the final stack with the faculty mentor if required.

### Frontend

-   React.
-   TypeScript.
-   Responsive component-based UI.
-   A consistent component library or utility CSS approach.
-   Client-side routing for protected and public pages.

### Backend and data

-   Firebase Authentication for user sign-in.
-   Cloud Firestore as the database.
-   Firestore Security Rules for access control.
-   Cloud Functions or another trusted backend layer if atomic stock
    operations or privileged actions cannot be implemented safely from
    the client.

### Deployment

-   Use a supported hosting platform such as Firebase Hosting or Vercel,
    depending on the generated project structure.
-   Store environment-specific configuration securely.
-   Document required environment variables and deployment steps.

**Important:** The AI-generated application must not pretend that a
frontend-only demo is a production-backed system. If Firebase or another
backend is not configured, clearly label the application as a local/demo
prototype and do not claim persistent multi-user functionality.

------------------------------------------------------------------------

## 7. Core data model

Use a business/workspace identifier in records if the architecture
anticipates more than one business. For the academic prototype, a single
workspace is sufficient; do not build a complex multi-tenant SaaS
platform unless explicitly requested.

### 7.1 Users

-   userId
-   displayName
-   email
-   role (`admin` or `staff`)
-   active
-   createdAt

### 7.2 Items

-   itemId
-   sku
-   name
-   categoryId or categoryName
-   unit
-   description
-   purchasePrice
-   sellingPrice
-   minimumStock
-   active
-   createdAt
-   updatedAt

### 7.3 Categories

-   categoryId
-   name
-   active
-   createdAt

### 7.4 Suppliers

-   supplierId
-   name
-   contactPerson
-   phone
-   email
-   address
-   notes
-   active
-   createdAt
-   updatedAt

### 7.5 Stock movements

-   movementId
-   referenceNumber
-   itemId
-   movementType (`opening`, `stock_in`, `stock_out`, `adjustment_in`,
    `adjustment_out`, or `reversal`)
-   quantity
-   unitCost (optional)
-   reason
-   supplierId (optional)
-   transactionDate
-   notes
-   createdBy
-   createdAt

### 7.6 Purchase records

A purchase record may group one or more received items if implemented.
If the first version uses one item per stock-in transaction, document
that simplification and do not create a misleading multi-line purchase
interface.

Suggested fields: - purchaseId - supplierId - referenceNumber -
purchaseDate - status - notes - createdBy - createdAt

### 7.7 Design note on stock

Prefer deriving stock from the opening balance and movement ledger, or
maintaining a cached current-stock value that is updated atomically with
each movement. If a cached value is used, provide a reconciliation
strategy. Never allow ordinary item-edit forms to overwrite current
stock directly.

------------------------------------------------------------------------

## 8. Main screens and navigation

Suggested primary navigation: 1. Dashboard 2. Inventory 3. Stock
Movements 4. Purchases 5. Suppliers 6. Reports 7. User Management
(administrator only) 8. Settings / Backup 9. Sign out

### Screen requirements

**Login** - Email and password or supported authentication method. -
Validation and error states.

**Dashboard** - Summary cards. - Low-stock and out-of-stock sections. -
Recent movement table/list. - Quick actions for Add Item, Stock In and
Stock Out.

**Inventory** - Searchable and filterable item table. - Add/edit item
form. - Item detail with current stock and movement history. -
Deactivate action.

**Stock In** - Item selector. - Quantity and optional cost. - Supplier
and reference fields. - Date and notes.

**Stock Out** - Item selector with available stock shown. - Quantity and
reason. - Validation against available quantity. - Date and notes.

**Suppliers** - Supplier list, search, add/edit form and purchase
history.

**Reports** - Report selector, filters, results and CSV export.

**User Management** - User list, role and active status controls;
administrator-only.

**Backup** - Export data and show backup instructions.

------------------------------------------------------------------------

## 9. Key workflows

### Workflow A: Add an item

1.  Administrator opens Inventory.
2.  Selects Add Item.
3.  Enters SKU, name, category, unit, price and minimum-stock level.
4.  System validates required fields and SKU uniqueness.
5.  Item is saved.
6.  User sees the new item in the inventory list.

If opening stock is required, record it through an explicit
opening-stock transaction.

### Workflow B: Receive stock

1.  User opens Stock In.
2.  Selects an item.
3.  Enters a positive quantity and optional supplier/reference/cost.
4.  Reviews and submits.
5.  System validates the request and saves the movement.
6.  Current stock increases.
7.  Dashboard, item details and reports reflect the new value.

### Workflow C: Issue stock

1.  User opens Stock Out.
2.  Selects an item and sees available stock.
3.  Enters quantity and reason.
4.  System rejects quantity greater than available stock.
5.  On valid submission, the movement is saved.
6.  Current stock decreases and low-stock status is recalculated.

### Workflow D: Reorder review

1.  Administrator opens the dashboard or low-stock report.
2.  Reviews items at or below minimum stock.
3.  Checks current stock and supplier/purchase history.
4.  Decides manually whether to reorder.

The system must not automatically place an order.

### Workflow E: Generate a report

1.  User opens Reports.
2.  Selects report type and filters.
3.  System displays matching records.
4.  User exports the filtered result as CSV.

------------------------------------------------------------------------

## 10. Acceptance tests

  -----------------------------------------------------------------------
  ID                      Test                    Expected result
  ----------------------- ----------------------- -----------------------
  AT-01                   Open protected route    User is redirected to
                          without signing in      login or denied access

  AT-02                   Sign in with valid      User reaches authorised
                          credentials             dashboard

  AT-03                   Create item with unique Item is saved and
                          SKU                     visible

  AT-04                   Create another item     Validation prevents
                          with same SKU           duplicate

  AT-05                   Record stock-in of 10   Stock increases by 10
                          units                   

  AT-06                   Record stock-out of 3   Stock decreases by 3
                          units                   

  AT-07                   Attempt stock-out       Transaction is
                          greater than available  rejected; stock remains
                          stock                   unchanged

  AT-08                   Set minimum stock to 5  Item is marked low
                          and current stock to 5  stock

  AT-09                   Increase stock above    Low-stock alert clears
                          minimum level           

  AT-10                   Search by SKU           Matching item is
                                                  returned

  AT-11                   Filter movements by     Only matching records
                          date/type               appear

  AT-12                   Export current stock    CSV contains filtered
                          report                  rows and correct
                                                  columns

  AT-13                   Staff attempts          Backend denies the
                          administrator-only      action
                          action                  

  AT-14                   Refresh after a         Persisted stock remains
                          successful transaction  correct

  AT-15                   Review movement history Each movement shows
                                                  item, quantity, type,
                                                  date and user

  AT-16                   Deactivate an item with Item is hidden from
                          history                 normal active selection
                                                  but historical records
                                                  remain
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 11. Demo data requirements

Provide an optional seed/demo dataset that is visibly labelled **DEMO
DATA**.

Use fictional: - Items and SKUs. - Categories and units. - Suppliers. -
Stock-in and stock-out movements.

Include examples of: - Healthy stock. - Low stock. - Zero stock. -
Multiple categories. - More than one supplier. - Different stock-out
reasons.

Do not seed demo data into a real business workspace without an explicit
user action. Provide a clear way to reset demo data in a demo
environment only.

------------------------------------------------------------------------

## 12. Risks and mitigations

  -----------------------------------------------------------------------
  Risk                                Mitigation
  ----------------------------------- -----------------------------------
  Incorrect stock calculations        Use a single movement ledger and
                                      automated tests

  Duplicate transaction submissions   Disable submit while saving and use
                                      idempotency where feasible

  Unauthorised access                 Enforce backend security rules and
                                      role checks

  Inaccurate user-entered data        Required fields, validation and
                                      clear units

  Scope expansion                     Keep AI forecasting, accounting and
                                      ERP features out of version 1

  Backend not configured              Show setup instructions and an
                                      explicit demo state

  Different MSME workflows            Keep transaction reasons and
                                      categories configurable where
                                      practical

  Poor usability                      Test the main workflows with
                                      representative users
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 13. Development phases

### Phase 1 --- Foundation

-   Inspect generated project structure.
-   Confirm stack and backend.
-   Set up authentication and database.
-   Define data model and security rules.
-   Create application layout and navigation.

### Phase 2 --- Core inventory

-   Item and category management.
-   Supplier management.
-   Opening stock.
-   Stock-in and stock-out.
-   Stock calculation and validation.

### Phase 3 --- Visibility and reporting

-   Dashboard.
-   Low-stock alerts.
-   Search and filtering.
-   Transaction history.
-   Reports and CSV export.

### Phase 4 --- Security and quality

-   Role enforcement.
-   Audit trail.
-   Backup/export.
-   Functional and responsive testing.
-   Error and empty states.

### Phase 5 --- Academic demonstration

-   Seed demo data.
-   Prepare test cases and evidence.
-   Document architecture, database schema and limitations.
-   Collect feedback from representative users where possible.

------------------------------------------------------------------------

## 14. Future enhancements (not part of version 1)

-   Barcode / QR scanning.
-   Multilingual interface.
-   Mobile application.
-   Multi-warehouse support.
-   Demand forecasting after sufficient reliable transaction data
    exists.
-   Advanced ABC analysis, EOQ and safety-stock recommendations.
-   Accounting integration.
-   Supplier purchase-order workflow.
-   Offline-first functionality.

------------------------------------------------------------------------

## 15. Assumptions and open decisions

1.  The first release is an academic prototype, not a commercial
    production system.
2.  The first release serves one small enterprise workspace.
3.  The faculty mentor may need to approve the final technology stack.
4.  Real business data will only be used with permission.
5.  Opening stock must be supported so existing inventory can be entered
    correctly.
6.  The exact role permissions should be finalised before
    implementation.
7.  Whether purchases support multiple line items or one item per
    stock-in transaction is an implementation decision; keep the first
    version simple and document the choice.
8.  Primary evidence and user feedback must be collected separately; do
    not fabricate survey results.

------------------------------------------------------------------------

## 16. Source alignment

This PRD is derived from the supplied project synopsis, *Smart Inventory
Management System for Small-Scale Enterprises* (September 2026). It
preserves the synopsis's stated aim, target users, core functions,
boundaries, preliminary requirements, feasibility assumptions and work
plan. The recommended technology stack and detailed acceptance tests are
implementation-level elaborations, not claims made by the synopsis.

**Core principle:** Build a dependable inventory workflow first. A
polished interface without persistent data, correct stock logic, and
enforceable permissions does not satisfy this project.
