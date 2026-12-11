## ADDED Requirements

### Requirement: Presentation of live overview and illustrative context

The overview SHALL distinguish the validated revenue, overdue and contract readings from illustrative pacing and historical chart; the weekly agenda is illustrative only beside example figures. The app SHALL keep the original date and offline restrictions when the real reading cannot be updated.

#### Scenario: Manager checks presentation of live overview and illustrative context

- **WHEN** a validated pair is available and illustrative context is shown
- **THEN** the real readings and original retrieval time are shown and the illustrative blocks are labeled Dados de exemplo

### Requirement: Board layout of the overview summary

The overview SHALL open with today's weekday and date and a greeting for the time of day, without a personal name. It SHALL present the last closed week's revenue and its comparison with the week before together, in one summary, replacing the separate comparison indicator. The comparison SHALL keep the existing rounding and no-comparison rules and SHALL say in words whether revenue is above or below the week before, with the previous amount; a change that rounds to zero SHALL be described as a difference, neither above nor below. Late and at-risk customers SHALL be presented side by side, each offering “Ver lista” only where a list exists. Portal figures, offline restrictions and update times SHALL keep their existing behavior.

#### Scenario: Opening the overview

- **WHEN** the manager opens the overview on Monday, 7 December in the morning
- **THEN** it reads “Segunda, 7 de dezembro” and “Bom dia”, with no personal name

#### Scenario: Greeting later in the day

- **WHEN** the manager opens the overview in the afternoon or in the evening
- **THEN** it greets with “Boa tarde” or “Boa noite”

#### Scenario: Revenue below the week before

- **WHEN** the week's revenue is lower than the previous week's positive revenue
- **THEN** one summary shows the amount, the percentage “abaixo da semana anterior” and the previous amount

#### Scenario: Revenue above the week before

- **WHEN** the week's revenue is higher than the previous week's positive revenue
- **THEN** the same summary shows the percentage “acima da semana anterior” and the previous amount

#### Scenario: Late and at-risk customers

- **WHEN** a validated reading is shown
- **THEN** late customers show their count and overdue amount, at-risk customers keep their example mark, and “Ver lista” under at-risk customers opens that list

#### Scenario: Opening the overdue list from the summary

- **WHEN** the manager presses “Ver lista” under late customers and the reading has overdue details
- **THEN** the “Clientes em atraso” box opens with the overdue customers listed

#### Scenario: No overdue list to open

- **WHEN** only retained figures are shown, or no customer is late
- **THEN** the late customers figure offers no “Ver lista”

### Requirement: Revenue history in the summary

The revenue summary SHALL include the history of the last 13 weeks, replacing the separate pacing panel. While no reading supplies that history, the 13 amounts and the normal range SHALL be fixed example values, labeled “Dados de exemplo”, the history SHALL appear only beside example figures, and the app SHALL NOT state whether the real revenue is inside or outside that range. A validated reading and retained figures SHALL show no history until the back serves past weeks, so that no example bar or amount stands beside real revenue. The history SHALL mark the normal range, tell apart weeks below, within and above it and the last closed week, name each in a legend, and offer a text alternative. Its first date SHALL be the start of the week twelve weeks before the last closed week.

#### Scenario: History inside the revenue summary of the example

- **WHEN** example figures for the week starting on 30 November are shown
- **THEN** the revenue summary shows 13 bars labeled “Dados de exemplo”, from “07/09” to “semana passada”, with “últimas 13 semanas”

#### Scenario: No example history beside a validated reading

- **WHEN** a validated reading is shown
- **THEN** no history, range or legend appears, and the revenue figure is the validated one

#### Scenario: Reading the normal range

- **WHEN** the history is shown
- **THEN** the legend reads “Abaixo da faixa”, “Na faixa normal”, “Acima da faixa” and “Semana passada”, and a sentence gives the example limits as the middle half of the previous 12 weeks, with no verdict about the real revenue

#### Scenario: History for a screen reader

- **WHEN** a screen reader reaches the history
- **THEN** it hears that the chart is an example and how many of the 12 previous weeks are below, within and above the range

