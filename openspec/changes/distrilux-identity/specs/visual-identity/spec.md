## Purpose

Give the sales manager a consistent DistriLux appearance across the mobile app, with legible controls, recognizable branding, and a usable startup in both device appearances.

## ADDED Requirements

### Requirement: DistriLux design palette

The mobile template SHALL expose the DistriLux v2 palette with matching roles for light and dark appearances and a set of fixed brand colors. App visual styling SHALL use the v2 palette.

#### Scenario: Consistent palette across appearances

- **WHEN** a template consumer reads the mobile design palette
- **THEN** light and dark each expose the same set of v2 color roles as six-digit RGB values, and the fixed palette supplies brand blue, stage, and CITi colors

#### Scenario: Theme colors and brand constants

- **WHEN** a template consumer applies a theme color or a fixed brand color
- **THEN** the theme color takes its value from the active appearance and the fixed brand color has the same value in both appearances

#### Scenario: Legacy colors retired

- **WHEN** a template consumer uses the migrated design palette
- **THEN** the legacy palette entries are unavailable and the app uses the v2 roles for every appearance

### Requirement: Device appearance

The app SHALL use the active device appearance for backgrounds, text, and graphics, including its native window background. The theme SHALL remain stable while the appearance stays the same.

#### Scenario: Repeated rendering in one appearance

- **WHEN** the same content is rendered again without an appearance change
- **THEN** the active theme remains stable and the opposite appearance has a distinct theme

#### Scenario: Appearance changes while the app is open

- **WHEN** the device uses dark appearance and then changes to light appearance
- **THEN** content colors and graphics first use the dark palette and then use the light palette, with Android and iOS applying the corresponding page color to the native window

### Requirement: Branded startup typography

The app SHALL use Saira 600, 700, and 800 for display typography and Barlow 400, 500, and 600 for reading typography. Startup SHALL wait for font loading to settle and SHALL allow the manager to continue if loading fails.

#### Scenario: Required fonts become available

- **WHEN** the six font weights are ready after launch
- **THEN** the app reveals its content with the brand fonts and dismisses the launch splash once

#### Scenario: Fonts are pending or fail to load

- **WHEN** the fonts are still pending
- **THEN** app content remains hidden and the launch splash remains in place
- **WHEN** font loading fails
- **THEN** the app reveals its content using system font fallback as needed and dismisses the launch splash once

### Requirement: Legible actions with optional motion

The app SHALL use the filled, outlined, and unfilled brand actions. Labels SHALL have a contrast ratio of at least 4.5:1 at rest and when pressed, and the outlined boundary SHALL have a contrast ratio of at least 3:1. Enabled actions SHALL honor the current reduced-motion preference without changing activation behavior.

#### Scenario: Action contrast in both appearances

- **WHEN** a filled, outlined, or unfilled action is displayed or pressed in light or dark appearance
- **THEN** the label meets the minimum contrast against its fill or the page or card behind it, and the outlined action's border meets its minimum contrast against the page and card

#### Scenario: Press feedback respects reduced motion and availability

- **WHEN** an enabled action is pressed with reduced motion off
- **THEN** it scales to 96 percent over 150 ms and activates once per completed press
- **WHEN** reduced motion is on initially or is enabled while the action is present, or the action is disabled or busy
- **THEN** the press has no scale feedback, and an enabled action still activates once per completed press

### Requirement: Status is conveyed by shape and text

Positive, caution, and critical status labels SHALL use their dedicated non-blue colors and distinct shapes. The visible label SHALL convey the meaning to assistive technology and meet 4.5:1 against its background in either appearance.

#### Scenario: Positive, caution, and critical labels

- **WHEN** the app renders one status of each tone in light or dark appearance
- **THEN** a circled check identifies positive, a circled exclamation identifies caution, and a triangular exclamation identifies critical, each with a readable label and without a separate announcement for the icon

#### Scenario: High and medium churn risk

- **WHEN** the churn list presents high- and medium-risk customers
- **THEN** the critical tone reads “Alto” and the caution tone reads “Médio”, and assistive technology reads each row as the same sentence with customer, portfolio, risk band, reason, and calculation date

### Requirement: Recognizable DistriLux mark

The app SHALL show the official DistriLux mark with its theme colors, aspect ratio, and clear space. The mark SHALL use the size-appropriate lockup and expose its name as an image.

#### Scenario: Mark changes form at its minimum sizes

- **WHEN** the mark is displayed with the tagline requested at widths of 120 and 119 pixels, or without the tagline at widths of 64 and 63 pixels
- **THEN** 120 uses the full lockup and the accessible name “DistriLux, materiais elétricos”, 119 and 64 use the wordmark without the tagline, and 63 uses the symbol alone, with the latter three named “DistriLux”
- **AND** the visible parts use the corresponding theme colors in light and dark appearance

#### Scenario: Mark appears on the overview and at sign-in

- **WHEN** the manager reaches the overview or sign-in
- **THEN** each presents one accessible DistriLux image, with the full lockup at sign-in in place of the product-name text line

### Requirement: Consistent surfaces and readable content

The overview, churn list, sign-in, and session feedback SHALL share the v2 page, card, and heading styles. Sign-in fields SHALL have a discernible resting border. Business values, copy, and accessibility behavior SHALL follow their existing contracts.

#### Scenario: Page, card, title, and field roles

- **WHEN** the manager uses the overview, churn list, sign-in, or session feedback in either appearance
- **THEN** the page and cards use the designated palette surfaces, headings use the display family, and sign-in fields use the v2 control-outline color

#### Scenario: Long customer details wrap

- **WHEN** a churn record contains a 120-character reason and a long seller name
- **THEN** both pieces of text can wrap inside the card and remain readable without truncation

### Requirement: Branded installation and launch assets

The installed app SHALL use the DistriLux icon and appearance-specific splash artwork. Android SHALL use the DistriLux adaptive icon, and web SHALL use the DistriLux favicon.

#### Scenario: Platform artwork uses the DistriLux palette

- **WHEN** a build uses the configured brand assets
- **THEN** each configured image is present, the app icon is opaque, the Android adaptive icon uses fixed brand blue behind the white mark, and the launch artwork uses the light page surface or dark brand stage with a full lockup displayed at least 120 pixels wide
