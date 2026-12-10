## Purpose

Describe the manager's contracts preview and make its illustrative data explicit.

## ADDED Requirements

### Requirement: Illustrative contract notices

The manager SHALL see example supply contracts ordered by ascending notice deadline, under a notice that states the contracts are invented and the real list is not connected yet. The header SHALL show the reference date of the situation as dd/mm/yyyy.

#### Scenario: Manager checks illustrative contract notices

- **WHEN** the contracts open
- **THEN** the header shows the reference date, the notice says the contracts are invented, and the example contracts follow the notice deadline in ascending order, with no filters

### Requirement: Contract situation

The situation of an example contract SHALL be derived, for the demonstration only, from the reference date: "Vencido" when the end date is before it; otherwise "Prazo de aviso vencido" when the notice deadline is before it; otherwise "Avisar até <deadline>" when the deadline is at most 30 days away; otherwise "Em dia". This derivation is not the business rule: real contracts SHALL show the `situation` that the portal's `GET /contracts` returns ready (RN-11, owned by the back, including the automatic renewal), and the app SHALL NOT recompute it. A situation SHALL always show an icon and text, never color alone.

#### Scenario: Deriving the situation of an example contract

- **WHEN** an example contract has an end date after the reference date and a notice deadline within 30 days
- **THEN** its chip reads "Avisar até" with the deadline date

#### Scenario: Real contracts

- **WHEN** the board reads the portal's contracts
- **THEN** each contract shows the situation the portal returns, and no situation is computed in the app

### Requirement: Board layout of the contracts list

The list SHALL open with four non-interactive summary cards (notice overdue, notice within 30 days, on track, expired), each with a status pill and the count. Each contract card SHALL show its name, number, end date, notice deadline and situation chip, and mark an active addendum with an "Ativo" chip next to the number.

#### Scenario: Reading the contracts

- **WHEN** the contracts open
- **THEN** four cards show the counts and each contract card follows the notice order, with "Ativo" on an active addendum