#### Scenario: Retained figures

- **WHEN** only retained figures are shown
- **THEN** no history, range or legend appears

### Requirement: Weekly agenda on the overview

Beside a validated reading, the weekly agenda SHALL hold the same subjects, in the same order, that the web portal shows the manager. It SHALL be built from the portal's contracts and overdue customers, with one subject per customer code. A contract SHALL count only when its notice deadline has passed or is near, as the portal's situation says; a customer with several such contracts SHALL keep the most urgent one, a passed deadline before a near one and then the earlier deadline. An overdue customer SHALL count with its overdue total, its longest delay and its number of overdue receivables, and SHALL name the seller. Subjects SHALL be ordered by group: a passed notice deadline, then two signals, then a near notice deadline, then overdue only; inside a group by the longest delay, then the earlier notice deadline, then the company name and the customer code. Only the five most urgent SHALL be listed, saying how many there are in all when there are more.

Each subject SHALL show each signal in words (“Prazo de aviso vencido”, “Avisar até DD/MM/AAAA”, “Em atraso”), with “N sinais ligados” when there are two, the customer, the seller when known, and one sentence per signal: the notice deadline and the contract end, or the overdue total with the oldest delay and the count of overdue receivables. Nothing about this agenda SHALL say it is an example.

The manager SHALL be able to mark a listed subject as handled and undo it, see how many of the listed ones were handled, read why they are in that order, and, when the seller is known, preview a message for the seller that names only the company and the subjects, with no amount, contract or receivable number. Nothing SHALL be sent or stored: the marks last only while the overview stays open. The greeting SHALL be followed by how many subjects are still open, counting every subject, listed or not, minus the handled ones; with no subject at all nothing SHALL follow it. Once every listed subject is handled, the agenda SHALL say so; it SHALL say “Pauta em dia” only when no subject is left open, and with subjects beyond the listed ones it SHALL say only “Você tratou os 5 assuntos listados.”

When the contracts cannot be read, the rest of the overview SHALL stay on screen; the agenda SHALL say “Não foi possível montar as pautas.” and offer “Tentar de novo”, which reads the overview again, and nothing SHALL follow the greeting. With no subject, the agenda SHALL say “Nenhum assunto pede a sua atenção agora.”

Beside example figures the agenda SHALL keep the fixed example subjects, labeled “Dados de exemplo”, the count under the greeting saying they are examples, and the message preview saying it is a demonstration. Retained figures SHALL show neither the agenda nor that count.

#### Scenario: Reading the agenda from the portal

- **WHEN** a validated reading has a contract whose notice deadline passed, a customer with a near notice deadline who is also overdue, and two overdue customers
- **THEN** the agenda lists the passed deadline first, the customer with two signals second, then the overdue customers by the longest delay, under “0 de 4 tratados”, the greeting is followed by “4 assuntos pedem a sua atenção.”, and no “Dados de exemplo” appears

#### Scenario: More subjects than are listed

- **WHEN** the portal readings give seven subjects
- **THEN** the agenda lists the five most urgent, says “Os 5 mais urgentes de 7 assuntos.”, and the greeting is followed by “7 assuntos pedem a sua atenção.”

#### Scenario: Handling every listed subject with more left

- **WHEN** the portal readings give seven subjects and the manager handles the five listed
- **THEN** the agenda says “Você tratou os 5 assuntos listados.” without “Pauta em dia”, and the greeting is followed by “2 assuntos pedem a sua atenção.”

#### Scenario: Handling every subject

- **WHEN** the portal readings give four subjects and the manager handles all of them
- **THEN** the agenda says “Pauta em dia” and “Você tratou os 4 assuntos listados.”, and nothing follows the greeting

#### Scenario: Contracts that cannot be read

- **WHEN** the revenue and overdue readings succeed and the contracts reading fails
- **THEN** the figures stay on screen, the agenda says “Não foi possível montar as pautas.” with “Tentar de novo”, nothing follows the greeting, and pressing it shows “Carregando pautas…” instead of the failure while it reads again, then lists the subjects

