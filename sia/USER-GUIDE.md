# SIA user guide

A short guide for the person running SIA (SDLC in Action). It covers what to do, in order, and what to do when the page shows a message you do not expect. For the file layout and the rules SIA follows, see `README.md`.

## 1. Before you start

1. Use **Chrome or Edge**. SIA needs the browser's folder access.
2. Open `sia/web/index.html`. (`sia/web/PMS_SIA.html` is the same page as one file with a built-in copy of the data; it needs no folders to be connected.)
3. On **Setup**, connect two folders: the **repository folder** (the one that holds `docs`, `templates` and `sia`; read only) and the **sia folder** (read and write).
3a. On **Setup**, give your idea a **title**, then choose its **business domain**, sub-domains, regions and sensitive data. SIA suggests the compliance packs that usually apply (you tick or untick each one, and can add general packs) and uses the domain in the Vision and Expectations prompts. Save both; each save is a new revision in `sia/admin/`. The packs are starter checklists and the compliance owner decides.
4. **After every reload or reopen of the page, connect both folders again.** The browser forgets the permission. If a page says a template or an anchor "could not be read" or "repository not connected", this is almost always the cause.
5. After SIA itself has been updated, reload with **Ctrl+F5** so the browser loads the new files instead of the old ones.
6. Start a run under **Runs** (or pick the active run in the left panel). Everything SIA writes goes into that run's folder under `sia/runs/`.

## 2. How a prompt-and-answer step works

SIA runs in manual mode: it builds a prompt, you run it in the assistant of your choice, and you paste the whole answer back.

1. Click the build button. If a rule chooses a model for this prompt, the page shows a suggested model beside it (Admin, Models and routing).
2. **Copy** the prompt, run it, and copy the **whole** answer.
3. Paste it into the box and click **Read the answer**.
4. Look at the result. A red line **blocks** saving; a grey line is a warning you can accept.
5. Click **Save**. SIA never overwrites a file: every save is a new revision (`…-r0.N`), and the other chunks are copied as they are.

## 3. The steps, in order

| Step | Screen | What you do |
| --- | --- | --- |
| 1 | Vision canvas | Answer the plain questions; build the Vision draft. |
| 2 | Expectations | Write expectations in your own words; read the playback; confirm the requirement packs. |
| 3 | Journeys | Build the journey index and UX summaries from the confirmed pack. |
| 4 | Artifact factory (BRD, S2) | Module BRD, one chunk at a time (A, B, C, D). Chunk B cannot be validated while coverage fails. |
| 5 | Artifact factory (HLD, S3) | Module HLD Part02, see section 4. |
| 6 | Section review | Validate or send back each chunk on behalf of a reviewer role. Every action is recorded as person and role. |

Left panel: **Work** (Runs, Events, the active run and its steps) and **Configuration** (Admin, then Setup). *Working as* at the bottom chooses your role; team members see Work only, project admins also see Setup, platform admins see everything. Admin (all projects): *Templates* (read only), *Compliance packs* (the library, read only), *Models and routing* (design only; no model is called). Setup (this project): title, business domain, the compliance packs that apply (their rules are added to the prompts) and the folders.

## 4. The HLD, step 5

1. On **Module and inputs**, the checklist must show ✓ for the template, the shared conventions and the BRD draft. If an existing draft is found, click **Register it as Draft** once. It only adds the draft to the run; nothing is marked validated.
2. **Chunk F-A** (§1–§2, §3.1): the introduction and the function index.
3. **Chunk F-B** (§3.2): **one function per run**. Pick the function in the list, build the prompt, paste the answer, save. Repeat for each function in the index. A redo of a function replaces its chapter.
4. **Chunk F-C** (§4–§5): the non-functional summary, the inventories and the appendix. Its sources are sections (for example `§4.1`), not ids.
5. If the page says the previous chunk is only a Draft and offers **continue anyway**, that is expected: the earlier chunk has not been reviewed yet. You review in step 6.
6. The coverage line must name every BRD requirement before F-C can be validated.

## 5. Messages and what to do

| What you see | What it means | What to do |
| --- | --- | --- |
| "The HLD template could not be read" or a ✗ on the template, the conventions or the BRD anchor | The repository folder is not connected. | Setup: connect the repository folder again, then return. |
| "YAML: cannot read line N of the block" | The answer's block has a formatting slip, usually the text under `document: |` lost its two-space indent or a list uses `*`. SIA mends the usual slips; this message means it could not. | Check that the answer has one block, that every line under `document: |` is indented, and that lists use `-`. If not, run the prompt again. |
| "The answer has no ```sia-chunk block" | The fence is missing from what you pasted. | Paste the whole answer, including the opening and closing fence lines. |
| Save is disabled and a line names ids the BRD draft does not define | The answer cites a requirement id that is not in the BRD draft. | Run again, or correct the BRD draft first. |
| "Ids already used in another chunk" | The answer defines an API, job or event that another chapter already defines. | Run again for that function. An event listed in F-A's event catalogue is not an error. |
| "No BRD id named" or "Kind missing" | A source entry is incomplete. | Run again; the prompt asks for a BRD id and a kind on every entry. |
| A function still shows "to do" after you saved | The save did not reach the folder the page reads. | Setup: check which sia folder is connected; look for the new `…-r0.N.md` in `sia/runs/RUN-nnn/docs/…`. |
| "seems to mention an AI tool or prompt" | A word in the draft matches a name SIA watches for (customer documents must not name tools). | If it is an ordinary business word (for example "confirms the prompt" on a screen), continue; otherwise change the wording. |

## 6. After you save

- **Commit locally** and push when you are ready. SIA writes files only; it never runs git.
- **Refresh SMD** so the dashboard shows the new state: from the repository folder run `node smd/refresh-sia.mjs` and then `node smd/build.mjs`, and commit the result. Open `smd/web/PMS_SMD_Dashboard.html` and look at the SIA lane.
- **Usage log:** at each finished outcome, add a usage reading to `memory/usage/` (project rule PR-04).

## 7. Good habits

- One person, one active run at a time.
- Do not edit files under `sia/runs/` by hand; use the page so the run record and the events log stay in step.
- Keep the answers you paste: if a save fails, you can paste the same answer again after fixing the cause.

## Quality proof of a draft (shadow review)

To find out how close a draft is to the approved document, paste the prompt block of `sia/prompt/sia-shadow-review-prompt.md` (BRD) or `sia/prompt/sia-shadow-review-hld-prompt.md` (HLD) into a **new** session that did not write either document. It scores both with the same rubric, each in isolation, and writes a record `SR-nnn` under `sia/runs/<RUN>/reviews/`. A session that generated the draft must not score it.
