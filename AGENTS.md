---
description: Project-wide agent instructions and required skills map for Ship Gate (Codegeist 2026).
---

# AGENTS.md — Ship Gate (Codegeist 2026)

## Project & Spec Authority
- **Source of truth:** `BUILD.md` (contracts, data models, frozen keys, DO NOT list, fallbacks), `INTEGRATION.md`, and the lane files (`BUILD_A_actions.md` through `BUILD_E_seed_docs.md`).
- **Strict scope:** Build ONLY what is specified in `BUILD.md` and the active lane file. Do not add features, packages, storage, env vars, or `asApp` calls. If something is unclear, output `// UNCLEAR: [question]` and stop.
- **Tech stack:** Forge Node.js runtime (`forge create` default), `@forge/react` (UI Kit only, no Custom UI), `@forge/api` (`asUser()` only), `@forge/resolver`, `@forge/bridge`.
- **Commits:** Follow `.agents/rules/granular-commits.md` — commit every small logical unit immediately; never batch a whole lane into 4–5 giant commits.

---

## Skills to Use in This Project

Read and apply the relevant `SKILL.md` before starting work in any lane:

### 1. All Lanes (Core Coding, Security & CLI)
| Skill | Path | When / Why |
| :--- | :--- | :--- |
| `ponytail` | `C:\Users\btm9d\.gemini\config\skills\ponytail\SKILL.md` | Always active. Keep changes minimal, zero bloat, strictly within `BUILD.md` scope. |
| `ponytail-review` | `C:\Users\btm9d\.gemini\config\skills\ponytail-review\SKILL.md` | Review diffs against `BUILD.md` contracts before committing or integrating. |
| `rtk` | `C:\Users\btm9d\.gemini\config\skills\rtk\SKILL.md` | Route `git`, `npm`, `npx`, `node`, and test CLI commands through `rtk.exe` to save context tokens. |
| `mandatory-secure-web-skills` | `C:\Users\btm9d\.gemini\config\plugins\Google.securecoder.securecoder\skills\securecoder_generation\SKILL.md` | Mandatory for all `src/` code: enforce `asUser()`, input validation, safe URL/ADF/storage parsing, no secrets. |
| `run-security-scanner` | `C:\Users\btm9d\.gemini\config\plugins\Google.securecoder.securecoder\skills\run_security_scanner\SKILL.md` | Scan new or modified files in `src/` for vulnerabilities before committing. |
| `create-security-implementation-plan` | `C:\Users\btm9d\.gemini\config\plugins\Google.securecoder.securecoder\skills\create_security_implementation_plan\SKILL.md` | Use when creating new backend/frontend modules from scratch. |
| `generate-security-audit-report` | `C:\Users\btm9d\.gemini\config\plugins\Google.securecoder.securecoder\skills\generate_security_audit_report\SKILL.md` | Generate security audit summary after completing code generation. |
| `determine-threat-model` | `C:\Users\btm9d\.gemini\config\plugins\Google.securecoder.securecoder\skills\determine_threat_model\SKILL.md` | Map trust boundaries for Jira, Confluence, Teamwork Graph, and Rovo MCP inputs. |

### 2. Lane A (`BUILD_A_actions.md` — Actions, Jira/Confluence Libs, Checks C1–C5, Verdict)
- Apply `ponytail`, `mandatory-secure-web-skills`, `run-security-scanner`, `create-security-implementation-plan`, and `rtk`.
- Verify `forge lint` and acceptance tests against `seed/SEED.md` after each module.

### 3. Lane B (`BUILD_B_agent.md` — Rovo Agent & `skills/ship-gate-playbook/SKILL.md`)
| Skill | Path | When / Why |
| :--- | :--- | :--- |
| `agy-customizations` | `C:\Users\btm9d\.gemini\antigravity\builtin\skills\agy-customizations\SKILL.md` | Reference for clean `SKILL.md` authoring conventions (while honoring Forge `rovo:skill` / `rovo:agent` manifest rules in `BUILD_B_agent.md`). |

### 4. Lane C (`BUILD_C_ui.md` — Jira Project Page UI Kit & Resolvers)
*(Apply within Forge `@forge/react` UI Kit constraints — no custom CSS files, no extra packages, no animations.)*
| Skill | Path | When / Why |
| :--- | :--- | :--- |
| `ui-skills-root` | `C:\Users\btm9d\.gemini\config\skills\ui-skills-root\SKILL.md` | Run before UI work to load the minimal UI context. |
| `baseline-ui` | `C:\Users\btm9d\.gemini\config\skills\baseline-ui\SKILL.md` | Ensure clean spacing, hierarchy, and 1080p above-the-fold layout for up to 8 findings. |
| `fixing-accessibility` | `C:\Users\btm9d\.gemini\config\skills\fixing-accessibility\SKILL.md` | Verify accessible labels, status lozenges, table structure, and external evidence links. |
| `unslop` | `C:\Users\btm9d\.gemini\config\skills\unslop\SKILL.md` | Keep the UI clean and free of generic AI-slop patterns. |
| `make-interfaces-feel-better` | `C:\Users\btm9d\.agents\skills\make-interfaces-feel-better\SKILL.md` | Optical alignment and clear visual hierarchy using allowed UI Kit components. |

### 5. Lane D (`BUILD_D_mcp_graph.md` — Rovo MCP & Teamwork Graph C6)
- Apply `ponytail`, `mandatory-secure-web-skills`, `run-security-scanner`, `determine-threat-model`, and `rtk`.
- Respect Day-1 go/no-go timeboxes and `BUILD.md` Fallbacks 1 & 2.

### 6. Lane E (`BUILD_E_seed_docs.md` — Seed Data, README, Demo Script, Devpost Submission)
| Skill | Path | When / Why |
| :--- | :--- | :--- |
| `demo-video-playbook` | `C:\Users\btm9d\.gemini\config\skills\demo-video-playbook\SKILL.md` | Plan, script, and review `docs/DEMO_SCRIPT.md` and the <4:30 BLOCKED → READY demo video. |

---

## Verification Checklist Before Any Final Handoff
1. `forge lint` passes with zero errors.
2. Security scan (`run-security-scanner`) run on modified `src/` files; zero `asApp` calls anywhere.
3. All commits are granular per `.agents/rules/granular-commits.md`.
4. All changes match `BUILD.md` frozen contracts (`ReadinessReport`, `Finding`, `Evidence`, `ReleaseSummary`, `SpecContext`, `Decision`).
