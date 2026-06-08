# Moonweave AI Design System

## Overview

Moonweave AI uses a cinematic research-lab language: moonlit, quiet, technical, original, and embodied. The site should feel like a public doorway into a long-horizon AI systems project, not a generic SaaS page and not a character fan site.

## Visual Thesis

Cinematic Moonlit Research Lab: a layered lunar scene where persona, memory, infrastructure, and embodiment are connected by luminous woven threads.

## Colors

All colors enter the system through `src/styles/tokens.css`.

- Dark mode: deep lunar black, indigo glass, moon milk, lilac halo, cyan thread, blush pulse.
- Light mode: mist white, pearl surface, ink navy, soft lilac, cyan line, pale rose.
- Components must reference semantic tokens only.

## Typography

- Display text uses an editorial serif stack for mythic presence.
- Body text uses a high-readability sans stack for technical clarity.
- Monospace labels use a code-oriented stack for architecture and repository metadata.
- Font sizes use `clamp()` variables in the token file.

## Layout

- Pages use full-bleed cinematic sections with constrained inner content.
- Cards are allowed only for repeated items such as repository entries or log summaries.
- Avoid nested cards and decorative section cards.
- Use stable dimensions for visual systems, moonphase timelines, buttons, and badges.

## Motion

- Motion is slow, layered, and purposeful: lunar drift, thread pulse, and hover reveal.
- All motion must respect `prefers-reduced-motion`.
- No aggressive parallax or motion required for comprehension.

## Components

- Header, footer, language switcher, theme switcher, page hero, scene section, architecture atlas, roadmap orbit, repository constellation, governance boundary, and media provenance badge are core components.
- Buttons and links must have hover, active, and `focus-visible` states.

## Accessibility

- WCAG 2.2 AA is the target.
- Text contrast must be at least 4.5:1 for body text and 3:1 for large text/UI.
- All meaningful images need localized alt text; decorative imagery must be hidden from assistive technology.
- Navigation landmarks and skip links are required.

## Media Rules

- Published media must be `original`, `licensed`, or externally referenced.
- Do not publish unlicensed film/anime screenshots, voices, dialogue, lyrics, music, character images, or recognizable likenesses.
- Synthetic media must be labeled in UI and recorded in `src/content/media`.

## Do

- Make the project name visible in the first viewport.
- Use lunar, woven, node, archive, runtime, and embodied-interface visuals.
- Keep public claims conservative and evidence-oriented.
- Keep governance visibly present in the site structure.

## Do Not

- Use purple-blue gradient SaaS clichés.
- Use unauthenticated media assets.
- Build a character-clone experience.
- Let large blocks of text dominate the homepage.
