## Purpose

Describe the manager's document triage preview and make its illustrative data explicit.

## ADDED Requirements

### Requirement: Illustrative document triage

The manager SHALL be able to inspect a local example and its result. The app SHALL explicitly identify progress, results, and unavailable upload or download actions as demonstrations.

#### Scenario: Manager checks illustrative document triage

- **WHEN** the manager runs the example and tries to download it
- **THEN** the app presents the example result and explains that no download occurs

### Requirement: Board layout of the triage

The triage SHALL open with a notice that an assistant reads the document and a person confirms the result, a dashed drop area saying “Documento em PDF · Toque para escolher o arquivo” and “PDF de até 10 MB”, and the button “Enviar”.

#### Scenario: Opening the triage

- **WHEN** the triage opens
- **THEN** the notice, the drop area and “Enviar” are shown
