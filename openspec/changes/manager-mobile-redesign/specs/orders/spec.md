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

### Requirement: Orders list follows the web

The orders list SHALL open with the eyebrow “Pedidos · atualizado em” and the sample date, the description “Acompanhe os pedidos da equipe, o status de cada um e o número no ERP.” and a notice that the orders do not come from the server. The filters SHALL be a customer search, a status list with “Todos os status” and the eight portal statuses (Rascunho, Enviando, Enviado ao ERP, Erro de envio, Bloqueado por crédito, Aguardando financeiro, Aprovado, Recusado) and a seller field by code. Each order SHALL show the customer name as a link that filters by that customer, date and time, total, status, ERP number and seller, with the “Ver pedido” link.

#### Scenario: Choosing a status

- **WHEN** the person opens the status list and picks a status
- **THEN** only the orders in that status stay on the list

### Requirement: Order detail follows the web and glows by value

The order detail SHALL show the customer name, a meta line with customer code, seller and creation time, the status, the items with quantity, unit price and subtotal, the total, the customer credit and the status history. Every order total SHALL use the normal color up to R$ 6.000,00, the energy color above R$ 6.000,00, and the blue color with a glow above R$ 20.000,00.

#### Scenario: Reading a high-value order

- **WHEN** the manager opens an order whose total exceeds R$ 20.000,00
- **THEN** the total is shown in blue with a glow, and the detail lists each item with its subtotal

### Requirement: Orders list pages five at a time

The orders list SHALL show five orders per page, with the page position between the previous and next buttons, and the illustrative data SHALL hold enough orders to span three pages.

#### Scenario: Paging through the orders

- **WHEN** the manager opens the orders list without filters
- **THEN** the list shows five orders and the page position “Página 1 de 3”
