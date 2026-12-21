# SIA – SDLC in Action (first slice, POC)

SIA is the producer half of the PMS delivery tooling: it turns a person's plain-language description into requirements and drafts each document section by section. SMD (`smd/`) is the observer: it reads what SIA writes and shows it in its **SIA lane**, never in official status.

Concept: `SIA/sia-concept-note.md` in the project workspace (v0.2). Decisions taken for the first slice: pack ids `NT-nnnn` / `T-nnnn` (SIA-OI-04), Chrome or Edge (SIA-OI-05), journeys return `covers` requirement ids (SIA-OI-06).

## Open it

1. Open `sia/web/index.html` in **Chrome or Edge**. Or open `sia/web/PMS_SIA.html`: one file with a built-in copy of the data (any browser, nothing to connect; what you save stays in the browser and is downloaded from "Saved files"). Rebuild it with `node sia/web/embed/build-single.mjs` (prompt: `sia/prompt/sia-build-single-prompt.md`).
2. Choose the PMS repository folder (read only) and the `sia` folder (read and write). The browser asks for permission; SIA remembers the folders for next time.
3. Start a run (Runs page). Work through the steps in the left panel, in order:
   1. **Vision canvas** (S0): answers become a Vision draft and a context pack.
   2. **Expectations** (S1): plain-language expectations become confirmed requirement packs.
   3. **Journeys** (S1): journeys, screens and UX summaries, checked against the requirement ids.
   4. **Artifact factory** (S2): the module BRD, one review chunk at a time (A §1–§6, B §7, C §8–§9, D §10–§17), with a coverage check, and an optional read-only shadow run against the approved BRD (counts only).
   5. **Artifact factory, HLD** (S3): the same screen as step 4, shown under **S3 · Solution Design (HLD)** in the left navigation (the BRD stays under S2; the BRD / HLD buttons on the screen switch between them): chunk F-A (§1–§2, §3.1), F-B (§3.2, **one function per run**, each run adds or replaces one function chapter) and F-C (§4–§5). It fills the HLD prompt placeholders, reads back the `sia-chunk` block, adds a revision row to §1.1, saves a new `-r0.N` document and sidecar, and checks BRD coverage against the module BRD draft (the F-C chunk carries the coverage flag). An HLD draft written by hand is registered with **Register it as Draft**; nothing is marked validated. Part03 Datamodel is not covered yet.
   6. **Section review** (all stages): validate or send back each chunk on behalf of a reviewer role. Chunk B cannot be validated while coverage fails; a chunk that needs regeneration cannot be validated.

**Left panel.** Two areas only. **Work** (top, for everyone): Runs, Events, the active run and its steps grouped by SDLC stage. **Configuration** (pinned at the bottom, admins only): **Admin** (applies to all projects) and **Setup** (applies to this project only). *Working as*, at the bottom of the panel, chooses the role: team member (Work only), project admin (Work and Setup) or platform admin (everything). The POC has no sign-in, so this guides the layout and is not access control. Decision D-240.

**Admin**: *Templates* lists the repository templates and shows the structure of each (read only); *Compliance packs* lists the starter packs in `sia/admin/compliance/` (TM Forum, HIPAA, PCI DSS, TOGAF, SAFe) (read only). Which packs apply to the project is chosen in **Setup** and saved there as a new `project-profile-r0.N.yaml`. The rules of the chosen packs are added at the end of every prompt built for the stage and artifact they name (BRD and HLD so far). *Models and routing* holds model profiles (Anthropic, OpenAI, Google, Ollama) and routing rules by prompt type, stage, chunk and prompt size, with a fallback order; manual mode is always last. It is design only for now: SIA calls no model, and the factory shows the suggested model beside each built prompt. Keys are never stored, only the name of the environment variable that will hold one. See `admin/README.md`.

Each new run records the configuration revisions in force (`config_rev` in `run.yaml`: platform = model routing, project = project profile; `none` until a first revision is saved). The run page shows when the configuration has changed since the run started. Prompts always use the latest configuration.

