## MODIFIED Requirements

### Requirement: Device appearance

The app SHALL offer “Sistema”, “Claro”, and “Escuro” to the authenticated manager. “Escuro” SHALL be the default, and “Sistema” SHALL follow the active device appearance once chosen. “Claro” and “Escuro” SHALL apply the chosen palette regardless of device appearance. The chosen palette SHALL apply to backgrounds, text, and graphics and, on Android and iOS, to the native window background. The selected preference SHALL remain stable across rendering, sign-out, and relaunch on the same installation or browser. When no readable preference exists, the app SHALL use “Escuro”, sign-in included; a saved “Sistema” SHALL be kept. An unavailable preference store SHALL allow the selection to apply for the current run and SHALL NOT block sign-in or authenticated use.

#### Scenario: Repeated rendering in one appearance

- **WHEN** the same content is rendered again without an appearance change
- **THEN** the active theme remains stable and the opposite appearance has a distinct theme

#### Scenario: Appearance changes while the app is open

- **WHEN** “Sistema” is selected and the device changes from dark to light
- **THEN** the visible content and graphics change from dark to light, and Android and iOS apply the corresponding page color to the native window

#### Scenario: The manager sets an explicit appearance

- **WHEN** the device is in dark appearance and the manager chooses “Claro”, or the device is in light appearance and the manager chooses “Escuro”
- **THEN** the app immediately draws the chosen palette, announces the selected option, and keeps it when the device appearance changes

#### Scenario: Returning to the device appearance

- **WHEN** the manager chooses “Sistema” after using an explicit appearance
- **THEN** the app immediately follows the current device appearance and continues following later changes

#### Scenario: The appearance is retained

- **WHEN** the manager chooses “Escuro”, signs out, then relaunches on the same installation or browser with a readable preference
- **THEN** sign-in and subsequent manager content use the dark palette, and “Escuro” is selected when the manager returns to the appearance controls

#### Scenario: The preference is unavailable

- **WHEN** the saved preference is missing, unrecognized, or cannot be read
- **THEN** the app follows the device, and the manager can use and change the appearance even if the preference cannot be saved

## ADDED Requirements

### Requirement: Discoverable manager navigation

The authenticated manager area SHALL offer a single consistently labeled entry to the available destinations and appearance controls. It SHALL identify the current destination with a selected state and keep the existing way back from the at-risk list. Controls SHALL be reachable by touch and assistive technology, remain clear of system bars, and retain their visible labels and focus cues in each appearance. Opening the menu SHALL move focus inside it and prevent interaction with content behind it. Closing it without navigating SHALL restore focus to the menu opener. When reduced motion is enabled, the same controls and feedback SHALL be immediately available in their resting states.

#### Scenario: Navigate between available destinations

- **WHEN** an authenticated manager opens “Abrir menu” on the overview or risk list and selects the other available destination
- **THEN** the menu closes, the selected destination becomes visible, and reopening the menu identifies that destination as current

#### Scenario: Dismiss without changing destination

- **WHEN** the manager opens the menu and uses “Fechar menu”, activates the backdrop, presses Escape on web, or uses system Back on Android
- **THEN** the manager stays at the same destination, the menu closes, and focus returns to its opener

#### Scenario: Menu focus and accessible state

- **WHEN** the manager opens the menu using assistive technology or a keyboard on web
- **THEN** it exposes its accessible name, focus begins within it, obscured content is unavailable to focus, and the current destination and appearance choice expose their state

#### Scenario: Reduced motion and safe areas

- **WHEN** a manager with reduced motion opens the menu on a device with system insets
- **THEN** the header and drawer controls are usable immediately, retain visible focus and selection cues, and remain outside the system insets

#### Scenario: A session has not been confirmed

- **WHEN** sign-in is required or a saved session is being restored or cannot be verified
- **THEN** the manager navigation cannot be opened and its destinations cannot be reached through the menu

### Requirement: Shared board presentation

The authenticated manager area SHALL present, in each appearance, the common treatments of the approved boards: a header closed by an accent line, a textured page background, and illustrative notices with a dashed outline. A destination whose content is entirely illustrative SHALL show “Simulação” in the header. A destination that shows figures from the portal SHALL NOT show it. The header SHALL identify the account by role, as “Gerência”, and SHALL NOT invent a person's name. Decorative treatments SHALL NOT be exposed to assistive technology or intercept touches.

#### Scenario: An illustrative destination is identified

- **WHEN** the manager opens orders, customers, a customer record, the at-risk list, triage or contracts
- **THEN** the header says “Simulação”

#### Scenario: Portal figures are not labeled as a simulation

- **WHEN** the manager is on the overview with figures from the portal
- **THEN** the header does not say “Simulação”

#### Scenario: The account is identified by role

- **WHEN** the manager is anywhere in the manager area
- **THEN** the header offers an account mark named “Gerência” and shows no personal name

#### Scenario: Opening in a browser

- **WHEN** the app runs in a browser and its styles finish loading
- **THEN** it opens without an appearance error and keeps following the device while “Sistema” is selected
