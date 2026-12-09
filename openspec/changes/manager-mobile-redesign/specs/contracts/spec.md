## Purpose

Describe the manager's contracts preview and make its illustrative data explicit.

## ADDED Requirements

### Requirement: Illustrative contract notices

The manager SHALL be able to filter example supply contracts by status and view their deadlines in ascending order.

#### Scenario: Manager checks illustrative contract notices

- **WHEN** the manager chooses a status
- **THEN** only matching example contracts are displayed by notice deadline

### Requirement: Board layout of the contracts list

The list SHALL open with four counters (all, notice soon, in force, ended), list the contracts by the notice deadline, and mark an amendment with its own chip.

#### Scenario: Reading the contracts

- **WHEN** the contracts open
- **THEN** four counters show the totals and the cards follow the order of the notice deadline, with “Aditivo” on an amendment
