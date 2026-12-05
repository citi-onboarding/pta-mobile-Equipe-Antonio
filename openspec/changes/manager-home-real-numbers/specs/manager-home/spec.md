## Purpose

Give the sales manager reliable current commercial indicators from the portal API and make the remaining illustrative churn count unmistakable.

## ADDED Requirements

### Requirement: Portal revenue

The manager overview SHALL obtain the revenue for the last closed Monday-to-Sunday week in Recife and its preceding week from the portal API. The portal decides which week is closed (RN-17): the app SHALL show any valid Monday-to-Sunday week the portal returns, with that week's period, even when the phone's clock points to another week. It SHALL present integer cents as reais and the change as a signed percentage with one decimal place. It MUST NOT present sample revenue as real revenue.

#### Scenario: Last closed week and comparison

- **WHEN** the portal returns a closed week with 18450000 cents and the preceding week with 16113537 cents
- **THEN** the manager sees "R$ 184.500,00" and "+14,5%" for that closed week, without a sample-data label on either revenue indicator

#### Scenario: A valid week other than the phone's

- **WHEN** the phone's clock says 10/12/2026 and the portal returns the valid week 23/11/2026 to 29/11/2026
- **THEN** the manager sees that week's revenue under "Semana passada (23/11 a 29/11)", without a loading error

#### Scenario: Previous week has no positive revenue

- **WHEN** the portal reports zero or negative revenue for the preceding week
- **THEN** the manager sees that there is no preceding week to compare and no percentage

### Requirement: Portal overdue customers

The manager overview SHALL obtain the portal's overdue customer list and present the number of distinct customers and the sum of their overdue cents. Overdue amounts MAY be negative, as the ERP can send a rebate; such an amount SHALL be summed as it is and SHALL NOT turn the response into a loading error. It MUST NOT present sample overdue counts as real counts.

#### Scenario: Customers in arrears

- **WHEN** the portal returns 12 distinct overdue customers
- **THEN** the manager sees "12" customers in arrears and their overdue total in reais, without a sample-data label

#### Scenario: Negative receivable from the ERP

- **WHEN** the portal returns one customer whose only overdue receivable is -5000 cents
- **THEN** the manager sees "1" customer in arrears and "-R$ 50,00 vencidos", without a loading error

#### Scenario: No customers in arrears

- **WHEN** the portal returns an empty overdue customer list
- **THEN** the manager sees "0" and "nenhum título vencido"

### Requirement: Illustrative churn risk

The manager overview SHALL continue to show the churn-risk count as illustrative and SHALL mark it "dados de exemplo", including in its accessible description.

#### Scenario: Only risk remains illustrative

- **WHEN** real revenue and overdue responses are displayed
- **THEN** only the churn-risk indicator has the "dados de exemplo" label

### Requirement: Response integrity

The manager overview MUST reject any missing, malformed, inconsistent, or out-of-contract portal response. It SHALL display the two real indicators only after both responses pass validation for the same load; a partial success MUST NOT appear as a complete overview. A failed refresh SHALL keep the prior complete pair and its original update time, while indicating the refresh failed.

#### Scenario: Invalid monetary value

- **WHEN** a response contains a fractional cent value or an invalid date
- **THEN** no real indicator is displayed and the manager sees a retryable loading error

#### Scenario: One read fails

- **WHEN** one dashboard response succeeds and the other fails
- **THEN** neither real indicator is displayed as current data and the manager sees a retryable loading error

#### Scenario: Week not starting on Monday

- **WHEN** the portal returns a week that does not start on a Monday
- **THEN** the response is rejected and the manager sees a retryable loading error

#### Scenario: Duplicate customer

- **WHEN** the overdue list repeats the same customer identifier
- **THEN** the response is rejected rather than counting that customer twice

#### Scenario: Failed refresh after a complete load

- **WHEN** both readings were loaded and a later refresh fails or the phone loses its connection
- **THEN** the previous complete pair and its original update time remain visible with a refresh error, without presenting any partial new result

### Requirement: Loading, retry, and refresh

The manager overview SHALL show a loading message while obtaining real numbers and a clear retryable error if the portal is unavailable or times out. On Android and iOS the screen reader SHALL say the error without the manager moving to it, and SHALL say it again each time a new attempt fails. Pulling to refresh on Android or iOS, and the equivalent refresh gesture where supported on web, SHALL issue fresh requests for both real indicators. A later request SHALL take precedence over an earlier request that finishes late.

#### Scenario: Initial loading

- **WHEN** the manager opens the overview and the portal has not yet responded
- **THEN** she sees a loading message and no illustrative revenue or overdue count

