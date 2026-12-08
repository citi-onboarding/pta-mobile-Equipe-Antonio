## ADDED Requirements

### Requirement: Branded manager entry

Sign-in SHALL present the brand and provide visible feedback for expired sessions, submission, failed credentials, and restricted access while using the portal's authorization decision.

#### Scenario: Manager checks branded manager entry

- **WHEN** the portal rejects a submitted account that is not a manager
- **THEN** the app displays the manager-only explanation and permits retry without displaying protected content
