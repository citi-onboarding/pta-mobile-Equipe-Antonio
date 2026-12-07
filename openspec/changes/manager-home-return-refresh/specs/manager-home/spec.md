## ADDED Requirements

### Requirement: Refresh on return to the app

When the app returns to the foreground on the overview, the app SHALL draw the overview again, so the update time says the day and month whenever the numbers on display were not obtained today. Redrawing SHALL NOT change the moment the update time refers to, only how it is written; that moment still changes only when a new complete pair is obtained. When the phone reports a connection at that moment, the app SHALL read both portal numbers again, as a pull to refresh does; when the phone reports no connection, or the connection state is not known yet, the app SHALL read nothing and SHALL keep the numbers on display with their original update time. A return while a reading of the numbers is still in progress SHALL NOT start another reading. A reading started on return that fails SHALL keep the numbers and update time already on display. When any reading of the numbers finishes, with success or failure, the update time SHALL be written against the day on which it finished. Going to the background SHALL NOT read anything. An expired session found on return SHALL take the manager to the sign-in screen, as it does anywhere else in the app. A reading on return SHALL store on the device only what a pull to refresh stores.

#### Scenario: The day changes while the app is in the background

- **WHEN** the numbers were obtained on 23/11 at 23:50 and the manager returns to the app on 24/11 at 09:00 with a connection
- **THEN** while the new reading is in progress the app shows "atualizado em 23/11 às 23:50", it reads both portal numbers again, and when the reading completes it shows the new numbers and "atualizado às 09:00"

#### Scenario: Returning without a connection

- **WHEN** the numbers were obtained on 04/12 at 18:40 and the manager returns to the app on 05/12 at 09:00 without a connection
- **THEN** the app keeps the same numbers, shows "atualizado em 04/12 às 18:40" and the "Sem conexão" notice, and reads nothing from the portal

#### Scenario: Connection state unknown on return

- **WHEN** the manager returns to the app while the connection state has not been determined
- **THEN** the app reads nothing from the portal and keeps the numbers on display

#### Scenario: Two returns in quick succession

- **WHEN** the app returns to the foreground twice within one second and the first reading has not finished
- **THEN** only one reading of the two portal numbers reaches the portal

#### Scenario: Returning on the same day

- **WHEN** the manager returns to the app on the day the numbers were obtained, with a connection
- **THEN** the app reads both portal numbers again and shows the new numbers with the time of the new reading

#### Scenario: The reading on return fails

- **WHEN** the reading started on return fails
- **THEN** the app keeps the numbers and the update time already on display and shows that the numbers could not be updated

#### Scenario: A manual update fails after midnight

- **WHEN** the numbers were obtained on 04/12 at 23:50, the app stays in the foreground, and the manager pulls to refresh on 05/12 at 00:05 and the reading fails
- **THEN** the app keeps the same numbers and shows "atualizado em 04/12 às 23:50"

#### Scenario: Saved numbers on display and the connection is back

- **WHEN** the overview shows the saved numbers of an earlier reading and the manager returns to the app with a connection
- **THEN** the app reads both portal numbers again and replaces the saved numbers with the new ones

#### Scenario: Going to the background

- **WHEN** the app goes to the background
- **THEN** it reads nothing from the portal

#### Scenario: Expired session on return

- **WHEN** the manager returns to the app and the portal answers that the session is no longer valid
- **THEN** the app shows the sign-in screen, erases the session token and shows no numbers

#### Scenario: Nothing new stored on the device

- **WHEN** a reading started on return completes
- **THEN** the device stores only the last complete reading of the aggregate numbers that a pull to refresh would store, and nothing else