#### Scenario: Retry after failure

- **WHEN** a request fails and the manager activates "Tentar de novo"
- **THEN** the app requests both readings again and shows the returned real values if both succeed

#### Scenario: Screen reader hears the error

- **WHEN** the first load fails, or a refresh fails after a complete load
- **THEN** the screen reader says "Não foi possível carregar os números" or "Não foi possível atualizar os números", once per failure, and says nothing while the app is loading

#### Scenario: Pull to refresh

- **WHEN** the manager pulls the loaded overview down to refresh
- **THEN** the app requests both readings again and shows the new values with a new update time

#### Scenario: Earlier request finishes last

- **WHEN** an earlier request finishes after a more recent refresh
- **THEN** the earlier result does not replace the newer values

### Requirement: Expired manager session

The manager overview MUST use the portal session for its requests. If the portal rejects it as expired, either on a dashboard request or when checking the saved session on opening, the app SHALL clear the saved token, return to login, and tell the manager that the session expired. A saved session rejected for another role SHALL return to login without that message, and the message SHALL disappear once the manager signs in again.

#### Scenario: Portal returns unauthorized

- **WHEN** a dashboard request returns HTTP 401 for the active manager session
- **THEN** the saved token is cleared, the manager returns to login, and "Sessão vencida. Entre novamente." is shown

#### Scenario: Saved session expired on opening

- **WHEN** the app opens with a saved token and the current-user check returns HTTP 401
- **THEN** the manager sees the login with "Sessão vencida. Entre novamente."

#### Scenario: Saved session for another role

- **WHEN** the app opens with a saved token that belongs to a user who is not a manager
- **THEN** the manager sees the login without "Sessão vencida. Entre novamente."

#### Scenario: Signing in again after expiry

- **WHEN** the session expired and the manager signs in again
- **THEN** the expired-session message is no longer shown

### Requirement: Portal-only security

The manager overview MUST request commercial numbers only from the configured portal API origin and MUST NOT contact the ERP directly. The server remains responsible for manager authorization and business calculations.

#### Scenario: Authorized portal requests

- **WHEN** the manager loads or refreshes the overview
- **THEN** both requests target the portal API with the manager's bearer token, and no ERP endpoint is contacted

## MODIFIED Requirements

### Requirement: Overview layout

Once both portal readings have loaded, the overview SHALL show its four indicators in this order: weekly revenue, comparison with the previous week, late customers, and customers at risk. It SHALL group them in two separate sections, each with its own title: "Semana passada (<first day> a <last day>)", holding the two revenue indicators of the last closed week, and "Hoje", holding the late and at-risk customers. Before a complete reading is available, it SHALL show the loading or error state and the clearly illustrative risk indicator without sample financial values. It SHALL keep all content clear of the phone's status bar and navigation area.

#### Scenario: Four indicators in order

- **WHEN** both portal readings have loaded
- **THEN** the manager sees, from top to bottom, the weekly revenue, the comparison with the previous week, the late customers, and the customers at risk

#### Scenario: The week and today in separate sections

- **WHEN** both portal readings have loaded for the week 16/11/2026 to 22/11/2026
- **THEN** the section "Semana passada (16/11 a 22/11)" holds the revenue and comparison, and the section "Hoje" below holds the late and at-risk customers

#### Scenario: Content clear of the system bars

- **WHEN** the phone reserves 47 points at the top and 34 points at the bottom for its system bars
- **THEN** the overview starts below the top area and ends above the bottom area

### Requirement: Weekly revenue indicator

After a complete portal reading, the app SHALL show the last closed week's revenue in reais with cents and its change against the previous week as a signed percentage with one decimal place.

#### Scenario: Revenue grows against the week before

- **WHEN** the last closed week revenue is 18450000 cents and the week before it had 16113537 cents
- **THEN** the revenue indicator shows "Faturamento da semana", "R$ 184.500,00" and "+14,5% vs. semana anterior"

#### Scenario: Revenue falls against the week before

- **WHEN** the last closed week revenue is 3000000 cents and the week before it had 4000000 cents
- **THEN** the revenue indicator shows "-25,0% vs. semana anterior"

#### Scenario: Revenue does not change

- **WHEN** the last closed week and the week before it both have 4000000 cents
- **THEN** the revenue indicator shows "0,0% vs. semana anterior", without a sign

#### Scenario: The week before has no revenue

- **WHEN** the week before the last closed week has 0 cents or less
- **THEN** the revenue indicator shows "sem semana anterior para comparar" and no percentage

