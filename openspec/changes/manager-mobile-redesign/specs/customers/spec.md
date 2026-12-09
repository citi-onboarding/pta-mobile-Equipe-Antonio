## Purpose

Describe the manager's customers preview and make its illustrative data explicit.

## ADDED Requirements

### Requirement: Illustrative customer lookup

The manager SHALL be able to search illustrative customers and inspect a labeled record with account, credit, and overdue details.

#### Scenario: Manager checks illustrative customer lookup

- **WHEN** the manager searches for an example and selects it
- **THEN** the matching customer details and a Dados de exemplo notice are shown

### Requirement: Board layout of the customer search

The search SHALL show the register eyebrow with the situation date and a hint to type at least two letters, list results only from two characters, and offer words to try that fill the search when pressed.

#### Scenario: Searching with fewer than two characters

- **WHEN** the field has fewer than two characters
- **THEN** no customer is listed and the hint is shown

#### Scenario: Trying a word

- **WHEN** the manager presses a word under “Experimente:”
- **THEN** the field holds the word and the matching customers are listed
