# Art direction inside a README

GitHub is not a canvas. The design comes from crop, sequence, spacing, labels, typography available in Markdown, and the quality of the evidence. Use the app's own visual language instead of decorating it with unrelated gradients.

## Find the anchor

Choose one real object or behavior from the product:

- A timeline for scheduling or monitoring.
- A patch or diff for versioned work.
- A field notebook for research.
- A console for a developer tool.
- A ledger for finance.
- A map or route for logistics.
- A waveform or score for audio.
- A specimen sheet for a component library.

Derive at least four decisions from it: hero crop, section order, labels, image framing, diagram shape, and demo pacing. Do not borrow a domain metaphor that misdescribes the software.

## Composition patterns

### The control room

Use for observability, infrastructure, finance, and operations.

- Lead with the densest useful real dashboard state.
- Put the command or trigger next to the result.
- Use compact uppercase labels only when they match the product.
- Follow with incident, alert, or metric explanations grounded in real UI.
- Avoid making the screenshot so wide that its text becomes unreadable.

### The workbench

Use for editors, design tools, terminals, and creative software.

- Show the working surface, not a marketing landing page.
- Pair one finished output with the short interaction that produced it.
- Use details blocks for advanced commands and shortcuts.
- Keep tool chrome visible when it explains the workflow.

### The field guide

Use for research, knowledge, and learning products.

- Sequence evidence: question, workspace, finding, export.
- Use real annotations or captions beneath each frame.
- Prefer asymmetric images and concise side notes over feature cards.
- Do not invent citations or user research.

### The product specimen

Use for component libraries, APIs, and packages.

- Show the smallest useful example before the full surface.
- Place input, code, and output in a deliberate reading order.
- Keep API names exact and examples executable.
- Use a specimen strip of real variants rather than decorative logos.

### The before/after

Use only when the repository proves a meaningful change.

- Use the same crop, data, and scale on both sides.
- Explain the input and the measured or visible outcome.
- Never imply a performance gain without evidence.
- Avoid destructive or embarrassing "before" imagery.

## Palette and images

- Let the real interface supply the color. Sample two or three colors from it for captions or diagrams.
- Do not recolor the app to fit the README.
- Use transparent PNGs only when the interface has intentional transparency. Otherwise choose a deliberate solid background.
- Test on GitHub light and dark themes. Avoid thin white borders that disappear in light mode and thin black borders that disappear in dark mode.
- Keep screenshots at 1x or 2x density with a CSS width no larger than about 1200 px.
- Crop browser chrome unless the browser context is part of the product. A caption can name the viewport instead.

## Typography and hierarchy

GitHub controls body typography. Create hierarchy with heading depth, whitespace, horizontal rules, tables, details blocks, and image scale.

- Use one H1.
- Use a short italic deck only if the repository already has a comparable voice.
- Keep headings informative: "Run the local index" beats "Getting Started."
- Avoid giant raw HTML headings. They often break mobile rendering and theme consistency.
- Use inline code for commands, paths, flags, and API identifiers, not for ordinary emphasis.

## Signature media

Pick one:

1. A single unusually clear hero frame.
2. A three-frame sequence that explains the core flow.
3. A short interaction demo with a static poster.
4. A real before/after pair.
5. An architecture or dependency diagram that answers a recurring question.

Everything else should support it. Two excellent screenshots beat eight repetitive ones.

## Genericness test

Replace these defaults if they do not come from the product:

- A centered gradient banner with the repository name twice.
- Six shields in two rows.
- Three equal cards with rocket, lightning, and sparkle icons.
- A Mermaid diagram whose nodes merely repeat the tech stack.
- A giant full-page screenshot with unreadable text.
- Decorative ASCII art unrelated to the domain.
- An animated GIF whose only purpose is movement.

If a similar prompt would produce the same README, tighten the anchor or remove the decoration.
