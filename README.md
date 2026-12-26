# wxt-extension-template

A template for cross-browser extensions built with [WXT](https://wxt.dev/), TypeScript, and pnpm.

## Features

- Chrome MV3 and Firefox MV2 builds from one WXT codebase
- Strict TypeScript with WXT-generated types
- Vitest unit tests wired into WXT
- oxlint and oxfmt checks for source, config, and template scripts
- Node, pnpm, and arbitre versions pinned with mise
- One CI gate for workflow lint, `actions.lock` verification, tests, and browser builds
- Tag-triggered releases with Chrome and Firefox extension packages

## Getting Started

1. Click **Use this template** on GitHub.
2. Clone your new repository.
3. Install the pinned tools and dependencies:

```bash
mise install
pnpm install
```

If you do not use [mise](https://mise.jdx.dev/), install the Node and pnpm versions from `mise.toml` yourself.

Start the extension in development mode:

```bash
pnpm run dev           # Chrome
pnpm run dev:firefox   # Firefox
```

## Rename the Template

Run the rename script before writing extension code:

```bash
node scripts/rename-template.mjs <package-name> [gecko-domain]
# Example: node scripts/rename-template.mjs my-extension example.com
```

The script updates:

- `package.json` — package name
- `wxt.config.ts` — extension name and Firefox Gecko ID
- `src/entrypoints/popup/index.html` — visible popup title
- `README.md` — document title

It validates every placeholder before writing, so a missing pattern does not leave a half-renamed tree.

Finish the remaining project-specific changes:

- [ ] `package.json` — `description`
- [ ] `wxt.config.ts` — permissions and host permissions
- [ ] Review `data_collection_permissions` if you collect or transmit data. The sample declares `none`; see [Firefox data consent](https://extensionworkshop.com/documentation/develop/firefox-builtin-data-consent/).
- [ ] `src/entrypoints/content/index.ts` — content script `matches` pattern
- [ ] `public/icon/*.png` — replace the placeholder icons (16 / 32 / 48 / 96 / 128)
- [ ] `README.md` and `AGENTS.md` — rewrite them for your project
- [ ] Delete unused entrypoints (`background.ts`, `content/`, or `popup/`)

## Commands

| Command | Purpose |
| --- | --- |
| `pnpm run dev` | Start the Chrome development server |
| `pnpm run dev:firefox` | Start the Firefox development server |
| `pnpm run check` | Run typecheck, lint, format check, tests, and both browser builds |
| `pnpm run test` | Run unit tests once |
| `pnpm run test:watch` | Run unit tests in watch mode |
| `pnpm run lint:fix` | Auto-fix lint issues |
| `pnpm run format` | Format source, config, and template scripts |
| `pnpm run zip` | Build the Chrome zip |
| `pnpm run zip:firefox` | Build the Firefox zip |

## Project Structure

```text
scripts/
├── rename-template.mjs      # Template rename script
└── rename-template.test.mjs
src/
├── entrypoints/
│   ├── background.ts     # Service worker (delete if unused)
│   ├── content/          # Content script (delete if unused)
│   │   ├── index.ts
│   │   └── style.css
│   └── popup/            # Popup UI (delete if unused)
│       ├── index.html
│       ├── main.ts
│       └── style.css
└── lib/                  # Shared logic + co-located tests
    ├── greet.ts
    └── greet.test.ts
public/
└── icon/                 # Extension icons (auto-detected by WXT)
```

## CI

The `check` job runs on pushes and pull requests to `main`:

1. Lint workflows with arbitre.
2. Verify `.github/workflows/actions.lock` against the referenced actions.
3. Run `pnpm run check`: typecheck, lint, format check, unit tests, Chrome build, and Firefox build.

Require the `check` status in branch protection or rulesets. Because all gates run in that job, requiring it covers every PR check in this template.

## Release Flow

1. On a feature branch, run `pnpm run release:patch` (or `release:minor` / `release:major`) to update `package.json` without creating a commit or tag.
2. Commit the version change, open a PR, and merge it after CI passes.
3. Tag the merged commit with the matching version and push the tag:

   ```bash
   git tag vX.Y.Z <merged-commit-sha>
   git push origin vX.Y.Z
   ```

4. The Release workflow runs checks, builds zips for Chrome and Firefox, and attaches them to a GitHub Release.

## Repository Settings

After creating a repository from this template:

1. Enable the Renovate GitHub App for the new repository.
2. Enable **Allow auto-merge** and **Allow squash merging** in repository settings.
3. Protect `main`: require a pull request and the `check` status. Keep required approvals at zero if you want unattended non-major dependency updates.

GitHub does not copy GitHub App access or branch protection settings from templates. Renovate performs non-major automerges under the shared preset; CI must pass, and major updates require manual review.

## License

[MIT](./LICENSE)
