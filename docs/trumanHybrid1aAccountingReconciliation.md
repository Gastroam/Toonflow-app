# TRUMAN-HYBRID-1a — ANIME-FBF-1a Accounting Reconciliation Report

## 1. Scope & Evidence Inspected

- Workspace: `data/workspaces/animeFbf1aPilot/`
- Primary artifacts:
  - `data/workspaces/animeFbf1aPilot/shotSheet.json`
  - `data/workspaces/animeFbf1aPilot/ledger.json`
  - `data/workspaces/animeFbf1aPilot/drawings/v1Twos/` (`36` JPEG files)

## 2. Reconciled Operation Counts

| Category | `shotSheet.json` Initial Budget | `ledger.json` Recorded | Delta | Status |
| :--- | :---: | :---: | :---: | :--- |
| Original drawings (`attempt: 1`: `wave1` 5, `wave2` 4, `wave3A` 8, `wave3B` 7) | 24 | 24 | 0 | All `completed` |
| Replacements (`replaceR1` 5, `replaceR2` 3, `replaceFoot4` 4) | 10 | 12 | +2 | All `completed` |
| Failed or uncertain submissions | — | 0 | 0 | None |
| **Total image generations** | **34** | **36** | **+2** | **Reconciled** |

### Replacement Breakdown (`ledger.json`)
- `replaceR1` (5 operations, `attempt: 2`): `D02`, `D05`, `D10`, `D13`, `D21` — all `completed`.
- `replaceR2` (3 operations, `attempt: 2`): `D14`, `D19`, `D20` — all `completed`.
- `replaceFoot4` (4 operations): `D09` (`attempt: 2`), `D11` (`attempt: 2`), `D13` (`attempt: 3`), `D16` (`attempt: 2`) — all `completed`.
- `accepted` map in `ledger.json` points to `24` final accepted drawings (`D01`–`D24`).

## 3. Root Cause & Owner Authorization Closure

- `shotSheet.json` declared `budget.hardCapImageGenerations: 34` (`24` original + `10` replacements).
- During `replaceFoot4`, 4 additional replacement generations were executed (bringing total replacements to `12` and total submissions to `36`, matching `ledger.json`'s `hardCap: 36`).
- No failed, duplicated, or uncertain submissions occurred; all `36` operations produced valid files under `drawings/v1Twos/`.
- **Owner Revision Recorded:** Per owner directive in `TRUMAN-HYBRID-1a` (*"You can close Section B of TRUMAN-HYBRID-1a, recording my explicit additional authorization to generate 2 images more"*), the `+2` image-generation delta (`34 -> 36`) is explicitly authorized and reconciled. Section B is **closed** with no further generation executed.
