# BUILD_C_ui.md — Lane C: Jira Project Page UI
> ⚠️ AGENT INSTRUCTIONS: Build ONLY what is listed here. Do not add features, do not infer requirements, do not improve on the spec. If something is unclear, output a comment `// UNCLEAR: [question]` and stop. Do not proceed past unclear points.
> Read BUILD.md first.

## Your scope
The jira:projectPage block (key ship-gate-page), src/resolvers/index.js, src/frontend/index.jsx. UI Kit only (@forge/react). There is NO Forge module for Jira's Releases page, so the project page tab is the UI.

## Screen (one screen, no routing)
Top to bottom:
1. Heading "Ship Gate" and one line of help text: "Check whether a release is safe to ship."
2. Version selector (dropdown), populated by resolver getReleases for the current project key (take it from the Forge context). Shows version name and "N/M done". Default: the first version.
3. Button "Check release". Disabled while loading. Shows a spinner while running.
4. After a result:
   a. Verdict banner: a large status component. READY = success style, AT_RISK = warning style, BLOCKED = danger style. Text: the verdict, plus "N blockers · N warnings · N info" and the generated time.
   b. If checksSkipped is non-empty: a small info message listing each skipped check and reason.
   c. Findings table with columns: Severity (status lozenge) | Finding (title, with detail underneath) | Evidence (links, open in new tab). Grouped and sorted exactly as in the report. No pagination.
   d. Button "Ask the Ship Gate agent". Behavior: if the Forge bridge offers a documented way to open Rovo chat with an agent and a prefilled prompt, use it with the prompt "Can we ship <version>?"; if no documented way exists, hide the button and show nothing in its place. Do NOT try undocumented methods. If unsure: `// UNCLEAR`.
5. Empty state: if the project has no unreleased versions, show "No unreleased versions in this project."
6. Error state: if the resolver returns the error object, show its message in an error message component with a Retry button.

## Resolvers (frozen contract in BUILD.md)
- getReleases({projectKey}) and getReport({projectKey, versionName}). Both call Lane A's lib functions directly (verdict.js, jira.js). The UI never calls actions.

## Components allowed
Heading, Text, Button, Select, Spinner, Lozenge, DynamicTable (or Table), Link, SectionMessage, Stack, Inline, Box. No other component libraries, no custom CSS files, no icons that require extra packages.

## Acceptance criteria
1. The "Ship Gate" tab appears in the project navigation on the demo site.
2. Selecting v2.1 and clicking Check release shows BLOCKED with the same findings as the action output.
3. Every evidence link opens the correct Jira issue or Confluence page.
4. After the SEED.md fix steps, the same click shows READY with an empty findings table (show "No findings." text).
5. Error and empty states render without a crash.
6. Looks clean enough to be screen-recorded at 1080p without scrolling for the BLOCKED state (up to 8 findings).

## DO NOT
Anything in BUILD.md DO NOT, plus: no settings screen, no history, no charts, no export button, no tabs inside the page, no dark-mode work, no animation.
