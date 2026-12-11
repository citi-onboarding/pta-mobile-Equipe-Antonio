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

### Requirement: Previous triages and result screen

The triage SHALL list previous triages as cards with the file name, date, a type chip (“Pedido”, “Contrato”, “Outro”, “Não lido” or “Falha”), the client or “Cliente não identificado”, and the links “Ver resultado” and “Baixar PDF” only when a result exists. The result screen SHALL show “Resultado da triagem”, the type and client, the file name, “Baixar PDF”, “Motivo”, “Observações” when present, and numbered “Passos da análise”. All data SHALL come from fictitious sample data.

#### Scenario: Opening a previous result

- **WHEN** the manager opens “Ver resultado” on a previous triage
- **THEN** the app shows the reason, observations and numbered steps of that triage

#### Scenario: Triage that failed

- **WHEN** a previous triage failed without a result
- **THEN** its card shows the “Falha” chip and no result or download links

### Requirement: Scanning animation while the triage loads

While the example is analyzed, the triage SHALL show a document inside scanner corners with a light line sweeping down and back, the file name, a progress bar with the DistriLux truck at the tip of its fill, and the text “Montando o resultado...”. The bar fill and the truck SHALL advance continuously and linearly from the start of the loading to its end, driven by one value, with the truck always over the tip of the fill and no pauses between analysis steps. With reduced motion the sweep SHALL rest in the middle, the bar SHALL stay full and the truck SHALL rest at its tip. The drawing SHALL be hidden from screen readers, and a progress element SHALL carry the text.

#### Scenario: Sending the example

- **WHEN** the manager sends the selected example
- **THEN** the scanning animation, the file name and “Montando o resultado...” are shown until the result opens