**Tests:** from the repository root run `node sia/test/run-all.mjs`. It runs the core logic tests and two screen tests (the factory HLD flow and the Admin screen) against a temporary copy of the repository, so nothing in the repository is changed. A change that breaks a screen shows as a FAIL line and a non-zero exit.

A step-by-step guide with the messages you may meet and what to do about them is in `USER-GUIDE.md`.

In manual mode each step builds a prompt, you run it in your assistant of choice and paste the answer back.

If the folder pickers do not open when the page is opened as a file, serve the folder instead: run `python -m http.server 8080` inside `sia/` and open `http://localhost:8080`.

## Folder layout

```
sia/
├── web/                  the web app, like smd/web
│   ├── index.html        the page (folder access, Chrome or Edge)
│   ├── PMS_SIA.html      the same page as one file with a built-in data snapshot (generated; do not edit)
│   ├── embed/            embed-fs.js (built-in folders) and build-single.mjs (builds PMS_SIA.html)
│   └── js/
│       ├── core.js       pure functions (YAML, prompts, ids, revisions, coverage, review rules); tested
│       ├── app.js        folder access, runs, events, left navigation
│       ├── vision.js     screen 1  Vision canvas
│       ├── translator.js screen 2  Expectations and translator
│       ├── journeys.js   screen 3  Journeys
│       ├── factory.js    screen 4  Artifact factory (module BRD and HLD Part02, chunk by chunk)
│       ├── review.js     screen 6  Section review
│       └── admin.js      Admin  Templates and compliance packs
├── test/core.test.mjs    node sia/test/core.test.mjs
├── sia-config.yaml       settings
├── templates/            SIA-only templates
├── prompt/               prompt files, the vision canvas questions and the shadow review prompt
├── packs/PMS/            requirement packs (new revision file per change)
├── runs/RUN-nnn/         sandbox outputs, laid out like docs/, plus run.yaml and reviews/ (shadow review records)
└── events.log            one line per action (smd-conventions §8 format)
```

## File naming in packs/<APP>/

Files in `packs/<APP>/` are named so that a plain alphabetical listing reads in the order the work happens:

    <NN>-<kind>[-<MOD>]-r0.<N>.yaml

- `<NN>` is the two-digit number of the SIA screen that writes the file (the same number shown in the left navigation): `01` Vision canvas, `02` Expectations, `03` Journeys, `04` Artifact factory (BRD), `05` Artifact factory (HLD), `06` Section review.
- `<kind>` says what the file holds, in lower case with hyphens: `vision-answers`, `vision-context`, `expectations`, `nontech-pack`, `tech-pack`, `journeys`.
- `-<MOD>` is added only when the file belongs to one module (for example `03-journeys-lms-r0.2.yaml`).
- `r0.<N>` is the revision, as everywhere else in SIA. A file is never replaced; a change is a new revision.
- Within a screen the kinds sort alphabetically; within a kind the revisions sort by number (past `r0.9`, `r0.10` lists before `r0.2`; read the revision, not the list order).

Example listing: `01-vision-answers-r0.5.yaml`, `01-vision-context-r0.4.yaml`, `02-expectations-r0.5.yaml`, `02-nontech-pack-r0.2.yaml`, `03-journeys-lms-r0.2.yaml`.

Run documents are not affected: they already carry their document code (`PMS-BRD-M3-LMS-r0.3.md`) and live under `runs/RUN-nnn/docs/<stage>/`.

Status: in force from 18 Dec 2026. The page, the tests and the SMD refresh read these names, and the existing files were renamed once with `git mv` (a one-time migration; SIA's no-replace rule applies to saves, not to this rename). SMD recognises packs by the `02-nontech-pack-` and `02-tech-pack-` names.

## Safety rules

- The repository folder is opened read only; the page has no way to write to it.
- SIA writes only inside `sia/` and never replaces a file. Every save is a new revision (`…-r0.2.md`).
- The one exception is `runs/RUN-nnn/run.yaml`, the index of a run, which is rewritten as chunk statuses change. Git history is the record of its earlier states.
- Documents carry `origin: sia` and `run: RUN-nnn` in their front-matter, so SMD counts them only in the SIA lane.
- Promotion of a draft into `docs/` is out of scope for the POC.
