# BUILD_E_seed_docs.md — Lane E: Seed Data, Docs, Demo, Submission
> ⚠️ AGENT INSTRUCTIONS: Build ONLY what is listed here. Do not add features, do not infer requirements, do not improve on the spec. If something is unclear, output a comment `// UNCLEAR: [question]` and stop. Do not proceed past unclear points.
> Read BUILD.md first.

## Your scope
seed/SEED.md, docs/README.md, docs/DEMO_SCRIPT.md, docs/SUBMISSION.md. This lane starts on Dec 15 (seed data is needed by every other lane) and finishes last.

## Task 1: seed/SEED.md (write it, then the data is created BY HAND in the demo site UI, ~30 minutes)
SEED.md must contain, with the exact text to paste for each item:
1. Jira project: key SHIP, name "Ship Gate Demo", Scrum or Kanban (either). Create version "v2.1" (unreleased) with this description: two lines, `Spec: <url of the spec page>` and `Decisions: <url of the decision log page>` (fill the real URLs after creating the pages).
2. Confluence space (e.g. key SHIPDOCS) with two pages:
   - "v2.1 Release Spec". Heading "In scope" with requirements: R1 Dashboard export (CSV), R2 Role-based access, R3 Email notifications, R4 Audit log, R5 Search filters. Heading "Out of scope" with items: "Single sign-on login — keywords: sso, single sign-on"; "PDF export — keywords: pdf"; "Mobile app — keywords: mobile".
   - "Decision Log". One table, columns ID | Decision | Status | Keywords. Rows: D1 | Drop SSO from v2.1, revisit in v2.2 | Active | sso; D2 | Export CSV only, no PDF | Active | pdf; D3 | Defer the mobile app | Active | mobile; D4 | Use weekly digests for email | Superseded | digest.
3. Jira issues, all with fixVersion v2.1 (exact summaries, assignees, statuses):
| Key (as created) | Summary | Status | Assignee | Labels | Links |
|------|---------|--------|----------|--------|-------|
| I1 | [R1] Dashboard CSV export | Done | you | | |
| I2 | [R2] Role-based access | In Progress | you | | |
| I3 | [R3] Email notifications | Done | you | | |
| I4 | Add SSO login | In Progress | you | | |
| I5 | Export report as PDF | To Do | you | | |
| I6 | [R5] Search filters | To Do | (unassigned) | | |
| I7 | Polish settings page | To Do | you | | is blocked by I2 |
| I8 | Fix typo in footer | Done | you | | |
Requirement R4 (Audit log) deliberately has NO issue.
4. Link at least one issue (e.g. I1 and I3) to a Confluence page (mention it on a page or add a remote link); leave I2, I4–I8 unlinked. Do this by Dec 16 (graph propagation delay).
5. **Expected findings (BLOCKED)** table. Fill in the real issue keys. Expected: C1 blockers for I2, I4, I5, I6, I7 (every non-done issue); C2 warning for I6 (unowned); C3 blocker for I7 (blocked by open I2); C4 blocker for I4 (SSO dropped) and I5 (PDF dropped); C4 warning for R4 (no issue); C5 blockers for I4 (D1) and I5 (D2); C6 info for each unlinked issue. Superseded D4 produces nothing.
6. **Fix steps** (this is the demo's red-to-green flip, in this order): remove fixVersion v2.1 from I4 and I5 (moved to v2.2); move I6 to v2.2; transition I2 to Done; transition I7 to Done; create issue "[R4] Audit log" as Done with fixVersion v2.1. Result: all v2.1 issues Done, no spec/decision conflicts, R4 covered. Expected result after fixes: READY with only C6 info findings or none. State the exact expected finding set after fixes; if C6 info items remain they do not block READY.

## Task 2: docs/README.md (what the judges read)
Sections, in order: What it is (3 sentences); The problem; What it checks (the six checks in plain English); How it uses the platform (Rovo agent, project page, MCP, Teamwork Graph, one line each, naming the Forge modules); Install and test (judge steps below); Conventions the app expects (BUILD.md conventions 1–5, in plain English); Known limitations (read-only, needs the version-description convention, Preview features).
Judge steps (must be exact and tested by someone fresh): (1) open the install link and install on the judge's site; (2) create or use the provided seed data (link to SEED.md or provide a demo-site description); (3) open the Ship Gate tab or Rovo chat; (4) run "Can we ship v2.1?"; (5) MCP bonus: the admin toggle path recorded by Lane D.

## Task 3: docs/DEMO_SCRIPT.md (video under 4:30, hard limit 5:00)
| Time | Scene | What is on screen | Say (plain English, one idea) |
|------|-------|-------------------|-------------------------------|
| 0:00–0:25 | Problem | The release page with a spec and a decision log side by side | Releases fail because nobody checks the spec and past decisions against the work |
| 0:25–1:30 | Agent | Rovo chat: "Can we ship v2.1?" → BLOCKED | Verdict plus evidence links; point at the SSO finding only a cross-product tool can see |
| 1:30–2:10 | Evidence | Click through to the Confluence decision and the Jira issue | The agent shows its work |
| 2:10–3:00 | Project page | Ship Gate tab: same BLOCKED view, findings table | Same checks, no chat needed |
| 3:00–3:40 | Fix | Perform the fix steps quickly (cut to the finish) | Team resolves findings |
| 3:40–4:05 | Flip | Re-run: READY | Safe to ship |
| 4:05–4:30 | Platform | Quick shots: MCP tool call, Teamwork Graph finding | Forge, Rovo agent, MCP, Teamwork Graph |
Recording rules: screen capture 1080p, voiceover; no copyrighted music; no third-party logos; upload to YouTube as Public. Rehearse the full flow twice before recording.

## Task 4: docs/SUBMISSION.md (the Devpost form, filled in advance)
Title, one-line tagline, category (Apps for Software Teams), bonus selections (Best Agents; Best Atlassian MCP and Best Teamwork Graph only if their go/no-go passed), the text description (from README), "how it meets the technology requirement" paragraph (names the Forge modules used and the Jira, Confluence and Teamwork Graph integrations), YouTube link, installation link, test instructions, and the checklist: video public, link works in a private window, install link works on a second site, form complete, submitted before Dec 22 6pm IST.
Installation link: follow Atlassian's "start sharing your app" instructions linked from the Codegeist rules; test it from another Atlassian account if possible.

## Acceptance criteria
1. Seed data matches SEED.md exactly and the "Expected findings" table is verified against the real action output by Dec 17.
2. A fresh reader can follow README judge steps without asking you anything.
3. Video is under 4:30 and shows the BLOCKED to READY flip end to end.
4. Devpost form submitted, confirmation received, link saved.

## DO NOT
Anything in BUILD.md DO NOT, plus: do not add features to the demo that the app doesn't have; do not claim a bonus whose go/no-go failed; do not use stock music or logos.
