# SETUP.md — Get Everything Ready (Ship Gate / Codegeist 2026)
Do this first, on Dec 15. Target: everything in Part 1 to 4 done in about 60–90 minutes. Windows 11 laptop assumed; use PowerShell. Items marked VERIFY are things I could not confirm from the docs: check them as you go.

## Part 1: Accounts (15 min)
- [ ] Devpost account, then open codegeist2026.devpost.com and click Join Hackathon (registration closes Dec 22, 12:00pm PT).
- [ ] Atlassian account (use the email you will use everywhere). This is the account for the Forge CLI and the dev site.
- [ ] Google/YouTube channel that can upload public videos (for the demo video).
- [ ] Optional second Atlassian account (a different email) to test the install link as a "judge" later.

## Part 2: Tools to install (20 min)
- [ ] Node.js 20 or later (nodejs.org, LTS). Check in PowerShell: `node --version` and `npm --version`.
- [ ] Git for Windows, and a GitHub repo for the project (private is fine; make it public only if you want).
- [ ] VS Code.
- [ ] Forge CLI: `npm install -g @forge/cli`, then `forge --version`.
- [ ] An AI coding tool to run the lanes (your usual one). Give each lane's BUILD file to its own session.
- [ ] Screen recorder for the video (OBS Studio is free; Windows Game Bar also works). Test 1080p recording once and check the audio. Your laptop has 7.8 GB RAM, so close the browser tabs you don't need while recording.
- [ ] Docker is NOT needed for the plan. VERIFY: if `forge tunnel` asks for Docker, skip tunnel and iterate with `forge deploy` instead.

## Part 3: Forge login and dev site (15 min, mostly waiting)
1. Create an API token at the Atlassian API tokens page (id.atlassian.com, Security, API tokens). Name it `codegeist26`. Copy it somewhere safe right away. Never commit it to Git.
2. In PowerShell: `forge login`. Enter your Atlassian email, then paste the token.
3. Provision the free development site: `forge site provision`. It shows the site name, URL and expiry (90 days). It is fine to press Ctrl+C; it keeps going in the background. Run the same command again later to check status or get the URL.
   - You can only have one provisioned site. Use it for everything.
4. Open the site URL and verify: Jira loads and you can create an issue; Confluence loads at `<site>/wiki` and you can create a page; Rovo Chat is available.
5. Write the site URL into your notes. Everything below uses it.

## Part 4: Create the project skeleton (15 min)
1. `forge create`, name it `ship-gate`, pick the Jira project page template with UI Kit (the closest option shown; VERIFY the template name in the menu).
2. `cd ship-gate`, then `npm install`.
3. `forge lint` should pass. `forge deploy`, then install on the demo site: `forge install --demo-site` (the command the Codegeist page gives). If it asks for a product and site, choose Jira and your demo site; you will also need it on Confluence later (run install again for Confluence when Lane A adds the Confluence scope).
4. Open a Jira project and confirm the app's tab shows up. That proves the toolchain end to end.
5. `git init`, first commit, push to your GitHub repo. Copy the seven plan files into a `/plan` folder in the repo (BUILD.md, the five lane files, INTEGRATION.md).
6. Useful commands to remember: `forge deploy`, `forge install --upgrade` (after any scope change), `forge lint`, `forge logs` (when something fails).

## Part 5: Day-1 feasibility tests (do these before building; deadline end of Dec 16)
These decide whether the Teamwork Graph and MCP bonuses stay in. Timebox each to 2 hours.
- [ ] Teamwork Graph: read the Teamwork Graph docs and the Forge "call the Teamwork Graph API" page. Register your Cypher query (it must be registered and then propagate before it works). Note the query name. Write down the scope names the docs require.
- [ ] MCP: add a minimal rovo:mcp module exposing one test action, deploy, and check the tool shows in Rovo Studio. Then try the external endpoint; an admin needs to enable tool exposure for the installation (record the click path).
- [ ] Rovo agent: create a bare rovo:agent that answers one fixed question through one action, to confirm agents work on your site.
Result of each test: GO or NO-GO written in your notes with the reason. The fallbacks are in BUILD.md.

## Part 6: Seed data (30 min; hand-create in the UI)
Follow BUILD_E_seed_docs.md, Task 1 exactly: the SHIP project and v2.1 version, the Confluence spec page and decision log, the eight issues, the links. Create the Confluence links for the Teamwork Graph test today (graph updates can lag).

## Part 7: Folder layout on your machine
```
ship-gate/          the Forge app repo (from forge create)
  plan/             the seven md files
  notes.md          site URL, token name (NOT the token), GO/NO-GO results
```

## Part 8: Docs and links to keep open (bookmark)
- Codegeist page, rules and resources (codegeist2026.devpost.com, /rules, /resources)
- Forge docs: getting started, manifest reference (rovo:agent, rovo:skill, rovo:action, rovo:mcp, jira:projectPage), Teamwork Graph API, and "distribute your apps / start sharing your app" (for the install link)
- Atlassian Developer Community, tag `codegeist-2026` for questions

## Done-when checklist
- [ ] node, npm, git, forge all print versions
- [ ] Logged in to Forge; dev site up, Jira + Confluence + Rovo Chat open
- [ ] `ship-gate` deploys and installs; the tab appears in a Jira project
- [ ] Repo pushed; plan files inside
- [ ] Devpost: joined the hackathon
- [ ] Day-1 tests started (TWG query registered, MCP stub, agent stub)
- [ ] Seed data created