#### Scenario: No subject

- **WHEN** no contract has a passed or near notice deadline and no customer is overdue
- **THEN** the agenda says “Nenhum assunto pede a sua atenção agora.” and nothing follows the greeting

#### Scenario: Message to the seller

- **WHEN** the manager presses “Falar com” the seller of a customer with a near notice deadline who is also overdue
- **THEN** the message names the company and both subjects, without amounts or numbers, can be closed, and the subject stays pending

#### Scenario: Handling and undoing a subject

- **WHEN** the manager presses “Já tratei” and then “Desfazer”
- **THEN** the subject first reads “Marcado como tratado” with the time and the counts drop by one, and then returns to pending

#### Scenario: Example agenda

- **WHEN** example figures are shown
- **THEN** the greeting is followed by “3 assuntos de exemplo pedem a sua atenção.”, the agenda is labeled “Dados de exemplo”, the message preview says “Demonstração: nada é enviado.”, and handling all three makes the agenda and the line under the greeting say “Pauta em dia”

#### Scenario: Why this order

- **WHEN** the manager presses “Por que nesta ordem?”
- **THEN** the ordering rule is explained

#### Scenario: Retained figures

- **WHEN** only retained figures are shown
- **THEN** there is no agenda and no count under the greeting

### Requirement: Sales analysis of the closed week

The sales analysis SHALL show the portal's revenue of the closed week by seller and by state at the same time, each ordered from the largest amount, with each row's amount, its signed change from the week before by the existing rounding rules, and bars comparing the two weeks. A row with nothing to compare SHALL say so. The manager SHALL be able to choose one seller or one state, never both, because the portal does not supply their combination; the choice SHALL show that total with its comparison and hide the other grouping, saying why, and SHALL be clearable. Revenue of the week that no seller row carries SHALL be stated. Nothing in this block SHALL be example data. Retained figures SHALL show no analysis.

#### Scenario: Both groupings

- **WHEN** a validated reading has sellers and states
- **THEN** “Por vendedor” and “Por estado” are listed together, largest first, each row with its amount and signed change

#### Scenario: Nothing to compare

- **WHEN** a seller or state had no positive revenue the week before
- **THEN** its row reads “sem comparação” instead of a percentage

#### Scenario: Choosing a seller

- **WHEN** the manager chooses a seller
- **THEN** that seller's amount and comparison head the analysis, only that row is listed, and the state grouping is replaced by an explanation that the combination is not available

#### Scenario: Choosing a state after a seller

- **WHEN** a seller is chosen and the manager then chooses a state
- **THEN** only the state is applied

#### Scenario: Clearing the choice

- **WHEN** the manager presses “Limpar filtro”
- **THEN** both groupings return in full

#### Scenario: Revenue outside the seller rows

- **WHEN** the seller rows add up to less than the week's revenue
- **THEN** the missing amount is stated as not appearing under any seller

#### Scenario: No breakdown to show

- **WHEN** the reading has no seller or state rows
- **THEN** the analysis says there is no breakdown in this reading

### Requirement: Week details as boxes

Below the summary, a section titled “Detalhes da semana” SHALL present “Pautas da semana”, “Análise de vendas” and “Clientes em atraso” as boxes side by side, one swipe apart, with a position indicator naming each box that also moves to it. A closed box SHALL preview its content and offer “Ver tudo”; its actions and filters SHALL be available only once it is open. An open box SHALL cover the screen, scroll its whole content and be closable, including by the device's back action. Handled marks and the chosen filter SHALL survive closing a box while the overview stays open. The requirements for the agenda and the sales analysis apply to the open boxes. Retained figures SHALL show no section.

#### Scenario: Closed boxes

- **WHEN** a validated reading is shown
- **THEN** “Detalhes da semana” holds the three boxes in that order, each with “Ver tudo”, and none offers its actions or filters

#### Scenario: Opening and closing a box

- **WHEN** the manager presses “Ver tudo” on a box and then closes it
- **THEN** the whole content with its actions is shown, and then the closed boxes return

