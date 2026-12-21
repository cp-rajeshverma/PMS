# SIA admin data

Shared settings for SIA and SMD. SIA writes here only as new revisions; SMD reads.

| File | What it holds |
|---|---|
| `compliance/<ID>.yaml` | One compliance pack: id, name, domain (`industry` or `it`), standard, owner and a short checklist of rules. Each rule names the stages and the artifact types it applies to. |
| `domains.yaml` | The business domains (with sub-domains), regions and sensitive data types offered on the Setup page, and which compliance pack is suggested for which combination. Read by the SIA Setup page only; edit it to support a new industry. |
| `project-profile-r0.N.yaml` | The project's identity and choices: title, business domain, sub-domains, regions, sensitive data types, and which compliance packs apply. The latest revision is the one in force. Saved from the Setup page (title, domain, packs). The Admin screen shows the pack library read only. |
| `llm-routing-r0.N.yaml` | Model profiles (provider, model name, largest prompt size, the *name* of the environment variable that will hold the key) and the routing rules (first match wins, a fallback order, manual mode always last). Never a key. Saved from the Admin screen (all projects). |

The packs are starter checklists for the POC, not the text of the standards. The compliance owner confirms and completes a pack before it is relied on. The rules of the selected packs are added to the end of each prompt that SIA builds for a stage and artifact the rule applies to.
