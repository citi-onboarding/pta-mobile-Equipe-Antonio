## ADDED Requirements

### Requirement: Filter and inspect illustrative risk

The manager SHALL be able to filter by band, see the customers grouped by seller, inspect an illustrative customer, and clear filters. Filtering SHALL preserve the validation and eligibility rules and SHALL NOT change or delete records.

#### Scenario: Manager checks filter and inspect illustrative risk

- **WHEN** a manager chooses a band and opens an illustrative row
- **THEN** the list limits results to the band and the record detail is identified as Dados de exemplo

### Requirement: Board layout of the at-risk list

The list SHALL use this board layout for both portal and example records. It SHALL summarize them in one line with the total and the high and medium counts, taken from the portal summary when there is one; for example records it SHALL also say the calculation date and that the rule is provisional. It SHALL choose the risk band in one segmented control and SHALL group the customers by seller, each group saying how many customers are off rhythm, or list them all in one flat list when asked. Each seller group SHALL offer to talk to the seller about those customers, showing the message and saying that nothing is sent. Each customer row of example records SHALL open the customer's record; a portal row has no record to open yet and is not pressable. The loading, error and offline states, the portal calculation date and the provisional-rule notice are kept, and “dados de exemplo” appears only for example records.

#### Scenario: Summary line

- **WHEN** the example list opens
- **THEN** one line reads the total, “8 alto · 6 médio”, the calculation date and “por regra provisória”

#### Scenario: Portal records

- **WHEN** the list opens with portal records
- **THEN** the same board shows them grouped by seller, with the summary counts, without “dados de exemplo” and with non-pressable rows

#### Scenario: Grouping by seller

- **WHEN** the example list opens
- **THEN** each seller appears once as a heading, with “1 cliente fora do ritmo” or the count, and that seller's customers with their band and reason

#### Scenario: Message to the seller

- **WHEN** the manager presses “Falar com” a seller
- **THEN** the message is shown with “Demonstração: nada é enviado.” and a second press closes it

### Requirement: Revenue blocks and customer counter

When the records carry their 12-month revenue, the list SHALL sort the customers from the highest to the lowest revenue in the last 12 months and SHALL show, above the filters, the revenue already forwarded to the sellers out of the total, with one block per customer as wide as its revenue. A high-risk block SHALL be light blue with a glow and a medium-risk block muted blue; a block SHALL carry a bolt once the manager has opened the message to that customer's seller. A legend SHALL explain the blocks, and the bar SHALL be read aloud as a count by band, never by color alone. The list SHALL NOT offer a seller select, because the grouping by seller already splits the customers per seller, and a counter SHALL say how many customers the band filter leaves. Each band chip SHALL read “Risco alto” or “Risco médio”.

#### Scenario: No revenue

- **WHEN** the records carry no revenue
- **THEN** the revenue panel is not shown and the order of the source is kept

#### Scenario: Revenue blocks

- **WHEN** the example list opens
- **THEN** the panel reads “R$ 0,00 de R$ 1.405.511,83 faturados em 12 meses já encaminhados aos vendedores”, with 8 high and 6 medium blocks and the legend

#### Scenario: Forwarding raises the figure

- **WHEN** the manager presses “Falar com Caetano sobre os 4”
- **THEN** the forwarded amount grows by those customers' revenue and their blocks carry a bolt

#### Scenario: No seller select

- **WHEN** the list opens
- **THEN** no seller select is shown, the counter reads the customers the band filter leaves and the grouping by seller splits them

### Requirement: Review dialog for the message to a seller

Pressing “Falar com” a seller SHALL open a modal dialog titled “Mensagem para” and the seller's first name, with “Revise o texto antes de enviar”, an editable text area holding a ready message that lists the seller's customers with their reason and is signed with the manager's first name when the session carries one and “Gerência” otherwise (the portal session carries no personal name today, so the app signs “Gerência”), and a note that the app neither sends nor keeps anything and that the forwarded mark lasts only while the list is open. “Abrir no WhatsApp” SHALL open `https://wa.me/?text=` with the edited text, without a number, and SHALL mark the seller's customers as forwarded in the open list only; the mark is not recorded anywhere and is set when WhatsApp opens, not when the message is sent. Where the platform has a clipboard API, “Copiar texto” SHALL copy the text and say “Texto copiado.”. On a phone, where the system share sheet stands in and does not tell whether anything was sent, the button SHALL read “Compartilhar texto” and the notice SHALL be “Escolha onde colar ou enviar.”, claiming neither a copy nor a share. “Cancelar” and the back gesture SHALL close the dialog without forwarding anything. The dialog SHALL take focus when it opens, be announced as modal, and use only design tokens in the light and dark themes.

#### Scenario: Open in WhatsApp

- **WHEN** the manager edits the text and presses “Abrir no WhatsApp”
- **THEN** WhatsApp opens with the edited text, the dialog closes and the forwarded amount grows by those customers' revenue

#### Scenario: Copy the text

- **WHEN** the manager presses “Copiar texto” where there is a clipboard
- **THEN** the text is copied and “Texto copiado.” is shown

#### Scenario: Offer the text on a phone

- **WHEN** the manager presses “Compartilhar texto” on a phone
- **THEN** the share sheet opens with the text and “Escolha onde colar ou enviar.” is shown, even when Android reports the sheet as shared

#### Scenario: Cancel

- **WHEN** the manager presses “Cancelar”
- **THEN** the dialog closes and no customer is marked as forwarded
