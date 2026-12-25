# Spec 001: Online ordering   Status: approved at G1 (Negar, 2026-12-20)
## Stories
- As a customer I want to add products to a cart so that I can order them in one purchase.
- As a shop admin I want to see orders so that I can prepare them.
## Requirements (ID, EARS statement, priority, source)
| ID | Statement | Priority | Source |
|---|---|---|---|
| REQ-001-01 | When a customer submits an order with a valid phone number, the system shall store the order and show its number. | Must | client brief |
| REQ-001-02 | If the cart is empty, then the system shall reject the order with the message "Cart is empty". | Must | client brief |
| REQ-001-03 | Where the visitor is not logged in as admin, the system shall deny access to the order list. | Must | security |
## Acceptance criteria
@REQ-001-01
Scenario: Customer places an order
  Given the cart holds product 1 at 250000 Toman
  When the customer submits name "Sara" and phone "09121234567"
  Then the order is stored and its number is shown
@REQ-001-02
Scenario: Empty cart is rejected with an error
  Given the cart is empty
  When the customer submits the order
  Then the message "Cart is empty" is shown
@REQ-001-03
Scenario: Visitor is denied the order list
  Given the visitor is not logged in
  When the visitor opens /admin
  Then access is denied
## Non-functional
LCP under 2.5 s on a mobile profile; WCAG 2.2 AA; HTTPS only; phone numbers kept 90 days.
## Out of scope
Online payment.
## Open questions
None.
