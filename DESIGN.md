# Moonweave AI design system

## Purpose

Moonweave AI is the organization. Bringing Project Kaguya to life is its long-term goal. Each engineering project has a specific question, public status and an explanation of what its work might contribute to Project Kaguya. Use the project name for the research program. Refer to her with pronouns when describing her life. The connections between them describe research intent. Verify actual integrations independently before claiming them.

## Visual idea

A crescent made from woven light hangs above a lake. As readers scroll, the shoreline and the sky shift while the introduction gives way to a story and six research questions. The sail, distant lights, stars and water share a horizon. Project artwork has its own space below the introduction. Research notes pair editorial covers with the questions that prompted them. Missing covers use interactive line drawings. Moonlog pairs a date and short description with a small landscape image. About shows the same lake from the shore, with the lights on in an imagined studio.

## Color

`src/styles/tokens.css` defines both palettes. Midnight (#040711), moonlight (#f6f8ff), blue thread (#7aaaff) and periwinkle (#c5c7ff) form the default. Daylight uses porcelain (#f8faff) and ink (#101b32). Use semantic tokens for controls, reading text, focus and boundaries. The static fallback uses light-mode inversion. Live scenes use a separate dawn palette. Shader colors belong to the rendered illustration.

## Type

Instrument Serif roman and italic form the Latin display pair. DM Sans Variable handles navigation, body copy and project names. Simplified Chinese uses self-hosted Noto Sans SC for interface text and Noto Serif SC Medium for the lead story and article title. Use positive tracking, keep short clauses together and allow long titles to wrap at word boundaries. Japanese uses local fonts. Extended text uses a constrained measure, generous leading, native punctuation and local dates. Use tabular figures for temporal controls.

## Layout

The hero fills at least the small viewport height. Main content uses a 1440px maximum width, fluid gutters and a section spacing scale. The header collapses to a disclosure menu at 1060px. The orbit and detail panel stack at 850px. Below 760px, project rows stack. The journal spans up to 1152px for research and 1072px for logs. Filters expand on demand. The track matrix scrolls within its own labeled region.

## Components

- The top bar identifies the organization and the active section. Use one fixed row. On detail pages, keep the crescent home link and replace the wordmark with a named return link. Direct visits lead up one level. Cross-section visits offer a way back to the original page. The selected topic or year belongs to the control in the page.
- Allow one section and one page below the homepage. Change experiment, year and policy in place. Keep the current choice addressable. Do not push history for tab changes. Preserve filters and sort on return. Keep tags searchable without printing them on cards.
- Home shows three square research covers and a denser feed of four development entries. Keep the next cover partially in view on narrow screens. Research uses one ordered set of articles for the gallery and the compact list. Preserve the visible cover when entering an article. Moonlog lists each entry once in reverse date order and offers a month filter in UTC. The newest story has a wide cover. Keep the other rows compact and use that same compact layout throughout filtered or reversed lists. Keep the title and link stationary while the cover and a glint respond to pointer movement. Research moves the selected link to the lead position. Keep the other links in order and the controls stationary. Source covers, titles, dates and summaries from article frontmatter.
- About shows five independent engineering projects converging on one long-term goal. Reserve the height of the tallest project text at each width using shared grid tracks. Keep all five buttons, the connecting lines, the moon and the reading link stationary. Move only the inner label on hover. A separate link opens the project. A separate set of expandable questions connects daily examples to the notes. The studio follows the site theme. Daylight softens the wood and foliage and uses ink blue for the copy.
- Engineering entries open local project pages. Distinguish external links to repositories, releases, packages, demos and evidence. Use the repository index for public branch dates and links.
- Use a contrasting fill for the primary action, a fine outline for secondary actions and visible focus wherever there is hover feedback.
- Use native links and disclosure menus. Search, jump links, previous and next controls supplement these links. Preserve the underlying content when scripts, storage or WebGL are unavailable.

## Interaction and motion

Use 170ms for feedback, 380ms for control movement and 780ms for a full entrance. Supported browsers move the page according to section depth, keep the primary navigation steady and move the active underline. Article covers travel between visible endpoints in 380ms on entry and 320ms on return. Preserve the selected row, filters and scroll position. A canceled transition must leave navigation functional.

Primary navigation keeps the lake and header in place. Fade the foreground over 400ms during loading. Stay above the lake and glide between fixed landmarks. Carry the camera velocity into a new route when interrupted. Leave the destination unobstructed for 380ms after the camera settles. Ease the focus toward the page for 490ms and start the 570ms text entrance 180ms into that fade. Preserve moving water and light through translucent backgrounds in both themes. Reading input can shorten the wait. Scrolling stays on the same shore. Locale changes preserve reading position and skip the journey.

Match the helm to Project Kaguya, the train to engineering, the mountain gondola to research, the lantern gallery to Moonlog and the notebook to About. Keep the crescent whole throughout. The separate interactive viewer starts with a panorama. Zooming and touring stay outside. Only an explicit boarding action dissolves into the first-person camera over 960ms. Visitors can steer or walk along the train aisle. Keep its controls out of the reading view.

The project deck accepts direct selection and timed advances. The architecture map uses 13,824 points and a translucent grid sharing the same two morph buffers. The six parametric forms take their colors from their labels. Dragging changes orientation. Angular velocity decays after release. Pause and reduced motion retain the selected form. Keep reading controls stationary while text changes. The pointer follows an inner ring so the entire sweep clears every label and its keyboard focus outline.

## Cards and diagrams

Project covers occupy alternating spans of a twelve-column grid. Titles, questions and release states remain visible. The cover moves inward to expose its research link on hover or focus. Touch layouts expose the relationship at rest. Keep the front carousel cover linked to the project. Side covers select a project without leaving the homepage.

The five-year diagram connects six categorical rows across five years. Each point has a real research question, a stable fragment and two destinations. Keep the plain table available. Each marker in the repository diagram represents the most recent commit of one repository, grouped by month. Give it a name, a date and an anchor to its repository row.

## Performance and fallbacks

The production build makes responsive local WebP variants and subsets the two Chinese typefaces from the site content. Defer the fallback illustrations and secondary covers. Fonts are self-hosted. Three.js loads dynamically for a visible scene with a working WebGL 2 context and no reduced-motion request. A separate SVG map and the three still illustrations preserve the composition. Animation loops stop offscreen or in a hidden document. The lake uses one scene with two cameras. Its reflection pass uses a smaller render target. Reduce detail under sustained load and select a smaller initial mesh for software WebGL.

Keep the header transparent at every scroll position. Blur only the passing content beneath the navigation, feathering the lower edge. Keep the navigation transition on the inner row so it cannot isolate the backdrop. On the home page, center the wordmark, wish, controls and crescent on the same axis. The light theme uses its own translucent palette for each of the six forms.

All pages share a single WebGL canvas, a camera route and an optional audio context. The full-window lake view moves the existing scene and controls into a native dialog. Arrow keys pan unless focus is on a control. The slider changes illumination independently of the site theme. Escape closes an open picker first, then returns to the page. Keep the native filter fields as the source of truth for search parameters, restored state and reset. Enable sound by default, start it on the first interaction when autoplay is restricted, and remember an explicit mute. Keep the sound control available independently of motion and preserve the same audio context during scrolling and client-side navigation. Plain HTML retains navigation, research content and project links if scripts fail.

## Accessibility

The target is WCAG 2.2 AA. Provide a skip link, visible focus, accessible controls and native language names. Search supports Ctrl/Cmd + K, arrows, Enter and Escape. Tabs support arrows, Home and End. Reduced motion disables automatic movement and animated page transitions. Decorative artwork stays out of the accessibility tree. The surrounding text conveys all project information.

## Evidence and provenance

Separate the roadmap from completed milestones. Cite primary sources for versions and claims. Keep private work outside the public index. Maintain English, simplified Chinese and Japanese routes together.

Use original or appropriately licensed media. The footer links to the localized AI-art disclosure. Record provenance in `src/content/media` and generation notes in [visual sources](docs/visual-sources.md). Do not distribute restricted portraits, voices, characters, performances or third-party template files.

## Verification

Build the static site before testing. Use `pnpm test:e2e` for Chromium or `pnpm exec playwright test --browser=all` with all three engines installed. Check mobile and desktop visually in both themes. Automated checks supplement manual review.
