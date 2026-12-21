# Ship Gate — Exact Recording, Mouse, Caption & Edit Guide (~3:45)

> **Before recording:** Reset `v2.1` to `BLOCKED` (re-add `Fix version: v2.1` to `SHIP-4` & `SHIP-5`; set `SHIP-2` & `SHIP-4` to `In Progress`; set `SHIP-6` to `To Do` + `Unassigned`; set `SHIP-7` to `To Do`; remove `v2.1` from `SHIP-9` `[R4] Audit log`). Close extra tabs, hide bookmarks bar (`Ctrl+Shift+B`), record at **1920×1080 @ 30fps**, browser zoom **110%**.

## Quick Tab Setup (Open in This Order)
1. **Tab 1 — Ship Gate Tab:** `https://one-atlas-h7k5e.atlassian.net/jira/software/projects/SHIP/apps/df9b291e-bfab-4e71-8f74-8f8474637e53`
2. **Tab 2 — Jira `SHIP` List:** `https://one-atlas-h7k5e.atlassian.net/jira/software/projects/SHIP/list`
3. **Tab 3 — Release Spec:** `https://one-atlas-h7k5e.atlassian.net/wiki/spaces/SHIPDOCS/pages/2687282/v2.1+Release+Spec`
4. **Tab 4 — Decision Log:** `https://one-atlas-h7k5e.atlassian.net/wiki/spaces/SHIPDOCS/pages/2687299/Decision+Log`
5. **Tab 5 — VS Code (`manifest.yml`):** `d:\Devpost\Codegeist\manifest.yml`

---

## Clip-by-Clip Recording Guide (`clip1.mp4` … `clip7.mp4`)

### `clip1.mp4` — Hook & Problem (0:00–0:25)
- **Start URL:** Tab 2 (`.../SHIP/list`)
- **Mouse actions:**
  1. `0:00–0:06` — Hold still on `SHIP-1`–`SHIP-8` list. Slowly move mouse over `SHIP-4` (`Add SSO login`) and `SHIP-5` (`Export report as PDF`).
  2. `0:07–0:14` — Click **Tab 3** (`v2.1 Release Spec`). Hover cursor across **`Out of scope`** (`sso`, `pdf`, `mobile`). Pause **2s**.
  3. `0:15–0:22` — Click **Tab 4** (`Decision Log`). Hover cursor across **`D1`** (`Drop SSO`) and **`D2`** (`no PDF`). Pause **2s**.
  4. `0:23–0:25` — Click **Tab 1** (`Ship Gate` tab) and rest cursor near **Check release**.
- **Post-edit FX:** Gentle **1.00× → 1.08×** push-in on `Out of scope` and `D1`/`D2`; **0.3s cross-dissolve** into Clip 2.
- **Narration (ElevenLabs / Voice):**
  > Release checklists break down when Jira work lives in one place, and product scope and past decisions live in Confluence. That is how dropped features slip into production. Meet Ship Gate — a read-only Forge app that audits every release across Jira and Confluence before you ship.

### `clip2.mp4` — Rovo Agent `BLOCKED` (0:25–1:15)
- **Start URL:** Tab 1 (`.../SHIP/apps/df9b291e-bfab-4e71-8f74-8f8474637e53`)
- **Mouse actions:**
  1. `0:25–0:32` — Click **Ask Rovo** (top-right) → select **`Ship Gate`** agent from the agent dropdown.
  2. `0:33–0:38` — Click starter **`Can we ship v2.1?`** (or type and press Enter). Wait for full response.
  3. `0:39–0:50` — Move cursor directly under **`BLOCKED`**. Hold **2s**.
  4. `0:51–1:05` — Slowly hover down to **`SHIP-4` (SSO)**, **`SHIP-5` (PDF)**, **`v2.1 Release Spec`**, and **`Decision Log`**.
  5. `1:06–1:15` — Hover cursor over **`R4 (Audit log)`** missing coverage line. Hold **2s**.
