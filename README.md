# DistriLux Gerência

The DistriLux sales manager's app: weekly revenue, customers with overdue
payments, customers at churn risk, and contract alerts, read from the DistriLux
API. Part of the PTA Tech 26.2 challenge (Equipe Antonio); the API lives in
`pta-back_Equipe-Antonio` and the portal in `pta-web_Equipe_Antonio`.

## Stack

| Layer   | Choice                                            |
| ------- | ------------------------------------------------- |
| Runtime | Expo SDK 58 · React Native 0.88 · React 19        |
| Routing | expo-router (file-based, `src/app/`)              |
| Styling | NativeWind 4 (Tailwind 3) with tokens             |
| Tests   | Jest (jest-expo) + Testing Library                |
| Quality | ESLint flat config + Prettier + TypeScript strict |
| Package | pnpm (pinned) · Node 24 LTS (pinned via `.nvmrc`) |

## Getting started

Requires Node 24 LTS (`nvm use`) and pnpm through Corepack. Do **not** swap the
package manager: `pnpm-lock.yaml` is the versioned lockfile and CI installs with
`--frozen-lockfile`.

```bash
corepack enable
pnpm install
pnpm start        # then press `a` for Android or `w` for web
```

| Command              | What it does                                                        |
| -------------------- | ------------------------------------------------------------------- |
| `pnpm start`         | Expo dev server                                                     |
| `pnpm android`       | opens on a connected device or emulator                             |
| `pnpm web`           | opens in the browser                                                |
| `pnpm lint`          | ESLint, zero warnings tolerated                                     |
| `pnpm typecheck`     | `tsc --noEmit`                                                      |
| `pnpm test`          | Jest                                                                |
| `pnpm test:coverage` | Jest with the coverage gate                                         |
| `pnpm test:tooling`  | `node --test` suites for the repository scripts                     |
| `pnpm spec:validate` | strict OpenSpec validation                                          |
| `pnpm skills:check`  | checks that Claude Code and Codex can discover every agent skill    |
| `pnpm skills:sync`   | regenerates the Claude Code skills mirror                           |
| `pnpm verify`        | typecheck, lint, test, tooling tests, OpenSpec, and skills together |
| `pnpm build`         | `expo export` — bundles for Android, iOS, and web into `dist/`      |
| `pnpm run doctor`    | `expo-doctor` — checks the SDK dependency set                       |
| `pnpm format`        | Prettier, writing in place                                          |
| `pnpm format:check`  | Prettier, checking only                                             |

Before opening a PR, run `pnpm format:check`, `pnpm verify`, and
`pnpm test:coverage` — plus `pnpm build` and `pnpm run doctor` when dependencies
or `app.json` change. Use `pnpm run doctor`: a bare `pnpm doctor` runs pnpm's
built-in command instead.

### iOS

iOS is not verifiable on Windows. The local matrix is Android + web; iOS needs an
EAS Build or a pairing session on a macOS machine.

## Environment

Copy the example and fill it in:

```bash
cp .env.example .env
```

`.env` is not versioned; [`.env.example`](.env.example) is, and it lists every
variable the app reads. They are read through
[`src/config/env.ts`](src/config/env.ts) — the only place allowed to touch
`process.env`, so declare a new variable there too or the rest of the codebase
never sees it.

Only `EXPO_PUBLIC_*` variables reach the bundle, and they are inlined into it at
build time: they are **public by definition**. Never put a secret there.

With `EXPO_PUBLIC_ENV=production` or `staging`, the app refuses to start unless
`EXPO_PUBLIC_API_URL` is set and uses `https://`. This applies to a local `.env`
too: use `development` to talk to an `http://` API. `EXPO_PUBLIC_ENV` accepts
only `development`, `staging` and `production`; any other value (`prod`,
`Production`) stops the app. Unset means `development`.

The delivery build of the app (the one the sellers and the manager install)
must set `EXPO_PUBLIC_ENV=production`: without it the build counts as
development and the HTTPS rule does not run. Where that build is made (EAS or a
local APK) is still open.

### Sign in from a physical phone

Connect the phone and the computer to the same network. Start the DistriLux API
so it is reachable from that network. In the mobile app's `.env`, set
`EXPO_PUBLIC_API_URL=http://<computer-LAN-IP>:3001` using the API's actual
port, then restart Expo and scan its QR code in Expo Go. On the phone,
`localhost` points to the phone itself.

Sign in with the manager's portal credentials. Close and reopen the app to
check session restoration, then check that a non-manager account sees
“O app é exclusivo da gerência”. Tap “Sair” on the home screen and on the
at-risk list: the app returns to sign-in and stays there after a restart. Repeat
with the API unreachable; sign-in appears after about three seconds. A browser
reload requires sign-in again.
To use the web build against a local API, the API's `CORS_ORIGINS` must include
`http://localhost:8081`.

### Manager overview

After sign-in, the home requests the last closed Recife week's revenue and the
overdue-customer list from the portal API. Pull down on the home to request both
again; a failed refresh keeps the preceding complete reading and its original
update time. The churn-risk count and list remain sample data, visibly labeled,
until F27. The app never contacts the ERP directly.

For a local check, run the S1-16 backend with the dashboard routes, point
`EXPO_PUBLIC_API_URL` at its origin, and sign in as a manager in Expo Go 58.
Check the loading and retry states, then pull down and confirm both requests
run again. An API 401 clears the saved session and shows the expired-session
message on the login screen. Offline persistence of the last readings is
planned for S2-19.

## AI-assisted workflow

Work starts as an OpenSpec change in `openspec/changes/`, its scenarios become
tests in a Red → Green → Refactor cycle, and the change closes with a summary in
`docs/changes/` and, when warranted, an ADR in `docs/adr/`. The CITi agent
skills in `.agents/skills/` run each step in Claude Code (`/citi-playbook`) and
Codex (`$citi-playbook`). The rules live in [AGENTS.md](AGENTS.md); the setup is
in [CONTRIBUTING.md](CONTRIBUTING.md).

## Architecture

Code is organized by feature, and the boundaries are enforced by the linter, not
by convention alone.

```
src/app/        routes and layouts — no logic
src/features/   domain modules, isolated from each other
src/shared/     reusable components, hooks and utils
src/services/   http and storage — the boundary with the outside world
```

- [Architecture overview](docs/architecture/overview.md) — the layers and the seven rules
- [Folder structure](docs/architecture/folder-structure.md)
- [Decisions](docs/architecture/decisions.md) — why the stack looks like this
- [Testing conventions](docs/conventions/testing.md)
- [OpenSpec config](openspec/config.yaml) — context and rules for specifications
- [ADRs](docs/adr/README.md) and [change summaries](docs/changes/README.md)
- [Future improvements](docs/future-improvements.md) — deliberately deferred work
- [AGENTS.md](AGENTS.md) — the rules AI agents follow
- [CONTRIBUTING.md](CONTRIBUTING.md) — setup, branches, and gates

## Contributing

Branch off `develop`, open a PR against it, and keep the checks green — CI runs
a basic check on every pull request (formatting and `pnpm verify`: typecheck,
lint, tests, OpenSpec, skills). Export, audit, and `expo-doctor` run locally. See
[CONTRIBUTING.md](CONTRIBUTING.md).

## License

See [LICENSE](LICENSE).
