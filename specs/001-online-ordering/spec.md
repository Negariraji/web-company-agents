# Spec 001: Online ordering   Status: draft (waiting for G1)
## Stories
- As a customer I want to add products to a cart so that I can order them in one purchase.
- As a customer I want a clear message when my order cannot be accepted so that I can fix it.
- As a shop admin I want to see the orders so that I can prepare them.
## Requirements (ID, EARS statement, priority, source)
| ID | Statement | Priority | Source |
|---|---|---|---|
| REQ-001-01 | When a customer submits an order with a name and a valid phone number, the system shall store the order and show its number. | Must | client brief |
| REQ-001-02 | If the cart is empty, then the system shall reject the order with a clear error message. | Must | client brief |
| REQ-001-03 | If the phone number is not valid, then the system shall reject the order with a clear error message. | Must | client brief |
| REQ-001-04 | Where the visitor is not logged in as admin, the system shall deny access to the order list. | Must | security |
| REQ-001-05 | The system shall serve every page with a right-to-left layout and no WCAG 2.2 AA violation found by the automated check. | Must | accessibility |
## Acceptance criteria
@REQ-001-01
Scenario: Customer places an order
  Given the cart holds one product
  When the customer submits name "Sara" and phone "09121234567"
  Then the order is stored and its number is shown
@REQ-001-02
Scenario: Empty cart is rejected with an error
  Given the cart is empty
  When the customer submits the order
  Then an error message is shown and nothing is stored
@REQ-001-03
Scenario: Invalid phone number is rejected with an error
  Given the cart holds one product
  When the customer submits phone "abc"
  Then an error message is shown and nothing is stored
@REQ-001-04
Scenario: Visitor is denied the order list
  Given the visitor is not logged in
  When the visitor opens /admin
  Then access is denied
@REQ-001-05
Scenario: Home page passes the automated accessibility check
  Given the site is running
  When the home page is opened
  Then the automated check finds no violation
## Non-functional
Works on a mobile screen of 375 px; no secret is stored in the repository; the admin password is read from the environment variable ADMIN_PASSWORD only.
## Out of scope
Online payment, Torob Pay, Enamad (they need the client's own merchant accounts).
## Open questions
None.
