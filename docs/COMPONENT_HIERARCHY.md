# Trade Machine Component Hierarchy

```
TradeMachinePage                          src/pages/TradeMachinePage.tsx
├─ league toggle (NBA / NFL)               inline buttons, resets trade on switch
├─ TeamPanel[]                             one per team currently in the trade
│   ├─ header: team name, cap space, remove (×) button
│   ├─ "RECEIVING" strip                   shows incoming assets for this team
│   │                                      (live preview, pre-execution)
│   ├─ PlayerRow[]                         roster, selectable to mark as outgoing
│   │   └─ StatusFlag                      health icon (questionable/injured/suspended)
│   └─ DraftPickChip[]                     future picks, selectable, shows protections
├─ TeamSelector                            "+ Add Team to Trade" — dropdown of
│                                          available teams not already in the trade
│                                          (rendered only while < 4 teams are in)
└─ TradeStatusBar                          sticky footer, always visible
    ├─ status icon + label                 BUILD YOUR TRADE / SUCCESSFUL / FAILED / INCOMPLETE
    ├─ TradeValidationMessage[]            one line per OK/WARN/FAIL check
    └─ actions: Clear, Execute Trade       Execute disabled unless status === SUCCESSFUL
```

## State ownership

All trade-in-progress state lives in `TradeMachinePage` itself —
`teamIds: string[]` and `sending: Record<teamId, TradeAssetMove>` — and is
intentionally **not** pushed into the sandbox store until `Execute Trade`
succeeds. This keeps the page a pure, disposable draft: switching leagues,
removing a team, or navigating away costs nothing, and `sandboxEngine`
only ever sees committed trades via `runTrade()`.

## Data flow per render

1. `useEffectiveTeams(league)` (from `useSandboxData.ts`) merges master
   teams with the active sandbox's `teamOverrides`, so a team already
   mutated by a prior trade or What-If shows its current roster/cap, not
   the master snapshot.
2. `sending` changes (a `PlayerRow`/`DraftPickChip` click) flow up through
   `toggleAsset(teamId, kind, id)`.
3. `validateTrade(sandbox.state, league, sending)` re-runs on every keystroke
   via `useMemo`, producing the `TradeValidationResult` that drives both
   the per-team `RECEIVING` strips (via the round-robin `incomingByTeam`
   preview) and the `TradeStatusBar`.
4. `Execute Trade` calls `runTrade(sandbox.id, league, sending)`, which
   inside `sandboxEngine.executeTrade()` writes new `playerOverrides` /
   `draftPickOverrides` (re-pointing `teamId`/`currentOwnerTeamId`) and
   calls the private `recomputeTeam()` for every affected team before
   returning — so the very next render already reflects updated
   rating/cap/projection for all sides.

## Reuse across the College Portal flow

`TargetRow` (`src/components/portal/TargetRow.tsx`) follows the same
read → mutate → recompute shape as the Trade Machine, just simplified to a
single-asset, single-direction move: `commitRecruit` writes one
`portalCommits[playerId] = teamId` entry and triggers the same
`recomputeTeam()` + `computeRosterNeeds()` pass, rather than the
multi-team round-robin routing the Trade Machine needs.