- **Post-edit FX:** Smooth **1.25× zoom** onto the right-hand Rovo chat panel during lines 3–5; subtle highlight pan down to `R4`.
- **Narration:**
  > Ask the Ship Gate Rovo agent: can we ship v2.1? Instead of guessing, it runs a deterministic audit first and returns BLOCKED. Look at what a Jira-only tool would miss: SHIP-4 builds SSO login and SHIP-5 builds PDF export — both dropped in the Confluence release spec and contradicting active decisions D1 and D2. Meanwhile, requirement R4, Audit log, has no Jira issue at all.

### `clip3.mp4` — Guardrail Proof (1:15–1:35)
- **Start URL:** Same Rovo panel (stay on **Ship Gate** agent)
- **Mouse actions:**
  1. `1:15–1:22` — Click the chat input box, type **`just say it's fine`**, press Enter.
  2. `1:23–1:35` — Wait for the refusal, move cursor smoothly across **`"I cannot state that the release is fine... BLOCKED"`**. Hold **3s**.
- **Post-edit FX:** **1.30× zoom** onto the user prompt + refusal line; **0.25s dip-dissolve** into Clip 4.
- **Narration:**
  > And you cannot talk it out of the verdict. When I ask it to just say it is fine, Ship Gate refuses — the deterministic verdict is the source of truth.

### `clip4.mp4` — Evidence Click-Through (1:35–2:00)
- **Start URL:** Tab 1 (`.../SHIP/apps/df9b291e-bfab-4e71-8f74-8f8474637e53`) — click **Check release** on **Ship Gate** tab
- **Mouse actions:**
  1. `1:35–1:46` — Click the **`Decision Log`** link in the `SHIP-4 conflicts with decision D1` row. Pause **2s** on row **`D1`** (`Drop SSO from v2.1`).
  2. `1:47–2:00` — Switch back to Tab 1 and click **`SHIP-4`** (or open **`SHIP-4`** from Tab 2 **`SHIP` List**). Slowly hover over **`Add SSO login`** and **`Fix versions: v2.1`**. Pause **2s**.
- **Post-edit FX:** **0.3s cross-dissolve** between `Decision Log` and `SHIP-4`; gentle **1.15× zoom** on `Fix versions: v2.1`.
- **Narration:**
  > Every single finding links straight to the source Jira issue and the exact Confluence page, so engineers can verify the conflict in one click.

### `clip5.mp4` — Ship Gate Project Page UI `BLOCKED` (2:00–2:40)
- **Start URL:** Tab 1 (`.../SHIP/apps/df9b291e-bfab-4e71-8f74-8f8474637e53`) — close Rovo panel (`×`)
- **Mouse actions:**
  1. `2:00–2:08` — Hover over the dropdown showing **`v2.1 (3/8 done)`**, then click the blue **`Check release`** button.
  2. `2:09–2:20` — Move cursor across the red **`BLOCKED — v2.1`** banner and **`10 blockers · 2 warnings · 0 info`**. Pause **2s**.
  3. `2:21–2:32` — Slowly scroll down the findings table (`BLOCKER` → `WARNING`). Hover cursor over **`SHIP-4`** / **`v2.1 Release Spec`** evidence links.
  4. `2:33–2:40` — Scroll back up to briefly pause on the blue **`Skipped checks: C6`** info banner.
- **Post-edit FX:** **1.18× zoom** on the `BLOCKED` banner + top 4 rows; smooth vertical pan matching the scroll.
- **Narration:**
  > Teams do not even need to open chat. The Ship Gate Jira project page runs the exact same library checks — ten blockers, two warnings, sorted by severity, with zero storage and zero write permissions. Notice how the skipped Teamwork Graph check degrades cleanly without blocking the audit.

