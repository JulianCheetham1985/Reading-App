# Reading Quest design review

Open `review/index.html` for actual before/after browser captures and silent playable links. Open `review/progression.html` to try sequential unlocking with disposable sample data and no family account. A local HTTP server is recommended for WebGL image textures; the current preview uses port 8765.

## Coverage

- **World picker and entry screens:** original cinematic key art for all five worlds, clearly greyed locked cards, readable labels, and artwork-led game transitions.
- **Fern Valley:** a coastal field station with slate cladding, corrugated roofing, a timber approach, stone pavers and a lighthouse; replacement instanced conifer and broadleaf geometry; detailed gravel with surface relief; mineral water colours; route markers; revised character proportions, boots and equipment. A single next objective follows the existing quest state, with the full checklist still available.
- **Redrock Ridge:** gravel detail, stratified distant sandstone, a clouded dusk sky, revised material/light contrast and a circuit map generated from the actual track. The rider marker follows actual position and the map fades while spelling choices appear.
- **Starfall Harbour:** shared terrain/material and lighting refinements, new world-selection art and consistent entry/HUD surfaces. Its existing map, boat route, planets, nebulae and rocket effects are retained rather than replaced with simpler effects.
- **Big Screen City:** five cinematic film cards, shared in-game panels and artwork-led transitions. Gecko's Climb now labels itself Big Screen City / Level 4 instead of Redrock Ridge / Level 2. Existing mini-game engines remain intact.
- **Arcade:** new environment-led game cards; a weathered stone/metal/timber/foliage atlas and a new sky for Sky Forts; consistent shared panels. Building geometry, team colours and reading cues remain intact. Glow Maze and Quiz Raid keep their existing mechanics.

## Functional integration

Claude's functional release `25dabceba3d0c2b8b9f9eb9f105f4c90fa496bcc` is merged into `codex/expedition-design`. Level 1 and the Arcade start open; each next world opens after 15 attempts in the preceding level with at least half correct. Parent overrides and Level 1 word reporting are preserved.

Local hardening adds immediate cached progress while attempts upload, upload-before-refresh ordering, earned-access persistence per player on this device, navigation rechecks and a guard on saved player links. Anonymous links remain available for review; this is a progression rule, not a security boundary. Player sound/graphics preferences now reach Levels 2–4 and the Arcade. Returning from a game restores keyboard focus. Viewport zoom locks were removed and portrait HUD overlap corrected.

## Evidence

Browser checks covered the two native redesigned scenes, the cinema and Arcade menus, city flight and word-search entry, harbour map, sky-island reading, portrait layout and sample progression. Fern Valley's lantern task awarded 5 coins and advanced the objective. A correct Sky Forts answer awarded 8 building blocks and 1 coin. The sample picker showed three locked levels, opened only Level 2 at 15 attempts / 8 correct, and kept a second player locked. A saved later-level link for a locked player did not start the game.

Automated checks: `game-preferences.test.cjs`, `silent-review.test.cjs`, `progression.test.cjs`, `world-presentation.test.cjs`, `verify-current-bundles.cjs`, plus `git diff --check`. The bundle check proves the incoming gameplay scripts remain unchanged after removing the explicit presentation/bootstrap hooks, entry guard and two corrected display labels.

The completed handover is read and unchanged. No stale-source rebuild, new audio, live database access or design deployment was performed. The original mock-ups are untouched.

## Remaining checks

This is a review checkpoint, not a complete new engine or an individually rebuilt asset set for all 17 mini-games. Full-course completion, real touch devices, Chromebook frame rate/battery and end-to-end family-account synchronization remain unverified. The new generated PNG assets total about 13 MB across the different screens; production encoding/loading should be optimized after device checks. Low graphics reduces decoration density and disables the terrain bump pass.