#### Scenario: Keeping what was done

- **WHEN** the manager handles a subject, closes the box and opens it again
- **THEN** the subject is still marked as handled

#### Scenario: Position indicator

- **WHEN** the manager presses the indicator named for a box, or swipes to it
- **THEN** that box is in view and its indicator is marked as current

#### Scenario: Retained figures

- **WHEN** only retained figures are shown
- **THEN** there is no “Detalhes da semana” section

### Requirement: Overdue customers box

The “Clientes em atraso” box SHALL show, from the portal's reading, the count of late customers and the overdue amount, and how that amount splits by the age of each overdue title: “até 30 dias”, “31 a 60 dias”, “61 a 90 dias” and “mais de 90 dias”, with each range's amount in words. Any part of the overdue amount that no title carries SHALL be stated. It SHALL list each late customer with seller, state, overdue amount, longest delay and titles, replacing the separate “Detalhes dos atrasos” panel and its show and hide button. The late customers figure of the summary SHALL include the same split as a bar. Nothing in the box SHALL be example data.

#### Scenario: Splitting the overdue amount by age

- **WHEN** the reading has overdue titles 10, 30, 31, 90 and 91 days late
- **THEN** the first two add to “até 30 dias” and each of the others to its own range

#### Scenario: Listing late customers

- **WHEN** the manager opens the box
- **THEN** each late customer is listed with seller, state, overdue amount, longest delay and the number, due date and amount of each title

#### Scenario: Amount outside the titles

- **WHEN** the titles add up to less than the overdue amount
- **THEN** the missing amount is stated as not belonging to any range

#### Scenario: No late customer

- **WHEN** no customer is late
- **THEN** the box says there is no overdue title in this reading and shows no ranges

### Requirement: Board details of the revenue and today summaries

The revenue summary SHALL mark the direction of its comparison with an arrow that only repeats the sentence, and SHALL show no arrow when the change rounds to zero or there is nothing to compare. A live reading SHALL offer “Resumo da semana”, which previews a message for the board with the week's dates, revenue, comparison and late customers, and says that nothing is sent. Retained figures SHALL NOT offer it. The at-risk indicator SHALL draw one dot per customer, high risk first, as a picture beside the counts written in words. The update time SHALL sit beside a button that fetches the numbers again, shown as busy while it runs.

#### Scenario: Arrow beside the comparison

- **WHEN** revenue is above or below the week before
- **THEN** an arrow up or down precedes the comparison sentence and is hidden from a screen reader

#### Scenario: Summary for the board

- **WHEN** the manager presses “Resumo da semana” on a live reading
- **THEN** a message with the week's dates, revenue, comparison and late customers is shown with a “Copiar resumo” button and “O app não envia nada: copie e cole onde quiser.”, and can be closed

#### Scenario: Dots of the at-risk customers

- **WHEN** three customers are at high risk and two at medium risk
- **THEN** five dots are drawn, the three high-risk ones first, and the counts are still written in words

#### Scenario: Refreshing from the update line

- **WHEN** the manager presses “Atualizar números” beside the update time
- **THEN** the numbers are fetched again and the button is busy meanwhile

### Requirement: Entering and leaving motion

Every page SHALL fade in as it opens, and bars that show a share SHALL be drawn from their left edge. A bottom sheet SHALL grow up from its bottom edge when it opens and shrink back before the screen is told it closed, in about a quarter of a second. With reduced motion pages, bars and sheets SHALL appear and close at once.

#### Scenario: Closing a sheet

- **WHEN** the person presses “Fechar” on a bottom sheet
- **THEN** the sheet shrinks back and only then does the screen return to the overview

#### Scenario: Reduced motion

- **WHEN** reduced motion is on and a sheet opens or closes
- **THEN** it appears and closes with no movement

### Requirement: Press feedback

A pressed button SHALL show an inset ring in its foreground color and leave its label color unchanged; the ring SHALL appear and fade over about a fifth of a second. With reduced motion, or when the button is disabled or loading, no ring SHALL be drawn.

