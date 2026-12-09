## Purpose

Describe the manager's orders preview and make its illustrative data explicit.

## ADDED Requirements

### Requirement: Illustrative order tracking

The manager SHALL be able to search and filter illustrative orders, page through matches and inspect items, credit and status history.

#### Scenario: Manager checks illustrative order tracking

- **WHEN** the manager selects a sample order
- **THEN** the order detail shows example items and status without sending a write

### Requirement: Board layout of the orders list

Each order SHALL be a card with an accent bar on its left edge and a text link “Ver pedido” that opens the order.

#### Scenario: Opening an order

- **WHEN** the manager presses “Ver pedido” on a card
- **THEN** the order detail opens
