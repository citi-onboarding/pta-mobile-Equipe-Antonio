## Purpose

Lets the sales manager see which customers are at risk, including the ones that no seller looks after at the moment.

## ADDED Requirements

### Requirement: Customer without a seller is shown as such

A row of a customer without a seller SHALL show "Sem vendedor" and SHALL be announced as "Sem vendedor". It SHALL NOT show "Carteira de Sem vendedor" nor announce "carteira de Sem vendedor". This is an exception to the "Risk record" requirement of the `churn-risk` change, whose row shows "Carteira de <name>", and to the "Layout and accessibility" requirement of the `churn-risk` and `churn-risk-record-validation` changes, where the seller is announced as the customer's portfolio.

#### Scenario: Flat list

- **WHEN** the manager lists all customers in one list and one has no seller
- **THEN** its row shows "Sem vendedor" and is announced with "Sem vendedor", never with "Carteira de Sem vendedor"

### Requirement: No message for the group without a seller

Customers without a seller SHALL be grouped under the heading "Sem vendedor", and that group SHALL NOT offer to talk to a seller. This is an exception to the "Board layout of the at-risk list" requirement of the `manager-mobile-redesign` change, where each seller group offers to talk to the seller. Groups of real sellers keep that offer.

#### Scenario: Group without a seller beside a real one

- **WHEN** the list holds a customer without a seller and a customer of "Bianca Moura"
- **THEN** the "Sem vendedor" group shows its heading and customer with no "Falar com" button, and the "Bianca Moura" group offers "Falar com Bianca sobre o cliente"
