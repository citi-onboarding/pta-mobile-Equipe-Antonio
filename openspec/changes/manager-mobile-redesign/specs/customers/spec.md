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

### Requirement: Customer cards and credit sheet

Each search result SHALL be a card showing the name, status chips, code, CNPJ, city, and seller, and pressing any part of the card SHALL open the customer sheet. The sheet SHALL show the status chips, a register grid, a stacked credit bar, the credit breakdown where the limit equals open, overdue, and available amounts, and the overdue titles with due date, days late, and amount. The search SHALL match name, code, city, and CNPJ without regard to accents.

#### Scenario: Opening a customer from its card

- **WHEN** the manager presses any part of a result card
- **THEN** the sheet of that customer opens

#### Scenario: Customer with overdue titles

- **WHEN** a customer has overdue titles
- **THEN** the card and the sheet show the Títulos vencidos chip and the sheet lists each title with its days late

#### Scenario: Customer without overdue titles

- **WHEN** a customer has no overdue titles
- **THEN** no Títulos vencidos chip is shown and the sheet says there are none

### Requirement: Distinguishable credit bar

The credit bar on the customer sheet SHALL color the open segment with the warn token, the overdue segment with the bad token and the available segment with the energia token with a subtle glow, and the legend dots SHALL use the same colors. The available amount SHALL be shown in the energia color with a text glow. Amounts and labels remain the source of the information, never color alone.

#### Scenario: Open and available segments differ

- **WHEN** a customer sheet shows the credit bar
- **THEN** the open segment uses the warn token and the available segment uses the energia token
- **AND** the available amount is shown with a glow

### Requirement: Purchase rhythm and boletos section

The customer sheet SHALL offer a purchase rhythm section that lists the connected points (rhythm, boletos, and what is in the customer's favor), a six-month chart with a purchases strip (bubble size follows the amount, the latest highlighted with the days without buying) and a boletos strip (paid on time, paid late, overdue), a legend, and the cards for 12-month billing and the amount overdue today. The chart SHALL be hidden from screen readers and replaced by a text summary of the same data.

#### Scenario: Customer with overdue boletos

- **WHEN** the section is open for a customer with overdue titles
- **THEN** the boletos point shows the overdue amount, the age of the oldest title, and how many boletos were paid late

#### Scenario: Customer without overdue boletos

- **WHEN** the section is open for a customer with no overdue titles
- **THEN** the boletos point says there are no overdue boletos
