## ADDED Requirements

### Requirement: Filter and inspect illustrative risk

The manager SHALL be able to filter by band and seller, inspect an illustrative customer, and clear filters. Filtering SHALL preserve the validation and eligibility rules and SHALL NOT change or delete records.

#### Scenario: Manager checks filter and inspect illustrative risk

- **WHEN** a manager chooses a band and opens an illustrative row
- **THEN** the list limits results to the band and the record detail is identified as Dados de exemplo

### Requirement: Board layout of the example at-risk list

While the list shows example records, it SHALL summarize them in one line with the total, the high and medium counts, the calculation date and that the rule is provisional. It SHALL choose the risk band in one segmented control and SHALL group the customers by seller, each group saying how many customers are off rhythm, or list them all in one flat list when asked. Each seller group SHALL offer to talk to the seller about those customers, showing the message and saying that nothing is sent. Each customer row SHALL open the customer's record. Real records keep the flat list.

#### Scenario: Summary line

- **WHEN** the example list opens
- **THEN** one line reads the total, “3 alto · 2 médio”, the calculation date and “por regra provisória”

#### Scenario: Grouping by seller

- **WHEN** the example list opens
- **THEN** each seller appears once as a heading, with “1 cliente fora do ritmo” or the count, and that seller's customers with their band and reason

#### Scenario: Message to the seller

- **WHEN** the manager presses “Falar com” a seller
- **THEN** the message is shown with “Demonstração: nada é enviado.” and a second press closes it
