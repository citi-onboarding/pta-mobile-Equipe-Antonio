## ADDED Requirements

### Requirement: Branded manager entry

Sign-in SHALL present the brand and provide visible feedback for expired sessions, submission, failed credentials, and restricted access while using the portal's authorization decision.

#### Scenario: Manager checks branded manager entry

- **WHEN** the portal rejects a submitted account that is not a manager
- **THEN** the app displays the manager-only explanation and permits retry without displaying protected content

### Requirement: Board layout of the sign-in page

The sign-in page SHALL show the DistriLux logo and “Comercial · Gerência”, then the heading “Sua pauta da semana, onde você estiver.”, then the e-mail and password fields and “Entrar”, on the page itself and not in a panel. A line below SHALL say that the portal's e-mail and password are used and to ask the IT team after forgetting the password, naming no person. The city scene SHALL span the foot of the page. The previous “Entrar” title SHALL NOT remain.

#### Scenario: Opening the sign-in page

- **WHEN** the sign-in page opens
- **THEN** the heading leads into the labeled fields and “Entrar”, the help line follows, and the city scene is at the foot of the page

### Requirement: Moving sign-in scene

The sign-in scene SHALL move as in the web portal: the far and near buildings and the road pass behind the truck, the wheels turn, the truck body sways and an energy pulse runs along the road, all from one clock. A visible control SHALL pause and resume the animation, continuing from the same place. With reduced motion the scene SHALL stay still and the control SHALL NOT be shown. The scene SHALL stay out of the accessibility tree.

#### Scenario: Pausing the scene

- **WHEN** the manager presses “Pausar animação”
- **THEN** the scene stops, the control reads “Retomar animação”, and pressing it resumes the motion from where it stopped

### Requirement: Sign-in opening sequence

The sign-in page SHALL open with a short sequence: the camera starts zoomed on the road and the truck while the DistriLux logo appears at the center of the screen; the camera then pulls back to show the city; the logo rises to its place at the top; and the form fades in last. The sequence SHALL take about four seconds, play once per visit to the page, and offer a “Pular abertura” control that jumps to the end. With reduced motion the page SHALL appear in its final state with no control to skip.

#### Scenario: Playing the opening

- **WHEN** the sign-in page opens without reduced motion
- **THEN** the form is not yet visible, the scene is zoomed, and after the sequence the form is visible and the scene is at its normal size

#### Scenario: Skipping the opening

- **WHEN** the person presses “Pular abertura”
- **THEN** the page shows its final state at once and the control is gone

#### Scenario: Reduced motion

- **WHEN** the sign-in page opens with reduced motion
- **THEN** it shows its final state at once and offers no “Pular abertura” control

### Requirement: Animated sign-in logo and form spacing

During the opening, the DistriLux name SHALL appear first with a glow behind it; the mark and the speed lines SHALL then join it while the whole lockup settles centered horizontally, with the name centered on the height of the mark because the sign-in logo has no tagline under the name; and a shine SHALL run across the name every five seconds afterwards. With reduced motion the lockup SHALL appear whole and the shine SHALL NOT run. The heading, the field group and the button SHALL be separated by clear space, and the e-mail and password fields SHALL NOT touch each other or the button.

#### Scenario: Logo sequence

- **WHEN** the sign-in page opens without reduced motion
- **THEN** the name is visible before the mark, the mark then appears and the name moves to complete the centered lockup

#### Scenario: Spaced form

- **WHEN** the sign-in form is shown
- **THEN** the fields are separated from the heading, from each other and from the button

### Requirement: Realistic sign-in city

The sign-in scene SHALL draw the same city as the web portal: distant blocks in haze, towers of wall and glass with lit windows, rooftop masts with red lights, warehouses with loading doors, an asphalt road with lane marks, and the truck standing on its lane. Its colors SHALL come from the design tokens for the scheme in force, and it SHALL stay out of the accessibility tree.

#### Scenario: The city

- **WHEN** the sign-in page is shown
- **THEN** the scene has lit windows, glass towers, warehouses and lane marks behind and under the truck

### Requirement: The DistriLux truck

The truck in the sign-in scene SHALL be the web portal's truck: a ribbed white trailer carrying the DistriLux logo, a blue cab with window and headlight, a headlight beam, and three wheels that turn. A guardrail with street lamps SHALL run beside the road. Its colors SHALL come from the design tokens.

#### Scenario: The truck

- **WHEN** the sign-in page is shown
- **THEN** the scene shows the trailer with the logo, the cab, the beam, three wheels and the guardrail

### Requirement: Animated menu backdrop

The manager menu SHALL be drawn over a backdrop of faint contour lines and, inside the lower half of the panel between the last menu item and the theme selector, three nested contours with one glowing light each; the three lights SHALL go round their own contours together, in step, in a smooth continuous loop, like bodies in orbit, with no route drawn between them. With reduced motion the lights SHALL rest at the top of their contours. The backdrop SHALL ignore touches, stay out of the accessibility tree and take its colors from the design tokens in both schemes. The menu SHALL show the visible caption "TEMA" above the theme selector and a text label under each icon of its options, without adding counters to the destinations.

#### Scenario: Backdrop and theme labels

- **WHEN** the manager opens the menu
- **THEN** the contour lines and the three lights, each going round its own contour, are drawn behind the items, the caption "TEMA" heads the selector, and Sistema, Claro and Escuro are written under their icons

#### Scenario: Reduced motion

- **WHEN** the menu opens with reduced motion on
- **THEN** the contours and their lights are drawn without moving

### Requirement: Back does not close the web app by surprise

In a browser, and in the web app added to the home screen, the system Back on the first manager screen SHALL NOT close the app at once: it SHALL show “Toque em voltar de novo para sair.” with “Ao sair, será preciso entrar de novo com e-mail e senha.” and a “Continuar no app” button, and a second Back SHALL leave. Back from any other screen SHALL return to the previous screen without the notice. The guard SHALL be set after the first touch or key press, because a browser skips on Back the entries added without a gesture, and SHALL keep the router's own history intact. The native app is not affected.

#### Scenario: Back on the first screen

- **WHEN** the manager presses Back on the home screen of the web app
- **THEN** the app stays open and the notice asks for a second Back to leave

#### Scenario: Back from another screen

- **WHEN** the manager presses Back on “Clientes em risco”
- **THEN** the home screen returns without the notice
