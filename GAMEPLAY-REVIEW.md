# Gameplay review

## Implemented in this local update

- **Clear immediate goal.** Fern Valley shows one next objective derived from its actual quest state, while retaining the full checklist. Completing the lantern task was tested in-browser; the objective advances to the stone gate.
- **Useful race orientation.** Ridge Rally has a circuit map built from the actual track, with an actual rider-position marker. It fades during spelling choices to keep reading clear.

- **Settings reach the games.** The family world menu now reads and writes the same `p:<player id>:ll.*` settings as Levels 2–4 and the Arcade. Existing device preferences seed a player's missing settings, while settings already changed in a game remain intact. No saved quality value is invented, so the games can still detect a slower device. Fern Valley keeps its existing separate controls and music compatibility setting; its voice and graphics controls are not unified by this fix.
- **Keyboard navigation has a return point.** Leaving a game restores focus to the world card that opened it. Each game frame has its world's name in the accessible title.
- **Removed the viewport zoom lock.** The five game pages no longer specify `maximum-scale=1` or `user-scalable=no`. Menu and modal surfaces allow pinch zoom. Active game steering surfaces retain their existing touch handling. Real-device pinch and steering checks are still needed.

Verification: `node game-preferences.test.cjs` checks migration of music, mute and quality, player isolation, preservation of in-game settings, direct-link fallback, automatic quality and unavailable storage. All scripts compile; the incoming functional gameplay is preserved apart from explicit presentation/bootstrap hooks, an entry guard and two corrected display labels. Both scenes and keyboard movement were checked in-browser, including a complete lantern spelling task and reward. There is no connected test family or staging database, so end-to-end account saving, player navigation and real mobile gestures remain unverified.

## Sequential unlocks: integrated and tested

Claude's `25dabce` implementation is merged: Level 1 and the Arcade start open; 15 attempts with at least half correct open the next level. Parent overrides and Level 1 word reporting are preserved. The local integration additionally keeps cached progress current before upload, waits for uploads before fetching totals, preserves locally earned access, and checks both menu navigation and saved player links. The sample review and automated tests cover thresholds, sequential access, reloads, player switching, overrides and offline upload ordering.

Earned-access markers are stored per player on this browser. Server totals and parent overrides still load as before, but an explicit cloud milestone would be needed to guarantee that earned access can never be revoked on a new device after later accuracy drops. Anonymous review links intentionally remain available. No live family account was used for testing.

## Recommended next, in priority order

1. **Protect offline progress when families switch.** In `app.html`, `flush()` drops an entire batch on permission or foreign-key errors (`42501` or `23503`). The shared pending queue is not separated by family. Give each family its own queue and test account switching, deleted players and offline retries against a separate test database. This affects real progress and deserves migration tests before changing existing stored attempts.
2. **Offer a relaxed practice mode.** The handoff records timed questions in Quiz Raid and a word timer in Letter Drop. Offer untimed reading decisions while retaining timers for driving or an optional challenge mode. This changes pacing and scoring, so it should be tried with the learner before becoming the default.
3. **Save Fern Valley progress per player.** Its original quests, gear and coins reset on reload and its words do not yet reach the scoreboard. Use the newer draft and readable source described in the handoff to implement this, rather than replacing the live bundle with an older build. Keep the unreleased level-lock behavior a separate decision.
4. **Separate sentence practice from word practice.** The turn receiver currently truncates all content to 40 characters and saves sentences as words. Add a turn type and parent presentation that keeps sentences whole without distorting the word-practice list; design the database change and backward compatibility together.
5. **Make the reading signs comfortable in portrait.** Review kart gate signs and the Sky Run boss framing at phone sizes on real hardware. Prefer larger signs and earlier visibility rather than adding reading time pressure. The portrait issue is documented in the handoff but not reproduced in this environment.

The source folders referenced by the handoff are not in this clone. Restoring a reproducible build remains a prerequisite for larger engine changes. No production data, word lists, scoring rules, generated audio or live deployment were changed. Claude’s authorized level locks and word reporting are included in the local integration.

## Production art follow-up

A reproducible readable source build and a proper character/vehicle asset pipeline would support the next step beyond this review: bespoke rigged models, consistent materials and measured levels of detail across every mini-game. The current sidecars deliberately retain the existing rigs and engines so later live features are not lost.
