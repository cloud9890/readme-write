# App previews and visual demos

## Capture the real thing

1. Build the production app and serve it locally or use its real deployed URL.
2. Create a clean browser profile with deterministic demo data.
3. Exercise the exact flow before recording it.
4. Remove notifications, account menus, personal data, and irrelevant browser chrome.
5. Capture a settled state after fonts, images, data, and transitions finish.
6. Inspect the image at full size before putting it in the README.

Do not use a development overlay as a product screenshot. Do not claim a static mockup is a live app.

## Script requirements

`capture.mjs` resolves Playwright or Playwright Core from the current project by default. Pass `--tooling <directory>` to use an isolated tooling package while keeping the project as the working directory. It can use a cached Chromium, system Chrome, or system Edge.

If the project already has Playwright, run from the project directory. Otherwise create a separate tooling folder so documentation does not change project dependencies:

```bash
mkdir -p /tmp/readme-write-tools
cd /tmp/readme-write-tools
npm init -y
npm install --save-dev playwright
npx playwright install chromium
```

On Windows Git Bash, use a path such as `C:/Users/name/readme-write-tools`. From the project directory, run:

```bash
node "<skill-dir>/scripts/capture.mjs" "http://127.0.0.1:4173" \
  --tooling /tmp/readme-write-tools --out docs/assets --name overview
```

`--tooling` accepts the folder containing `node_modules` or the `node_modules` folder itself. Relative output and action paths remain relative to the project.

For `--record`, also install Playwright's local video helper once from the tooling folder:

```bash
npx playwright install ffmpeg
```

## Presets

| Preset | Viewport | Best use |
|---|---|---|
| `desktop` | 1440 × 900 | General web app and dashboard |
| `wide` | 1600 × 1000 | Dense desktop workspace |
| `mobile` | 390 × 844 | Phone-first product or responsive proof |

Use `--full-page` only when the complete page is a coherent composition. For most product READMEs, a viewport or element crop is stronger.

Use `--theme dark` only if the app has a real dark theme. Do not emulate dark mode on an app that ignores it and call the result a dark screenshot.

## Scripted actions

Create a JSON file outside the committed media folder when it contains sensitive input. Use fictional values for all demonstrations.

```json
[
  { "action": "click", "selector": "text=New project" },
  { "action": "fill", "selector": "#project-name", "text": "Sample project" },
  { "action": "click", "selector": "button:has-text('Create')" },
  { "action": "wait", "ms": 1200 },
  { "action": "scroll", "y": 640 }
]
```

Supported actions: `click`, `fill`, `press`, `goto`, `wait`, and `scroll`. `press` accepts `key`. `goto` accepts `url`.

Prefer stable roles, labels, and test IDs. Avoid brittle selectors tied to generated class names. Keep the action list short enough to explain in one caption.

## Recording

```bash
node "<skill-dir>/scripts/capture.mjs" "http://127.0.0.1:4173" \
  --out docs/assets --name flow --record 6 --actions actions.json
```

The script writes a WebM recording. Playwright may include a short blank opening while the browser context starts. Inspect it and trim when necessary.

For broad README compatibility, convert a purposeful recording to an optimized GIF. If FFmpeg is available:

```bash
ffmpeg -i docs/assets/flow.webm -vf "fps=12,scale=960:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse" -loop 0 docs/assets/flow.gif
```

Adjust the width for legibility. Keep the result under roughly 5 MB and prefer fewer frames over a large palette. Keep the original WebM only when the project needs it. Put a static screenshot near the GIF.

## Authentication

Use `--storage-state` only with a dedicated demo account. The file can contain session cookies. Store it outside the repository, delete it after capture, and never print its contents.

If authentication is required and no safe demo account exists, capture the public sign-in or onboarding state and state that limitation honestly.

## Privacy pass

Inspect every frame for:

- Names, email addresses, profile photos, and customer identifiers.
- API keys, cookies, signed URLs, and query-string tokens.
- Local filesystem paths and internal hostnames.
- Private repository names, logs, stack traces, and error messages.
- Payment, health, location, or other sensitive records.

Crop, mask, or replace the state before capture. Do not rely on a CSS blur applied after the screenshot.

## Optimization

- Capture at the final display width or 2x that width.
- Prefer PNG for crisp interface text. Use WebP or JPEG only after checking fine text and theme rendering.
- Avoid full-page captures taller than about 2400 px unless the page is truly a poster-like composition.
- Remove redundant states. Keep one hero, one mobile view when useful, and one interaction demo at most.
- Include dimensions and a short manifest next to the assets so they can be regenerated. The capture script keeps only issue counts in that manifest and writes detailed diagnostics to the operating system's temporary folder. Inspect diagnostics before sharing them.

## Standalone live preview

Generate `docs/preview.html` with `make-preview.mjs`. It embeds the real app when framing is allowed and keeps the supplied screenshot visible below the frame as a fallback. The page is separate from the README because GitHub strips iframes.

GitHub displays repository HTML files as source. Publish the generated page and its assets to GitHub Pages or another static host, then use that hosted URL in the README. Verify relative asset paths on the host.

Use a clean deployed URL for public previews. Do not embed credentials, signed URLs, or token-bearing query parameters. A localhost URL works only on the viewer's machine and usually does not belong in a public README.

When customizing the page, preserve:

- A clear title and link to the app.
- A screenshot fallback with descriptive alt text.
- Keyboard-visible focus.
- A responsive iframe with a useful minimum height.
- No autoplaying sound or unnecessary motion.
- Safe URL validation and text insertion.
