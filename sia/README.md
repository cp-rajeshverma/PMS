# SIA – SDLC in Action (first slice, POC)

SIA is the producer half of the PMS delivery tooling: it turns a person's plain-language description into requirements and drafts each document section by section. SMD (`smd/`) is the observer: it reads what SIA writes and shows it in its **SIA lane**, never in official status.

Concept: `SIA/sia-concept-note.md` in the project workspace (v0.1). Decisions taken for the first slice: pack ids `NT-nnnn` / `T-nnnn` (SIA-OI-04), Chrome or Edge (SIA-OI-05), journeys return `covers` requirement ids (SIA-OI-06).

## Open it

1. Open `sia/index.html` in **Chrome or Edge**.
2. Choose the PMS repository folder (read only) and the `sia` folder (read and write). The browser asks for permission; SIA remembers the folders for next time.
3. Start a run. Work through the five steps.

If the folder pickers do not open when the page is opened as a file, serve the folder instead: run `python -m http.server 8080` inside `sia/` and open `http://localhost:8080`.

## Folder layout

```
sia/
├── index.html            the page
├── js/core.js            pure functions (YAML, prompts, ids, revisions); tested
├── js/app.js             folder access, runs, events
├── test/core.test.mjs    node sia/test/core.test.mjs
├── sia-config.yaml       settings
├── templates/            SIA-only templates
├── prompt/               prompt files and the vision canvas questions
├── packs/PMS/            requirement packs (new revision file per change)
├── runs/RUN-nnn/         sandbox outputs, laid out like docs/, plus run.yaml
└── events.log            one line per action (smd-conventions §8 format)
```

## Safety rules

- The repository folder is opened read only; the page has no way to write to it.
- SIA writes only inside `sia/` and never replaces a file. Every save is a new revision (`…-r0.2.md`).
- The one exception is `runs/RUN-nnn/run.yaml`, the index of a run, which is rewritten as chunk statuses change. Git history is the record of its earlier states.
- Documents carry `origin: sia` and `run: RUN-nnn` in their front-matter, so SMD counts them only in the SIA lane.
- Promotion of a draft into `docs/` is out of scope for the POC.