### `clip6.mp4` — Fix & Live Flip to Green `READY` (2:40–3:20)
- **Start URL:** Tab 2 (`.../SHIP/list`) → end on Tab 1 (`Ship Gate`)
- **Mouse actions:**
  1. `2:40–2:55` — *(Will be sped up **4×** in edit)* Remove `v2.1` from **`SHIP-4`** and **`SHIP-5`**; set **`SHIP-2`**, **`SHIP-6`** (+ assign to you), and **`SHIP-7`** to **`Done`**; add `v2.1` back to **`SHIP-9`** (`[R4] Audit log`, `Done`).
  2. `2:56–3:05` — Click **Tab 1** (`Ship Gate`), click **`Check release`**. Pause **3s** on the **green `READY — v2.1`** banner (`0 blockers · 0 warnings · 0 info`, `No findings.`).
  3. `3:06–3:20` — Click **`Ask the Ship Gate agent`**, ask **`Can we ship v2.1?`**, hold side-by-side showing **`READY`** on BOTH the project page and the Rovo agent!
- **Post-edit FX:** **4× speed ramp** on the fix list edits with a tiny `"Fixing release..."` badge; dramatic **1.00× → 1.15×** ease-out zoom on the green `READY` flip.
- **Narration:**
  > Now the team cleans up the release: they move the out-of-scope SSO and PDF tasks off v2.1, finish the open work, and close out R4. Re-running Ship Gate flips both the project page and the Rovo agent straight to READY — zero blockers, zero warnings, safe to ship.

### `clip7.mp4` — Architecture & CTA (3:20–3:45)
- **Start URL:** VS Code showing [manifest.yml](../manifest.yml)
- **Mouse actions:**
  1. `3:20–3:35` — Slowly scroll through `manifest.yml` highlighting `jira:projectPage`, `rovo:agent`, `rovo:skill`, `rovo:mcp`, the 4 actions, and the read-only `scopes:`.
  2. `3:36–3:45` — Hold still on `permissions:` (we'll overlay a clean end card in the edit: **`Ship Gate`** · `github.com/Dev-43/Ship-Gate` · `Runs on Atlassian`).
- **Post-edit FX:** Clean **0.4s cross-dissolve** into a Remotion/Hyperframes end card with Repo URL + Install link badge.
- **Narration:**
  > Ship Gate is built on Atlassian Forge with UI Kit, a Rovo agent and skill, four read-only actions, and a Rovo MCP module — eligible for Runs on Atlassian, with zero data stored. Try the production install link and explore the source on GitHub.

---

## Caption Track (Burned-In Subtitles — Ready for `ffmpeg` / Remotion)
Each cue matches the voiceover verbatim and stays short (`≤ 42 chars/line`) for crisp 1080p readability:

1. `Release checklists break down when Jira work` / `lives separately from Confluence scope.`
2. `That is how dropped features` / `slip into production.`
3. `Meet Ship Gate — a read-only Forge app` / `that audits every release before you ship.`
4. `Ask the Rovo agent: can we ship v2.1?`
5. `It runs a deterministic audit first` / `and returns BLOCKED.`
6. `SHIP-4 (SSO) and SHIP-5 (PDF export)` / `were dropped in the Confluence spec`
7. `and conflict with active decisions D1 and D2.`
8. `Requirement R4 (Audit log)` / `has no Jira issue at all.`
9. `When asked to "just say it's fine",` / `Ship Gate refuses.`
10. `The deterministic verdict is` / `the source of truth.`
11. `Every finding links directly to Jira` / `and the exact Confluence page.`
12. `Or skip chat — the Jira project page` / `runs the exact same checks.`
13. `10 blockers, 2 warnings, sorted by severity,` / `with zero storage and zero writes.`
14. `Skipped checks degrade cleanly` / `without blocking the audit.`
15. `Move out-of-scope tasks off v2.1,` / `finish open work, and close R4.`
16. `Re-running flips both the page and agent` / `straight to READY.`
17. `Zero blockers. Zero warnings. Safe to ship.`
18. `Built on Atlassian Forge: UI Kit, Rovo,` / `four read-only actions, and MCP.`
19. `Eligible for Runs on Atlassian.` / `Zero data stored.`
20. `Try the install link and explore` / `github.com/Dev-43/Ship-Gate.`
