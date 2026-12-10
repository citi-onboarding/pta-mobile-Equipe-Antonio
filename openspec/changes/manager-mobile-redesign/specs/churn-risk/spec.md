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
- **THEN** one line reads the total, “8 alto · 6 médio”, the calculation date and “por regra provisória”

#### Scenario: Grouping by seller

- **WHEN** the example list opens
- **THEN** each seller appears once as a heading, with “1 cliente fora do ritmo” or the count, and that seller's customers with their band and reason

#### Scenario: Message to the seller

- **WHEN** the manager presses “Falar com” a seller
- **THEN** the message is shown with “Demonstração: nada é enviado.” and a second press closes it

### Requirement: Revenue blocks and seller filter on the example list

While the list shows example records, it SHALL sort the customers from the highest to the lowest revenue in the last 12 months and SHALL show, above the filters, the revenue already forwarded to the sellers out of the total, with one block per customer as wide as its revenue. A high-risk block SHALL be light blue with a glow and a medium-risk block muted blue; a block SHALL carry a bolt once the manager has opened the message to that customer's seller. A legend SHALL explain the blocks, and the bar SHALL be read aloud as a count by band, never by color alone. The seller SHALL be chosen in a select, “Todos os vendedores” by default, and a counter SHALL say how many customers the filters leave. Each band chip SHALL read “Risco alto” or “Risco médio”.

#### Scenario: Revenue blocks

- **WHEN** the example list opens
- **THEN** the panel reads “R$ 0,00 de R$ 1.405.511,83 faturados em 12 meses já encaminhados aos vendedores”, with 8 high and 6 medium blocks and the legend

#### Scenario: Forwarding raises the figure

- **WHEN** the manager presses “Falar com Rodrigo sobre os 4”
- **THEN** the forwarded amount grows by those customers' revenue and their blocks carry a bolt

#### Scenario: Seller filter

- **WHEN** the manager chooses a seller in the select
- **THEN** the counter and the list show only that seller's customers