#### Scenario: Pressing a button

- **WHEN** a button is pressed without reduced motion
- **THEN** an inset ring appears and fades away when the press ends

### Requirement: Weeks of the revenue chart can be chosen

Each of the 13 bars of the revenue chart SHALL be a button named by its week and amount. The chosen week SHALL show in the “Semana escolhida” color with the bolt and its amount in thousands above the bar, and the chart caption SHALL name it. Choosing a week SHALL change the section title to that week's dates, the revenue figure and the comparison with the week before it, all above the chart. The last bar is the closed week and SHALL show its figures; any other bar is an example week, marked as example data, and the first example week SHALL say it has no week before it to compare.

#### Scenario: Choosing a week

- **WHEN** the person presses the bar of an example week
- **THEN** the title, figure and comparison above the chart show that week against the one before it

#### Scenario: Returning to the closed week

- **WHEN** the person presses the last bar
- **THEN** the title and figures are the closed week's real ones

### Requirement: Menu drawer follows the web sidebar

The menu drawer SHALL use the same icons as the web sidebar for the destinations it shares, mark the current destination with the accent edge and a stronger icon and label, offer the three appearances as icon-only buttons that keep their names for assistive technology, and show the account with its initial in a circle. The visible “TEMA” caption SHALL be dropped, with the group still named “Tema” for assistive technology. The menu SHALL list only the destinations that read the portal, “Painel” and “Clientes em risco”. The example boards (orders, customers, triage and contracts) SHALL stay out of the menu until each one reads its API; opened by their address, they SHALL show “Simulação” in the header, and a screen that reads the portal SHALL NOT.

#### Scenario: Opening the menu

- **WHEN** the menu opens
- **THEN** it lists only “Painel” and “Clientes em risco”, each destination shows the web's icon and the current one is highlighted with the accent edge

#### Scenario: An example board opened by its address

- **WHEN** the manager opens the orders, customers, triage or contracts address
- **THEN** the header shows “Simulação”, while the overview and the at-risk list read from the portal do not

### Requirement: Seller and state filters narrow each other

When the portal sends each seller's revenue by state, the seller and state filters of the sales analysis SHALL work together. A seller alone SHALL show that seller's total and the seller's revenue in every state. A state alone SHALL show that state's total and the revenue of every seller in it. Both together SHALL show only that seller in only that state. Each filter SHALL offer only the options that still sell together with the other one. The figure above the groupings SHALL name the cut, such as “Teresa · todos os estados”. When the portal does not send the crossing, the filters SHALL stay apart and say so.

#### Scenario: A seller across the states

- **WHEN** a seller is chosen with no state
- **THEN** the analysis shows the seller's total and the seller's revenue in each state

#### Scenario: A seller in one state

- **WHEN** a seller and a state are both chosen
- **THEN** only that seller's revenue in that state is shown

### Requirement: Copying the week summary

On a live reading, the "Copiar resumo" button SHALL sit inside the "Resumo da semana para a diretoria" sheet, not on the revenue card, and SHALL copy exactly the text the sheet shows. Without that sheet (example or retained figures), the revenue summary of the chosen week SHALL offer the button itself and copy a Portuguese text ready to paste: the week, the revenue, the comparison with the week before, and up to five sellers and five states by revenue when the portal sends them, starting with "Dados de exemplo ·" for example data. The button SHALL have a touch area of at least 44 px. Where the platform has no clipboard API, the system share sheet SHALL stand in: the button SHALL read "Compartilhar resumo" and the notice SHALL be "Escolha onde colar ou enviar o resumo.", because the sheet does not tell whether anything was sent. A confirmation "Resumo copiado." SHALL be announced politely and SHALL disappear by itself or when another week is chosen.

#### Scenario: Copying the closed week

- **WHEN** the person opens "Resumo da semana" and presses "Copiar resumo" inside it
- **THEN** the text shown in the sheet is copied and "Resumo copiado." is announced

#### Scenario: Choosing another week

- **WHEN** the confirmation is showing and the person presses another week's bar
- **THEN** the confirmation is removed
