# Prompt – SIA build: workspace navigation, Admin and Setup (v0.2) — APPLIED 21 Dec 2026

> Guidance (internal working file)
> - **Status:** applied to `D:\POC\PMS` on 21 Dec 2026 by an agent session, adapted to the pages already built in `sia/web/` (not yet committed). This file records what was asked and what was done; run it again only to rebuild the same state on a clean copy.
> - Based on `SIA/sia-concept-note.md` §16 and decision D-240. Names confirmed by Rajesh Verma: area 1 **Work**, area 2 **Configuration** (Admin, then Setup).
> - Prompts are internal; the customer-facing rule (PR-03) applies to every page: no page names a tool, model or agent.
> - **Differences from the first draft of this prompt**, found when the built app was read: the pages live in `sia/web/` (not `sia/index.html`); an Admin area (templates, compliance packs, models and routing) and a Setup page (title, domain, packs, folders) already existed; configuration is already saved as revision files in `sia/admin/` (`project-profile-r0.N.yaml`, `llm-routing-r0.N.yaml`). So no `setup.yaml` or `config-history/` was added, and existing routes were kept.

## Prompt

```text
Project: PMS – SIA workspace navigation and configuration. Repo: D:\POC\PMS.

GOAL
Give the SIA pages a simple left panel with only two areas, and make the Admin / Setup split match concept note §16. Keep every existing function working.

RULES
1. Write only inside sia\ (plus the decision log entry and the SMD files named in the SMD prompt). Do not touch docs\ (other than docs\decisions\decision-log.md), templates\, memory\ or any master artifact.
2. Append-only: configuration is saved as new revision files in sia\admin\; never overwrite one.
3. Do not remove or rename any existing function, file or route. Old links keep working.
4. Static pages at level L1. Roles are chosen on the page; this guides the layout and is not access control. Say so on the page in one plain sentence.
5. Plain words. Status never by colour alone. No page names a tool, model or agent.
6. Never invent configuration values.

WHAT TO BUILD
1. Left panel, two areas:
   - WORK (top, everyone): Runs (All runs, active run), Events, the Active run selector, then the steps grouped by SDLC stage, then Section review and the later stages list.
   - CONFIGURATION (pinned at the bottom, admins only): Admin ("all projects") then Setup (project code). Under it, a "Working as" selector with the roles from sia-config.yaml `access` (team member sees Work only, project admin sees Work and Setup, platform admin sees all; default platform admin; remembered in the browser).
   - Breadcrumbs: "Work › Runs", "Work › Events", "Configuration › Admin", "Configuration › Setup".
2. Routes kept: #/runs, #/runs/{id}, #/events, #/admin/templates|compliance|llm, #/setup. The empty route shows Runs once both folders are connected, otherwise Setup. A role without access to Admin or Setup sees a short explanation, not an error.
3. Admin (applies to all projects): Templates, Compliance packs (the library, read only, with a note that the project's choice is made in Setup), Models and routing. Scope sentence at the top.
4. Setup (applies to this project only): title, business domain and the compliance packs that apply (as before), folders, and a "Configuration in force" card showing the project profile and model routing revisions.
5. Runs: a new run writes `config_rev: { platform: <llm-routing revision or none>, project: <project-profile revision or none> }` to run.yaml. The run page shows it, flags a later change ("Changed since: ..."), shows the run's own events and a link to the same run in SMD (smd\web\PMS_SMD_Dashboard.html#/sia/run/{id}). Older runs show "not recorded".
6. Events: starting a run is logged by Agent SIA-Run (it was SIA-Setup); configuration changes by SIA-Admin or SIA-Setup; the Events page tags those two as Admin or Setup.
7. sia-config.yaml gets an `access:` block (roles with the areas they see, default role). Core functions accessFor, configRev and configChanges in js\core.js, with tests.
8. Update sia\README.md, sia\USER-GUIDE.md and sia\admin\README.md, rebuild sia\web\PMS_SIA.html (node sia\web\embed\build-single.mjs), and add decision D-240 to docs\decisions\decision-log.md.

CHECK
Run node sia\test\run-all.mjs (all must pass). Open each route with each role in a simulated browser: the left panel shows the right items, Admin is refused for team member and project admin, a new run records config_rev.

ACCEPTANCE CRITERIA
- [ ] Left panel has only two areas, Work and Configuration; Configuration is pinned at the bottom and hidden for team members.
- [ ] Admin shows the pack library read only; the packs that apply are chosen in Setup only.
- [ ] A new run records config_rev; the run page flags later changes; older runs still open.
- [ ] Every earlier function and route still works; all SIA tests pass.
- [ ] No file outside the files named in the rules was changed.

REPORT BACK (under 15 lines)
Files changed; what moved from Admin to Setup; anything that fitted neither; routes that differ from the list; any old function whose behaviour changed (there should be none).
```

## Result (21 Dec 2026)

- Files changed in `sia/`: `web/index.html`, `web/js/app.js`, `web/js/admin.js`, `web/js/core.js` (and the "Setup" links in the five step screens), `sia-config.yaml`, `README.md`, `USER-GUIDE.md`, `admin/README.md`, `test/core.test.mjs`, `test/ui-admin.test.cjs`, `web/embed/build-single.mjs`, and the regenerated `web/PMS_SIA.html`. Also `docs/decisions/decision-log.md` (D-240).
- Moved from Admin to Setup: choosing the compliance packs. Admin now shows the library only.
- All SIA tests pass (core 60, factory screen, Admin screen). The new left panel was checked in a simulated browser for each of the three roles; it has not been looked at in a real browser.
- Not built (later steps): per-item locks and allowed ranges set by Admin, freezing a run's configuration, "apply to the active run", a role-to-person mapping screen.
