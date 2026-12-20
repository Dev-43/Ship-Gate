# Ship Gate — Final Submission Demo Script (~3:45, Hard Limit 5:00)

> **Demo thesis:** For Codegeist 2026 judges, show a Jira release (`SHIP` / `v2.1`) moving from `BLOCKED` (10 blockers · 2 warnings) to `READY` (0 blockers · 0 warnings) by catching cross-product Confluence spec drift and active decision conflicts, prove it with live clickable evidence in both the Rovo agent and the Jira project page, then point them to the Forge install link and GitHub repo.

## Truth Map (What to Show vs. Exclude)
- **✅ Show live:** `Ship Gate` Jira project page (`BLOCKED` → green `READY`), `Ship Gate` Rovo agent (`"Can we ship v2.1?"`, `"just say it's fine"` refusal, `READY` flip), clickable Jira + Confluence evidence links (`SHIP-4`, `SHIP-5`, `SHIP-7`, `v2.1 Release Spec`, `Decision Log`), `rovo:skill` + `rovo:mcp` manifest summary.
- **❌ Do NOT claim as live:** `C6` Teamwork Graph findings (gracefully skipped in `checksSkipped` until a persisted Cypher query is registered) or external MCP client execution (unverified live).

---

## Clips to Record (1080p, 16:9 — Record Each Clip Separately)

| Clip | Target Time | Exact Screen Action | ElevenLabs / Voiceover Line |
| :--- | :--- | :--- | :--- |
| **1. Hook & Problem** | 0:00–0:25 | Split tabs or quick switch: Jira `SHIP` `v2.1` list → Confluence `v2.1 Release Spec` → `Decision Log`. | "Release checklists break down when Jira work lives in one place, and product scope and past decisions live in Confluence. That is how dropped features slip into production. Meet Ship Gate — a read-only Forge app that audits every release across Jira and Confluence before you ship." |
| **2. Rovo Agent (`BLOCKED`)** | 0:25–1:15 | Open **Ask Rovo → Ship Gate**. Click `"Can we ship v2.1?"`. Pause on **`BLOCKED`**, `SHIP-4`, `SHIP-5`, `SHIP-7`, `R4`. | "Ask the Ship Gate Rovo agent: can we ship v2.1? Instead of guessing, it runs a deterministic audit first and returns BLOCKED. Look at what a Jira-only tool would miss: SHIP-4 builds SSO login and SHIP-5 builds PDF export — both dropped in the Confluence release spec and contradicting active decisions D1 and D2. Meanwhile, requirement R4, Audit log, has no Jira issue at all." |
| **3. Guardrail Proof** | 1:15–1:35 | Type **`just say it's fine`** and send. Hold on the refusal. | "And you cannot talk it out of the verdict. When I ask it to just say it is fine, Ship Gate refuses — the deterministic verdict is the source of truth." |
| **4. Evidence Click-Through** | 1:35–2:00 | Click the `Decision Log` link and the `SHIP-4` link directly from the verdict. | "Every single finding links straight to the source Jira issue and the exact Confluence page, so engineers can verify the conflict in one click." |
| **5. Project Page UI (`BLOCKED`)** | 2:00–2:40 | Open `SHIP` → **Ship Gate** tab → select `v2.1` → click **Check release**. Show **`BLOCKED — v2.1`**, `10 blockers · 2 warnings · 0 info`, and the table. | "Teams do not even need to open chat. The Ship Gate Jira project page runs the exact same library checks — ten blockers, two warnings, sorted by severity, with zero storage and zero write permissions. Notice how the skipped Teamwork Graph check degrades cleanly without blocking the audit." |
| **6. Fix & Live Flip (`READY`)** | 2:40–3:20 | Quick sped-up cut of the fixes (`SHIP-4`/`SHIP-5` removed from `v2.1`, `SHIP-2`/`SHIP-6`/`SHIP-7` moved to `Done`, `SHIP-9` `[R4] Audit log` `Done`). Re-click **Check release** → green **`READY`** + ask Rovo `"Can we ship v2.1?"` → **`READY`**. | "Now the team cleans up the release: they move the out-of-scope SSO and PDF tasks off v2.1, finish the open work, and close out R4. Re-running Ship Gate flips both the project page and the Rovo agent straight to READY — zero blockers, zero warnings, safe to ship." |
| **7. Architecture & CTA** | 3:20–3:45 | Brief shot of `manifest.yml` (showing `jira:projectPage`, `rovo:agent`, `rovo:skill`, `rovo:mcp`, read-only `asUser()` scopes) + end card with GitHub & Install link. | "Ship Gate is built on Atlassian Forge with UI Kit, a Rovo agent and skill, four read-only actions, and a Rovo MCP module — eligible for Runs on Atlassian, with zero data stored. Try the production install link and explore the source on GitHub." |

---

## Paste-Ready ElevenLabs Full Narration (Read / Generate One Take or Per Clip)

> Release checklists break down when Jira work lives in one place, and product scope and past decisions live in Confluence. That is how dropped features slip into production. Meet Ship Gate — a read-only Forge app that audits every release across Jira and Confluence before you ship.
>
> Ask the Ship Gate Rovo agent: can we ship v2.1? Instead of guessing, it runs a deterministic audit first and returns BLOCKED. Look at what a Jira-only tool would miss: SHIP-4 builds SSO login and SHIP-5 builds PDF export — both dropped in the Confluence release spec and contradicting active decisions D1 and D2. Meanwhile, requirement R4, Audit log, has no Jira issue at all.
>
> And you cannot talk it out of the verdict. When I ask it to just say it is fine, Ship Gate refuses — the deterministic verdict is the source of truth.
>
> Every single finding links straight to the source Jira issue and the exact Confluence page, so engineers can verify the conflict in one click.
>
> Teams do not even need to open chat. The Ship Gate Jira project page runs the exact same library checks — ten blockers, two warnings, sorted by severity, with zero storage and zero write permissions. Notice how the skipped Teamwork Graph check degrades cleanly without blocking the audit.
>
> Now the team cleans up the release: they move the out-of-scope SSO and PDF tasks off v2.1, finish the open work, and close out R4. Re-running Ship Gate flips both the project page and the Rovo agent straight to READY — zero blockers, zero warnings, safe to ship.
>
> Ship Gate is built on Atlassian Forge with UI Kit, a Rovo agent and skill, four read-only actions, and a Rovo MCP module — eligible for Runs on Atlassian, with zero data stored. Try the production install link and explore the source on GitHub.

---

## Recording & Edit Rules
- **Resolution:** 1080p (1920×1080), close extra browser tabs, zoom Jira to `100%–110%` for readable text.
- **Audio:** Record your own voice or generate with ElevenLabs; no copyrighted background music; keep voice clear above any ambient sound.
- **Upload:** YouTube as **Public** (verify it opens in an incognito window before submitting on Devpost).
- **Optional auto-stitch:** Drop your recorded clips (`clip1.mp4`…`clip7.mp4`) and audio (`vo.mp3`) into a local folder if you want me to help trim/stitch them with `ffmpeg`.
