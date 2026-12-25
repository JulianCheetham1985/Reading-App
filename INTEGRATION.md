# Design and functional release integration

This checkout is `Learning App/current-game`, on the isolated local branch `codex/expedition-design`. The original design base is `14a969da30485ff6feb52c9624ba50ceab2ba6f8`. Claude’s functional release `25dabceba3d0c2b8b9f9eb9f105f4c90fa496bcc` was merged locally in `c99b9b6`. No design changes have been pushed.

Claude's working copy has not been identified; do not assume it is this checkout. Claude’s separate functional release is now reconciled here. The single merge conflict in `showLevels` was resolved by retaining both progression loading and the player-settings bridge.

## Overlapping files

- `app.html`: artwork references, shared styles, the player-settings bridge, game-frame title and return-focus behavior. Claude's level locks and progression will also touch this file.
- `levels/level1.html`: presentation asset links, a guarded scene mount call and a quality-change hook. Claude's Level 1 scoring/progress changes may touch this bundle.
- `levels/level2.html`: presentation links and a guarded Ridge Rally scene mount call.
- `levels/level3.html`, `levels/level4.html`, `levels/arcade.html`: style/review links and viewport accessibility changes.
- `levels/world-looks.js`: world banner artwork references.

New design files live in `assets/`, `review/`, the `*-look.*` sidecars, `visuals.css`, `game-preferences.js` and `silent-review.js`, plus tests/documentation. Preserve these when integrating. Never replace entire level bundles with older source builds: the handoff documents live features absent from those builds.

## For any subsequent functional push

1. Record the incoming `origin/main` SHA and inspect its diff. Keep this design checkpoint intact.
2. Fetch and merge on the design branch. Resolve overlapping changes in favor of retaining both the new functional logic and the presentation hooks; do not copy the old bundles over new ones.
3. If minified renderer symbols changed, re-identify the scene, terrain, camera, renderer, avatar and track variables before reattaching hooks. The hooks catch their own errors so a missing visual enhancement does not intentionally block gameplay, but a failed hook is not an acceptable completed integration.
4. Run the preference and silent-review tests, then `node verify-current-bundles.cjs <incoming SHA>`. That check must prove the incoming functional gameplay is preserved after presentation-hook removal.
5. Test new-player lock state, the first unlock milestone, saved/reloaded progress, returning to the world menu and player switching. Confirm existing earned progress and parent access survive. Confirm Level 1 turn reporting reaches the existing attempt pipeline.
6. Repeat browser rendering, movement, a reading task, low graphics, portrait HUD and race-map checks. Update captures if appearance changes.

A merge on this local branch is not a deployment. Do not push `main` without separate release authorization.
