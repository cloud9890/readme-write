# Final acceptance checklist

## Evidence

- The product claim matches code, documentation, or a tested flow.
- Every screenshot shows the real app or an explicitly labeled fictional demo state.
- Commands use the repository's actual package manager and scripts.
- Version requirements and local ports are verified.
- Metrics, compatibility claims, and awards have sources.
- No secrets, private URLs, personal data, or absolute local paths appear.

## Visual

- The README has one clear visual idea tied to the product.
- The first screen proves the product before asking the reader to decode it.
- Every image is legible at its displayed width.
- Crops remove irrelevant browser or operating-system chrome.
- Light and dark themes remain readable.
- Phone width has no forced horizontal scrolling.
- The media set is small and every asset earns its space.

## Content

- One H1 introduces the product.
- The first sentence explains who it helps and what changes.
- Sections follow the reader's job rather than the repository's folder structure.
- Quick start reaches a working result.
- Configuration names are accurate and example values are safe.
- Links describe their destinations.
- License and required credits are present.
- No repeated claims, filler adjectives, or misleading placeholders remain.

## Accessibility

- Informative images have useful alt text.
- Decorative images use empty alt text.
- Links remain understandable out of context.
- Color is not the only way a diagram communicates meaning.
- The standalone preview works with keyboard navigation and visible focus.
- The preview respects reduced motion and does not autoplay sound.

## Validation

Run:

```bash
node "<skill-dir>/scripts/verify.mjs" README.md
```

Require zero errors. Review every warning and fix or explicitly accept it. Open the actual assets and the generated preview page. Type checking and link checking do not replace looking at the screenshots.

## Stop conditions

Do not report completion if:

- The app could not be built or inspected and no honest alternative was produced.
- Local media paths are missing.
- A command is guessed.
- A preview contains sensitive data.
- The README contains validation errors.
- The result is only a decorative template with generic product claims.
