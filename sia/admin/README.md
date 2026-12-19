# SIA admin data

Shared settings for SIA and SMD. SIA writes here only as new revisions; SMD reads.

| File | What it holds |
|---|---|
| `compliance/<ID>.yaml` | One compliance pack: id, name, domain (`industry` or `it`), standard, owner and a short checklist of rules. Each rule names the stages and the artifact types it applies to. |
| `project-profile-r0.N.yaml` | The project's choices: which compliance packs apply. The latest revision is the one in force. Saved from the Admin screen. |
| `llm-routing-r0.N.yaml` | Model profiles (provider, model name, largest prompt size, the *name* of the environment variable that will hold the key) and the routing rules (first match wins, a fallback order, manual mode always last). Never a key. Saved from the Admin screen. |

The packs are starter checklists for the POC, not the text of the standards. The compliance owner confirms and completes a pack before it is relied on. The rules of the selected packs are added to the end of each prompt that SIA builds for a stage and artifact the rule applies to.
