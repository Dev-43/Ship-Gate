---
trigger: always_on
description: Enforce granular, atomic git commits across the Ship Gate codebase instead of 4-5 large batched commits.
---

# Granular Git Commits Rule

Never lump an entire lane, feature, or multi-file change into 4–5 giant commits. Every logical unit of work MUST be committed separately as soon as it is written and verified.

## Commit Granularity Standard
- **One logical unit per commit:** A single module, a single check/function group, a single manifest module block, a single UI section/resolver, or a single documentation file.
- **Target cadence:** Expect 20–40+ small, clean commits across the project lifecycle—not 4–5 milestone dumps.
- **Never mix lanes or concerns:** Do not combine `manifest.yml` scope edits with `src/lib/` logic, or `src/frontend/` UI with `docs/`, in the same commit.

## Required Commit Breakdown (Examples by Lane)
- **Setup & Skeleton:**
  1. `chore(init): scaffold forge ship-gate app`
  2. `docs(plan): add build and integration specs`
  3. `chore(manifest): stub frozen module keys and base scopes`
- **Lane A (`src/lib/` & `src/actions/`):**
  - Commit each library module separately (`feat(jira): ...`, `feat(confluence): ...`, `feat(checks): implement C1-C3`, `feat(checks): implement C4-C5`, `feat(verdict): assemble ReadinessReport`).
  - Commit each action separately (`feat(actions): add list-releases`, `feat(actions): add get-readiness-verdict`, `feat(actions): add get-spec-context`, `feat(actions): add get-decisions`).
  - Commit manifest action/scope updates separately (`chore(manifest): wire action modules`).
- **Lane B (`rovo:agent` & `rovo:skill`):**
  - Commit `skills/ship-gate-playbook/SKILL.md` separately from `manifest.yml` `rovo:agent` / `rovo:skill` blocks.
- **Lane C (`src/resolvers/` & `src/frontend/`):**
  - Commit `src/resolvers/index.js` (`getReleases`, `getReport`) separately from `src/frontend/index.jsx` UI components and `manifest.yml` `jira:projectPage` updates.
- **Lane D (`src/lib/graph.js` & `rovo:mcp`):**
  - Commit `src/lib/graph.js` (C6), `manifest.yml` TWG scopes, and `rovo:mcp` block as separate commits.
- **Lane E (`seed/` & `docs/`):**
  - Commit `seed/SEED.md`, `docs/README.md`, `docs/DEMO_SCRIPT.md`, and `docs/SUBMISSION.md` individually.

## Commit Hygiene
1. Use Conventional Commits: `<type>(<scope>): <short imperative summary>` (e.g., `feat(checks): add C4 spec drift rules`, `fix(confluence): handle missing Spec URL`).
2. Stage only the files belonging to that single unit (`git add <file1> <file2>`), never blind `git add .` across unrelated work.
3. Run `forge lint` (when `manifest.yml` or `src/` changes) before committing so every commit leaves the repo in a valid state.
4. Use `rtk.exe git ...` when running git commands from the agent shell.
