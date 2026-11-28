# Copy that sounds like the repository

## Voice

Write like a capable maintainer explaining the project to a peer. Be plain, specific, and confident only where the code supports it.

Use:

```text
[Product] turns [input] into [output] for [audience].
```

Follow with one sentence about the meaningful difference. Prefer concrete nouns and verbs.

Avoid: elevate, seamless, unleash, cutting-edge, next-generation, revolutionary, passion, pixel-perfect, "where X meets Y," and "not just X, but Y."

Use sentence case. Avoid em dashes and emojis unless they already belong to the product or the maintainer explicitly uses them.

## Claims ledger

Before publishing, classify each claim:

| Type | Rule |
|---|---|
| Code-verifiable | State it and point to the relevant command, API, or path. |
| Measured | Include the environment, method, and date when relevant. |
| User-visible | Show it in a real screenshot or demo. |
| Planned | Label it as planned and link to an issue or roadmap if one exists. |
| Unknown | Omit it or mark it clearly for the owner to replace. |

Never convert aspirations into present-tense features. Never invent downloads, stars, customers, testimonials, benchmarks, awards, or compatibility.

## Section jobs

### Identity

One H1 and one sentence. Add only navigation that helps a reader jump to a substantial section.

### Problem and answer

Describe the user's situation before listing capabilities. Two short paragraphs are usually enough.

### Capabilities

Use three to five items when the list is short. Give each a bold noun or verb and one sentence of proof. Link to docs for depth. Do not repeat the same claim in slightly different words.

### Core flow

Use three steps when order matters. Start each with an action verb and name the actual command, screen, or API.

### Quick start

Include prerequisites, installation, required configuration, and the run command. Copy commands from manifests or documentation. Use the smallest path that reaches a working result.

### Configuration

Show only non-secret variable names and safe example values. Link to the authoritative example file. Never fill in real tokens.

### Development

Separate contributor setup from user installation. Include only commands that exist.

### License and credits

Use the actual license name and path. Preserve attribution required by dependencies, assets, fonts, or contributors.

## Honest placeholders

When an owner must supply a fact, use a visible marker such as `Replace with the deployed app URL` rather than a plausible fake. List every marker in the delivery report.

For invented demo data in screenshots, use an obvious fictional identity and never imitate a real customer. Do not present mock data as production analytics.

## Editing pass

Read the README aloud. Remove any sentence that could describe any other project. Collapse repeated introductions. Replace vague adjectives with behavior. Make every link label describe its destination.
