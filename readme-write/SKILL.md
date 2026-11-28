---
name: readme-write
description: Write distinctive, repository-specific README files with polished app screenshots, short visual demos, and optional standalone live previews. Use when asked to create or rewrite a README, showcase an app, make a GitHub project page look exceptional, add preview images or GIFs, or build a README that feels award-worthy.
argument-hint: "[project-path-or-url] [style direction]"
---

# README, Written Like a Launch

Turn a repository into a clear, memorable front door. Treat the README as editorial design inside GitHub's constraints, not as a badge wall or a generated feature-card template.

## Non-negotiables

- Inspect the repository before writing. Never invent features, install commands, benchmarks, users, awards, clients, or screenshots.
- Preserve useful existing history, license notices, contributor credits, and links.
- Make the preview show the real app. Do not fabricate product UI with HTML boxes or SVG mockups.
- Keep the README useful on GitHub, npm, and a narrow phone. A plain-text fallback must still explain the project.
- Prefer one strong visual idea over many effects. The preview should prove what the product does.
- Do not put an iframe in the README. GitHub strips it. Link to a standalone preview page instead.
- Never capture or commit credentials, private customer data, local paths, tokens, or authenticated screens.
- Use real links, descriptive alt text, and relative asset paths. Keep the total README media small.
- Ask at most two questions, and only when missing answers would materially change the result. Otherwise state assumptions.

## Workflow

### 1. Read the project

Identify the product, audience, primary job, stack, run commands, configuration, routes, license, and existing assets.

Useful evidence includes manifests, lockfiles, entry points, route definitions, tests, environment examples, screenshots, CI configuration, and the current README. Read environment variable names only. Never print secret values.

Build a fact sheet:

```text
Name:
One-line job:
Audience:
Why it is different:
Primary user flow:
Verified run command:
Production or local preview URL:
Available real assets:
Constraints:
Unknown facts to omit or mark:
```

If no web app exists, use an honest terminal recording, architecture diagram, or package output instead of pretending there is an app.

### 2. Choose the visual idea

Generate three directions from different territories: the product's core object, its name, its domain's material, or the way it works. For each, define the framing, labels, preview crop, and one signature visual.

Pick the direction with the strongest factual anchor. Apply the swap test: if the same idea would fit any repository unchanged, make it more specific.

Record the decision mentally or in the final response:

```text
Idea:
Anchor in this product:
Signature preview:
Motion verb, if a demo is used:
Screenshot frame:
Generic elements removed:
```

Use `references/art-direction.md` for composition patterns and GitHub-safe styling. Use `references/copy.md` for voice and section-level content.

### 3. Prepare an honest preview

Start the production build when practical. Use deterministic demo data and a clean browser profile. Exercise the primary flow before recording.

Choose only the media that earns its place:

| Need | Deliverable |
|---|---|
| First-screen proof | One wide desktop PNG |
| Responsive or mobile product | One phone PNG, composed for its actual layout |
| Interaction that static images cannot explain | A short muted GIF, ideally under 8 seconds |
| Full interactive experience | `docs/preview.html` linked from the README |
| CLI or library | Real terminal capture plus a small, verified input/output example |
| Complex system | Mermaid diagram or a real generated architecture image |

Capture with the bundled script from the project directory:

```bash
node "<skill-dir>/scripts/capture.mjs" "http://127.0.0.1:4173" \
  --out docs/assets --name overview --preset desktop --wait 1800
```

Useful options:

```text
--preset desktop|mobile|wide
--full-page
--selector "#app"
--wait 2500
--theme dark
--actions actions.json
--record 6
--storage-state /secure/path/state.json
--tooling /isolated/playwright-folder
```

Keep detailed browser diagnostics out of committed assets. The capture script stores only issue counts in the asset manifest and writes redacted details to the operating system's temporary folder.

Use `--selector` when a crop proves the product better than the whole viewport. Use `--actions` for a repeatable flow. Do not store authentication state inside the repository. Read `references/previews.md` before capturing or optimizing media.

Generate the optional live-preview page:

```bash
node "<skill-dir>/scripts/make-preview.mjs" \
  --app "https://example.com" --title "Product name" \
  --shot "assets/overview.png" --out docs/preview.html
```

Adapt the generated page's tokens and typography to the chosen visual idea. Keep its screenshot fallback, open-in-new-tab link, keyboard access, and reduced-motion behavior.

GitHub renders repository `.html` files as source, not as working pages. Publish `preview.html` and its relative assets to GitHub Pages or another static host, then link the README to that hosted URL. A `docs/preview.html` link is useful only in local documentation or hosted renders that execute HTML. Never claim a live embed works inside a GitHub README.

### 4. Write the README

Use a varied composition rather than stacking identical centered sections. A strong default order is:

1. Compact identity, one useful sentence, and two to four navigation links.
2. Hero preview with a caption and a link to the live preview or deployed app.
3. The problem and the product's answer, in concrete language.
4. Three to five substantive capabilities, each tied to real behavior.
5. The primary flow shown visually or explained in three steps.
6. Verified quick start with prerequisites, install, configure, and run.
7. Configuration or architecture only when it helps a real user.
8. Development, testing, deployment, and contribution commands from the repository.
9. License and credits.

Adapt the order to the audience. A library needs an API example near the top. A developer tool needs the before/after or terminal proof. A visual product needs its best frame before a long explanation.

Use `references/snippets.md` for GitHub-safe header, media, details, navigation, and footer patterns. Replace every example with repository facts.

Keep copy specific:

- Say what changes for the user, not that the project is "powerful" or "seamless."
- Prefer short paragraphs, parallel feature labels, and verbs that match the interface.
- Use sentence case. Avoid em dashes and generic launch language.
- Keep badges to a maximum of four, only when they convey build, version, license, or platform status. Omit empty or broken badge services.
- Do not add a table of contents to a short README.

### 5. Verify the rendered result

Run the bundled checker:

```bash
node "<skill-dir>/scripts/verify.mjs" README.md
```

Fix every error and review every warning. Then:

- Open each local media asset and confirm it matches the README's description.
- Preview the Markdown at desktop and narrow widths if a renderer is available.
- Test the live-preview page in a browser, including its fallback and keyboard controls.
- Check light and dark GitHub themes. Prefer transparent previews with their own deliberate background.
- Confirm commands against the actual package scripts or documented toolchain.
- Confirm the README never exposes secret values or private URLs.
- Remove the weakest decorative asset if the page feels crowded.

Use `references/github.md` for platform limitations and `references/quality.md` for the final acceptance checklist.

## Resource map

- `references/art-direction.md`: visual territories, framing, palettes, typography, and layout inside Markdown.
- `references/copy.md`: project-specific voice, claims, placeholders, and section guidance.
- `references/previews.md`: production capture, scripted actions, privacy, GIF/WebM handling, and optimization.
- `references/snippets.md`: reusable GitHub Markdown and HTML patterns.
- `references/github.md`: rendering limitations and safe asset practices.
- `references/quality.md`: final checks and failure conditions.
- `scripts/capture.mjs`: Playwright screenshot and video capture.
- `scripts/make-preview.mjs`: configured standalone live-preview page.
- `scripts/verify.mjs`: dependency-free README asset and structure checks.
- `assets/live-preview.html`: accessible, responsive preview-page template.

## Delivery

Report the README path, generated assets, chosen visual idea, validation result, and any assumptions or missing facts that the owner must replace. Keep the report brief. Do not claim the README is finished while local assets are missing, the app was not inspected, or validation errors remain.
