# readme-write

An agent skill that turns a real repository into a clear, specific README with honest screenshots, useful demos, and checked commands.

[Install](#install) · [Use it](#use-it) · [Included tools](#included-tools) · [Develop](#develop)

<img src="docs/assets/cli-preview.png" alt="The readme-write package validator and README checker running successfully against this repository" width="1200">

The preview above is captured from the repository's own validation commands. The skill applies the same standard to other projects: inspect the code, show the real product, verify the result, and keep private data out of the page.

## Install

Requires Node.js 22.20 or newer for the `skills` CLI.

```bash
npx skills add cloud9890/readme-write --skill readme-write
```

For a user-level install, add `--global`. Add `--copy` to copy files instead of symlinking, and use `--agent <agent>` when your client needs an explicit target.

Reload your agent's skills, then invoke `/readme-write`.

Agents that support ZIP uploads can import the package through their skill settings. Zip the contents of `readme-write/` so `SKILL.md` is at the archive root.

## Use it

Point the skill at a project and describe the reader you want to reach:

```text
/readme-write ./my-project Make the README feel like a developer workbench
```

The skill then:

1. **Reads the repository.** It checks manifests, entry points, routes, scripts, existing assets, and the current README before making claims.
2. **Builds the evidence.** It captures the real app or records real CLI output, then keeps only media that explains the product.
3. **Writes and verifies.** It creates repository-specific copy and checks local links, media, anchors, code fences, placeholders, and possible credential leaks.

Missing facts stay visible as placeholders. Features, commands, metrics, clients, awards, and screenshots are never invented.

## What makes the README specific

- **A visual idea from the product.** A dashboard leads with its working state. A CLI leads with real input and output. A library starts with the smallest useful example.
- **One strong preview.** The skill favors a clear hero frame or a short three-step sequence over a wall of repetitive screenshots.
- **Copy tied to behavior.** Every capability points to something a reader can run, inspect, or see.
- **A safe publishing pass.** Capture diagnostics are redacted, preview URLs reject credentials, secret parameters, and OAuth fragments, and screenshot paths cannot escape the repository.
- **A reusable checker.** `verify.mjs` catches missing assets, broken local links, image size issues, malformed fences, unfinished markers, and common token patterns before the README is published.

## Included tools

| File | Job |
|---|---|
| [`SKILL.md`](readme-write/SKILL.md) | The workflow your agent loads when the skill is invoked. |
| [`scripts/capture.mjs`](readme-write/scripts/capture.mjs) | Playwright screenshots and WebM recordings with desktop, wide, and mobile presets, scripted actions, and isolated tooling support. |
| [`scripts/make-preview.mjs`](readme-write/scripts/make-preview.mjs) | Builds a standalone preview page with a real iframe, required screenshot fallback, keyboard focus, and reduced-motion behavior. |
| [`scripts/verify.mjs`](readme-write/scripts/verify.mjs) | Validates README structure, local targets, media weight and dimensions, anchors, placeholders, and possible secrets. |
| [`scripts/regression.test.mjs`](readme-write/scripts/regression.test.mjs) | Protects URL secret rejection, repository boundaries, fallback visibility, and diagnostic redaction. |
| [`scripts/validate-skill.mjs`](readme-write/scripts/validate-skill.mjs) | Checks frontmatter, folder naming, required resources, unfinished markers, and JavaScript syntax. |
| `assets/live-preview.html` | The accessible preview template used by `make-preview.mjs`. |

The reference files cover [art direction](readme-write/references/art-direction.md), [copy](readme-write/references/copy.md), [previews](readme-write/references/previews.md), [GitHub-safe patterns](readme-write/references/snippets.md), [GitHub limitations](readme-write/references/github.md), and the [acceptance checklist](readme-write/references/quality.md).

## Capture a real app

With the app running and Playwright available, capture a settled view from the target project:

```bash
node "<skill-dir>/scripts/capture.mjs" "http://127.0.0.1:4173" \
  --out docs/assets --name overview --preset desktop --wait 1800
```

Use `--selector` for a focused crop, `--actions` for a repeatable flow, or `--record 6` for a short WebM. The [preview guide](readme-write/references/previews.md) documents mobile captures, video setup, authentication safety, and isolated Playwright tooling.

Generate a separate interactive preview when the project needs one:

```bash
node "<skill-dir>/scripts/make-preview.mjs" \
  --app "https://example.com" --title "Product name" \
  --shot "assets/overview.png" --out docs/preview.html
```

GitHub renders repository HTML as source. Publish the generated page and its assets to GitHub Pages or another static host before linking it from a README.

## Develop

No package install is needed to validate the skill or a README:

```bash
node readme-write/scripts/validate-skill.mjs readme-write
node --test readme-write/scripts/regression.test.mjs
node readme-write/scripts/verify.mjs README.md
```

The repository keeps the installable package under [`readme-write/`](readme-write/) and the repository documentation at the root. This lets the package validator reject accidental README or changelog files inside an installed skill while still giving the GitHub project a proper front door.

## License

[MIT](LICENSE). Copyright 2026 cloud9890.