### Requirement: Previous week comparison indicator

After a complete portal reading, the app SHALL show the percentage change and the previous week's revenue in an indicator of its own. The percentage SHALL be rounded to one decimal place, with halves rounded away from zero, so a rise and a fall of the same size show the same magnitude.

#### Scenario: Comparison with the week before

- **WHEN** the last closed week revenue is 18450000 cents and the week before it had 16113537 cents
- **THEN** the comparison indicator shows "Comparação com a semana anterior", "+14,5%" and "R$ 161.135,37 na semana anterior"

#### Scenario: Halves round away from zero

- **WHEN** the change is exactly +12.05% or exactly -12.05%
- **THEN** the comparison indicator shows "+12,1%" or "-12,1%"

#### Scenario: A change below half a tenth of a percent

- **WHEN** the change is -0.04%
- **THEN** the comparison indicator shows "0,0%", never "-0,0%"

#### Scenario: Nothing to compare

- **WHEN** the week before the last closed week has 0 cents or less
- **THEN** the comparison indicator shows "—" and "sem semana anterior para comparar"

### Requirement: Sample data and update time

Only the churn-risk indicator SHALL use fixed illustrative values, and it SHALL bear the label "dados de exemplo". The portal revenue and overdue indicators SHALL never display sample values. After a complete reading, the app SHALL show when the pair was obtained, in local time and 24-hour format, adding the day and month when that was not today. The update time SHALL change only when a new complete pair is obtained.

#### Scenario: Illustrative risk on opening

- **WHEN** the manager opens the app before the portal readings complete
- **THEN** the risk indicator shows "dados de exemplo" and no financial sample value is displayed

#### Scenario: Real financial numbers carry no sample notice

- **WHEN** both portal readings are displayed
- **THEN** the revenue, comparison and overdue indicators have no sample notice, while the risk indicator retains "dados de exemplo"

#### Scenario: Update time

- **WHEN** the numbers were obtained at 14:32
- **THEN** the app shows "atualizado às 14:32" below the indicators

#### Scenario: Early hours keep two digits

- **WHEN** the numbers were obtained at 07:05
- **THEN** the app shows "atualizado às 07:05"

#### Scenario: Numbers obtained on an earlier day

- **WHEN** today is 24/11 and the numbers were obtained on 23/11 at 14:32
- **THEN** the app shows "atualizado em 23/11 às 14:32"

#### Scenario: Update time survives a connection change

- **WHEN** a complete pair was obtained at 14:32 and the phone later loses its connection
- **THEN** the app still shows "atualizado às 14:32"

### Requirement: No-connection notice

The app SHALL announce a lost connection once and preserve any complete reading already loaded in memory, including its original update time. If the initial reading fails at the transport level without a pair in memory, the app SHALL show the saved aggregate reading when available with its dated connection notice and retry feedback, even when connectivity is reported as online or unknown. The app SHALL keep this dated view until a complete reading succeeds. Android, iOS and web use their respective connectivity reports.

#### Scenario: Phone without internet after a complete reading

- **WHEN** the phone loses connection after a complete reading
- **THEN** the app shows “Sem conexão” and “Mostrando os últimos números carregados.” as an alert and keeps the original indicators and update time

#### Scenario: Phone without internet before a complete reading

- **WHEN** the initial load fails at the transport level and no saved or in-memory pair is available
- **THEN** the app offers the existing retryable error feedback without inventing figures

#### Scenario: Network without internet on Android

- **WHEN** Android reports that a connected network cannot reach the internet
- **THEN** the app shows the connection notice with the most recent available reading

#### Scenario: Screen reader announcement

- **WHEN** connection is lost after a complete reading
- **THEN** the app announces the notice once while the connection remains lost, without requiring the manager to move focus

#### Scenario: Connection returns

- **WHEN** connectivity returns
- **THEN** the connection-only notice clears, and any dated notice attached to saved figures remains until a successful load

#### Scenario: Connection state unknown

- **WHEN** connectivity has not been determined and no transport failure has occurred
- **THEN** the app does not display a connection notice

#### Scenario: Transport failure and successful retry (T04, T06)

- **WHEN** the initial dashboard load times out or fails on the network without an in-memory pair and the manager retries successfully
- **THEN** the app first shows the saved figures and their dated notice once alongside the load error and retry action, then replaces them with the new figures and ordinary update time

#### Scenario: HTTP or response validation failure (T05)

- **WHEN** the initial dashboard load receives 401, another HTTP error or an invalid response
- **THEN** the app never introduces a saved reading because of that failure
