# GitHub-safe README patterns

These are structural starting points, not finished designs. Replace every example value and adapt the composition to the repository.

## Compact identity

```markdown
# Project name

One sentence explaining what the project does for a specific person.

[Live app](https://example.com) · [Docs](https://example.com/docs) · [Quick start](#quick-start) · [License](LICENSE)
```

Use a middle dot only if it matches the voice. Ordinary separated links are equally valid.

## Centered media

GitHub permits a limited HTML subset. Raw HTML improves width control but must include a Markdown-friendly fallback where practical.

```html
<div align="center">
  <img src="docs/assets/overview.png" alt="Project name showing the main workspace with three active tasks" width="1100">
</div>
```

For dark interfaces:

```html
<img src="docs/assets/overview-dark.png" alt="Project name dashboard showing failed jobs and their logs" width="1100">
```

Use `<picture>` only after verifying that the target renderer supports it. Keep media paths relative to the README.

## Hero with action

```markdown
<img src="docs/assets/overview.png" alt="The editor with a selected clip and its exported video timeline" width="1100">

**See it on your own footage.** [Open the editor](https://example.com) or [run it locally](#quick-start).
```

The caption should add information, not repeat the alt text.

## Three-frame flow

Prefer a table only when its cells remain readable on a phone. Otherwise stack images.

```markdown
### From source to result

1. Connect a repository.
2. Review the proposed changes.
3. Apply them with a single command.

| Input | Review | Apply |
|---|---|---|
| <img src="docs/assets/01-source.png" alt="Repository connection form" width="260"> | <img src="docs/assets/02-review.png" alt="Proposed changes with checks" width="260"> | <img src="docs/assets/03-apply.png" alt="Successful apply summary" width="260"> |
```

Use no more than three columns. Add captions only when the image cannot explain itself.

## Capability list

```markdown
## What it does

- **Local-first search.** Index files on disk and query them without sending content to a server.
- **Reproducible exports.** Save the exact settings and inputs used for each export.
- **Scriptable runs.** Call the same pipeline from the CLI or the API.
```

Every bullet needs a repository-specific fact.

## Quick start

````markdown
## Quick start

Requires Node.js 22 and npm.

```bash
npm install
cp .env.example .env
npm run dev
```

Open http://127.0.0.1:5173. Set the required values in `.env` before starting.
````

Verify the package manager, version, port, and script names. Prefer the project's actual local URL over a placeholder domain.

## Collapsible detail

```markdown
<details>
<summary>Environment variables</summary>

| Name | Required | Purpose |
|---|---:|---|
| `API_URL` | Yes | Base URL for the local API |
| `LOG_LEVEL` | No | Logging verbosity |

Copy `.env.example` and replace its example values.

</details>
```

Keep essential setup outside collapsed blocks. Use details for platform-specific instructions, full configuration, troubleshooting, and long output.

## Mermaid architecture

```markdown
```mermaid
flowchart LR
  A[CLI] --> B[Queue]
  B --> C[Worker]
  C --> D[(Result store)]
```
```

Use only when the diagram explains real runtime or data relationships. Avoid diagrams that list every framework in separate boxes.

## API example

````markdown
## API

```ts
import { createIndex } from "package-name";

const index = await createIndex({ root: "./docs" });
const results = await index.search("installation");
```
````

Test the example against the installed version. Include imports and expected output when they prevent a common mistake.

## Live preview callout

```markdown
[Open the interactive preview](https://example.com/preview.html)

The hosted preview opens the app in a framed page. If embedding is unavailable, use the screenshot above or the deployed app link.
```

Replace the example with the real static-host URL. GitHub displays repository `.html` files as source, so do not link a README to an unhosted `docs/preview.html` and expect it to run. A live preview is optional; the screenshot is the reliable GitHub fallback.

## Footer

```markdown
---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for local setup and review guidelines.

Licensed under [MIT](LICENSE). Preview data is fictional and included only to demonstrate the workflow.
```

Omit the preview-data sentence when the preview uses real data. Do not add contribution or conduct files that do not exist.

## Badge restraint

Use at most four status badges. Confirm each endpoint and image renders before committing. A textual license line and verified quick start are more useful than badges for stars, downloads, or social activity.
