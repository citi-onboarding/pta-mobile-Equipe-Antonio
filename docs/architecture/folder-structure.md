# Folder structure

The full tree. Anything marked ⚠️ belongs to the template, not to your project:
[SETUP.md](../../SETUP.md) tells you to delete or replace it on day one.

```
nativewind-boilerplate/
├─ src/
│  ├─ app/                      # expo-router — ROUTES AND LAYOUTS ONLY (R1)
│  │  ├─ _layout.tsx            #   mounts the providers, renders <Slot/>
│  │  ├─ login.tsx              #   the public "/login" route
│  │  └─ (manager)/             #   routes behind the manager session
│  │     ├─ _layout.tsx         #     session guard, stack without headers, sign-out bar
│  │     ├─ index.tsx           #     "/", the screen and where the risk card leads
│  │     └─ churn-risk.tsx      #     "/churn-risk", the list, with back navigation
│  │
│  ├─ features/                 # domain modules, isolated from each other (R2)
│  │  ├─ auth/                  # manager sign-in, session feedback and sign-out (S1-09, S2-18)
│  │  ├─ manager-home/          # the manager's home screen (S1-03)
│  │  │  ├─ components/         #   what draws
│  │  │  ├─ *.ts                #   the screen's rules (percent, update time, sample data)
│  │  │  ├─ types.ts            #   the domain's types
│  │  │  ├─ __tests__/          #   R7: every feature is born with tests
│  │  │  └─ index.ts            #   public API — the only allowed import (R3)
│  │  └─ churn-risk/            # customers at churn risk (S1-08)
│  │     ├─ components/         #   the list, a row, the band badge
│  │     ├─ hooks/              #   useChurnRisk — loading, success, error, retry
│  │     ├─ source.ts           #   where records come from (samples today, the portal in S3)
│  │     ├─ sample-data.ts      #   fixed fictional records
│  │     ├─ select-at-risk.ts   #   eligibility, order and counts
│  │     ├─ types.ts            #   the risk record (RN-20)
│  │     ├─ __tests__/
│  │     └─ index.ts            #   public API — only the screen
│  │
│  ├─ shared/                   # reusable across features
│  │  ├─ components/            #   UI primitives (Button, …)
│  │  ├─ hooks/                 #   hooks any screen can use (useIsOnline)
│  │  └─ utils/                 #   pure functions
│  │
│  ├─ services/                 # the boundary with the outside world
│  │  ├─ http/                  #   client, timeout, error mapping (R5)
│  │  ├─ session/               #   who the current user is
│  │  └─ storage/               #   encrypted session token and aggregate figures (memory on web)
│  │
│  ├─ providers/                # composition of the provider tree
│  │  └─ session-provider.tsx   #   restores, validates and ends the session
│  ├─ config/                   # typed env, feature flags
│  └─ styles/
│     ├─ tokens.json            # ⚠️ REPLACE with your project's identity (R6)
│     ├─ tokens.ts              #   typed access to the tokens
│     └─ global.css             #   Tailwind/NativeWind directives
│
├─ assets/images/               # ⚠️ REPLACE icon, splash, adaptive-icon, favicon
│
├─ openspec/                    # specifications — the SDD flow starts here (D16)
│  ├─ config.yaml               #   project context and per-artifact rules
│  ├─ specs/                    #   current truth, one folder per capability
│  └─ changes/                  #   changes in flight; archive/ once shipped
│
├─ .agents/skills/              # CITi and OpenSpec agent skills — the source (D17)
├─ .claude/skills/              # openspec-* versioned; citi-* generated, git-ignored
├─ .github/                     # CI and pull request template
├─ .husky/pre-commit            # runs lint-staged on staged files
├─ scripts/                     # repository tooling (Node ESM)
│  └─ check-agent-skills.mjs    #   skills mirror sync and checks
├─ tests/tooling/               # node --test suites for scripts/ (D20)
│
├─ test/
│  ├─ setup.ts                  # global mocks for native modules
│  ├─ render.tsx                # render already wrapped in the providers
│  ├─ literal-colors.ts         # the R6 scan: literal colors in a feature's source
│  ├─ contrast.ts               # WCAG contrast of token classes (pairsBelowAA)
│  ├─ __tests__/                # suites that span more than one feature
│  │  ├─ literal-colors.test.ts #   the R6 color scan itself
│  │  └─ churn-risk-navigation.test.tsx  # home ↔ churn-risk through the real routes;
│  │                            #   delete it with the churn-risk route or feature
│  └─ mocks/                    # mocks shared between suites
│     ├─ http.ts                #   fetch mock + response builders
│     ├─ connection.ts          #   connection state for netinfo (setConnection)
│     └─ manual-async.ts        #   async fake the test settles by hand (manualAsync)
│
├─ docs/
│  ├─ architecture/             # stays in the derived project
│  │  ├─ overview.md            #   layers and the seven rules
│  │  ├─ folder-structure.md    #   this file
│  │  └─ decisions.md           #   why each choice was made
│  ├─ conventions/testing.md    # where tests live, what they cover, the TDD cycle
│  ├─ adr/                      # architecture decision records and their index
│  ├─ changes/                  # one summary per OpenSpec change
│  ├─ templates/                # task, change and ADR templates
│  └─ future-improvements.md    # deliberately deferred work
│
├─ .env.example                 # the variables — copy to .env, which is ignored
├─ AGENTS.md                    # rules and flow for AI agents
├─ CLAUDE.md                    # imports AGENTS.md (`@AGENTS.md`)
├─ CONTRIBUTING.md              # setup, branches, gates for contributors
├─ README.md                    # ⚠️ skeleton for YOUR project's README
└─ SETUP.md                     # ⚠️ day-one checklist — delete when done
```

## Configuration at the root

| File                     | What it does                                                                   |
| ------------------------ | ------------------------------------------------------------------------------ |
| `app.json`               | Expo config: name, scheme, icons, plugins                                      |
| `babel.config.js`        | Expo preset with NativeWind's `jsxImportSource`                                |
| `metro.config.js`        | NativeWind + the transformer that turns SVG into a component                   |
| `tailwind.config.js`     | reads `src/styles/tokens.json` — never duplicate values here                   |
| `eslint.config.js`       | flat config; where rules R2–R5 are encoded                                     |
| `lint-staged.config.mjs` | what the pre-commit hook runs on staged files                                  |
| `jest.config.js`         | `jest-expo` preset, aliases and the coverage threshold                         |
| `tsconfig.json`          | `strict: true` and the `@/*`, `@/assets/*`, `@test/*` aliases                  |
| `.nvmrc`                 | Node version — read by CI and by `nvm use`                                     |
| `.npmrc`                 | `node-linker=hoisted`; see [D7](decisions.md#d7--pnpm-with-node-linkerhoisted) |
| `openspec/config.yaml`   | OpenSpec context and rules for proposals, specs, design and tasks              |

## The three aliases

They must agree in **three** places — `tsconfig.json`, `jest.config.js`, and
Metro (through `babel-preset-expo`, which reads the tsconfig). Divergence between
them is a classic silent failure: the app compiles and the test cannot resolve
the module, or the other way around.

| Alias        | Points to  |
| ------------ | ---------- |
| `@/*`        | `src/*`    |
| `@/assets/*` | `assets/*` |
| `@test/*`    | `test/*`   |
