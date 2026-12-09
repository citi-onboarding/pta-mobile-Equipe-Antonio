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
