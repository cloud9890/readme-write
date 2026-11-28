# GitHub rendering constraints

## Markdown and HTML

- GitHub sanitizes HTML. Scripts, forms, most iframes, and arbitrary style attributes do not belong in a README.
- Use raw HTML sparingly for image sizing, alignment, details, and simple tables.
- Test on both the GitHub light and dark themes. Do not rely on a theme-specific background behind the whole README.
- Avoid fixed-width containers that force horizontal scrolling on a phone.
- Use real Markdown headings and links so the outline, anchors, and navigation remain accessible.

## Images

- Use repository-relative paths such as `docs/assets/overview.png`.
- Add descriptive alt text to every informative image. Use empty alt text only for decoration.
- Prefer PNG for interface screenshots, WebP when the target renderer supports it, JPEG for photographs, and SVG for genuine diagrams.
- GitHub does not reliably animate SVG. Use GIF for an inline animated demo when broad compatibility matters.
- Do not use remote images as the only copy of project evidence. Hotlinking can break and can leak private hosting activity.
- Avoid huge full-page screenshots. They load slowly and shrink important text into illegibility.
- Keep an individual asset below roughly 2 MB when possible and the full media set below roughly 8 MB.

## SVG

- Do not depend on JavaScript, CSS animations, external stylesheets, or remote fonts.
- Do not use `foreignObject` for critical text; support varies across renderers.
- Convert text to paths only after checking the result and preserving a text source elsewhere.
- Set an explicit `viewBox`, width, height, and accessible title.
- Check dark theme contrast. Transparent SVG diagrams need strokes and fills that work on both themes.

## GIF and video

- Keep GIFs short, purposeful, and muted. Optimize the palette and frame rate.
- Provide a static poster or screenshot next to an animation.
- GitHub does not reliably inline WebM or MP4 in README Markdown. Link to a hosted video or the live-preview page when using video.
- Respect reduced motion in the standalone preview page. A README cannot control a GIF through CSS, so avoid constant motion when a still image communicates enough.

## Links

- Use anchors for README sections and relative paths for repository files.
- Prefer `http://127.0.0.1:PORT` for local instructions. `localhost` can behave differently across environments.
- Do not include signed URLs, query-string secrets, private network hostnames, or temporary tunnel credentials.
- Check case-sensitive paths. This matters when a repository is opened on Linux or macOS.

## Compatibility

GitHub-flavored Markdown supports tables, task lists, fenced code, Mermaid, details, and a subset of HTML. npm and other renderers may support less. Keep the core explanation in portable Markdown.
