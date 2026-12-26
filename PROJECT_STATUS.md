# Chronicles of Aetheria — Project Status & Phase Registry

## 13-Phase Architecture Roadmap

| Phase | Phase Name | Status | Key Focus & Validation Criteria |
|---|---|---|---|
| **Phase 1** | **Core Engine & Foundation** | **LOCKED** | Deterministic state machine, game loop, character stats, seed PRNG, inventory basics. |
| **Phase 2** | **Tactical Party Combat & D&D Ruleset** | **LOCKED** | D20 rules, initiative, actions, attack/spell resolution, damage/saving throws, status effects. |
| **Phase 3** | **Classic Network Protocol & Transport Foundation** | **LOCKED** | SSE streaming transport, room protocol, authoritative host/client message envelopes. |
| **Phase 4** | **World, Map, Story & Core D&D Stage System** | **LOCKED** | 7 Regions, 24 Sub-locations, 33 Data-driven stages, D20 skill checks, fail-forward branching, factions. |
| **Phase 5** | **Companion Intelligence, Life & Social Systems** | **LOCKED** | 20-entry bounded memories, approval/mood, banter, camp dialogues, disagreement reactions, synergies. |
| **Phase 6** | **DM + Choice Unification, Dynamic Director & Party Roles** | **CLOSED (PASS)** | Unified pipeline: Dynamic DM & Stage Choice single engine, atomic lock, idempotency ledger, role AI, D20 fail-forward, non-orphaned mutations, bounded 10-event memory, deterministic seed, zero duplicate systems. |
| **Phase 7** | **Living World, Exploration & Social** | **CLOSED (PASS)** | Living World Simulation, Fog of War, Dynamic Area Danger & Pressure, Faction Politics & Diplomacy, Investigation Notebook & Multi-Stage Event Chains. |
| **Phase 8** | **Advanced Tactical Combat, Encounters & Boss Mechanics** | **LOCKED / PLANNED** | Multi-phase boss encounters, environmental lair actions, advanced squad AI compositions, tactical terrain. |
| **Phase 9** | **Audio, Visual Polish & Presentation** | **LOCKED / PLANNED** | Dynamic soundscapes, pixel art visual effects, UI micro-animations, immersive typography. |
| **Phase 10** | **Performance, Memory & Production Hardening** | **LOCKED / PLANNED** | Bundle optimization, memory leak audits, render tree pruning, asset preloading, mobile viewport hardening. |
| **Phase 11** | **Content Expansion & Endgame Loop** | **LOCKED / PLANNED** | Additional regions, legendary bounties, new companion quests, endless dungeon / trial mode. |
| **Phase 12** | **Multiplayer Full Repair, Dual-Client Sync & Production Room Join** | **LOCKED / PLANNED** | Dual-device physical verification, room join robustness, reconnect sync, shared session durability. *(Blocker retained)* |
| **Phase 13** | **Final Polish, Balance & Launch Readiness** | **LOCKED / PLANNED** | Comprehensive balance tuning, accessibility audit, multi-platform verification, gold master build. |


---

## D&D Rules Pass (December 2026)

- Combat now runs in real initiative order through `src/engine/battle.ts` and `src/hooks/useCombat.ts`; the timer chain and watchdog in `App.tsx` are gone.
- All character maths lives in `src/engine/rules.ts`: ability scores by class, proficiency, saves, gear, levels.
- Stage outcome text is shown to the player. Chapter gates, one-time rewards and rest limits are in place.
- `npm test` runs every script. `scripts/test_dnd_rules.ts` checks links, item and enemy references, rules and boss balance.
- Still open: `MP-ROOM-JOIN-01` (online play on two real devices, durable room storage).

---

## Story, Art and World Map (December 2026)

- Every choice has its own result, shown to the player. Results are data (`effects`) applied by `src/engine/consequences.ts`.
- Chapter 4 and six endings, with an epilogue generated from the save and an endings gallery.
- 21 painted, animated locations, new character and monster sprites, portraits, a side-view battlefield and a painted world map. All drawn in code under `src/art/`.
- `scripts/test_story_choices.ts` fails if two options of a scene do the same thing, if a remembered decision is never used, or if an ending cannot be reached.
- Still open: `MP-ROOM-JOIN-01`, and hand play at normal strength from start to finish.

---

## Living Realm, Items, Skills and Hero Creation (December 2026)

- **Realm clock:** 4 parts a day. Moves on travel, rest and idle time. 16 events escalate when ignored; the Silver Five may solve them first. Outcomes reach prices, story echoes and the epilogue.
- **Powers:** gear, passives, paths, folk, pasts and tempers share one `Power` shape, and their text is generated from it.
- **Items:** 7 gear slots, thrown flasks and scrolls, materials, 11 recipes, enchanted loot.
- **Skills:** passives, combos, finishers, and 2 paths per class at level 3.
- **Hero creation:** 7 steps with live preview, any folk with any class, 4d6 or point buy, 8 tempers, 5 motives, 4 kits, 3 difficulties.
- **Open:** the realm clock pauses online, and online play between two real devices has not been tested. Story and Legend difficulty have only been checked by numbers, not played through by hand.

## The Company (December 2026)

- **Meeting:** 5 new first meetings, more ways to win Aria, Kael and Mira, and a second chance for all 9. Leads arrive and expire on the realm clock.
- **Bonds:** 27 conversations, 9 personal quests with 2 endings each, gifts, 4 quarrels, and companions who leave at relationship 0.
- **Company:** name, crest, renown, 8 customs, errands, and sending the reserve to world events.
- **Battle:** 5 team orders and 9 signature moves. Pair bonuses, relationship and AI temperaments now have real effects (they were text only).
- **Fixed:** the relationship bonus for recruiting somebody was never applied; companions never landed critical hits.
- **Open:** online play between two real devices is untested. A full party of five wins most fights on Normal, so Hard is the better fit for large, close companies.

## Monsters, Weapons, Market and Art (December 2026)

- **Monsters:** every creature has its own moves, telegraphed a turn ahead; wind-ups that can be broken; 10 traits with a counter each; 6 elite kinds; phases for 7 bosses; 7 new creatures.
- **Weapons and loot:** 18 personal weapons with 4 forms, 15 monster parts, gear only one creature drops, 5 gear sets.
- **Market:** 4 keepers with daily stock, haggling, buyback, barter for parts, contracts, 5 hunting grounds and a bestiary. Replaces EquipmentShopModal and PotionShopModal.
- **Art:** every figure, creature and item icon redrawn by `art/sculpt.ts`, with idle and attack frames. What a hero wears is what the sprite shows.
- **Fixed:** the lich was not flagged as a boss; a companion's own weapon stayed counted after giving them another; guild and outlaw stock had no way to be opened.
- **Open:** online play between two real devices is untested. A full party of five still wins most fights on Normal.

## Story Rewrite (December 2026)

- Read the whole story end to end and wrote its facts down in `STORY_BIBLE.md`; every main scene was rewritten to agree with it.
- **Causes added:** why the Elder put up the notice and wants the pieces, why the Warden changed, why Malakor drains the Heart, who pulled the star down, why the village forgets people, why chapter 3 follows chapter 2.
- **New scenes** (`src/data/storyChapters.ts`): the four empty houses, Marta and the second bowl, the Elder's story about the fever, Malakor's room, the hall under the citadel (4 scenes), the night the sleepers got up, Barnaby's crate. New choices in the finale pay these off.
- **Removed:** the endless dungeon, ten one-line vault scenes, Barnaby's duplicate potion counter, menu-style labels, two map stages that reused story bosses (Warden, Malakor).
- **Interface:** story journal, headings and current goal in the village square, `retold` text for return visits.
- **Art:** backdrops `cottage`, `hidden_study`, `winch_hall`; Marta.
- Saves standing in a removed scene reopen in the village square.
- **Not verified:** pacing by a human player; the new fights use existing enemies and were not separately balanced.

## Origins (December 2026)

- `src/data/storyOrigins.ts`: 14 starting scenes (folk x temperament side), 7 road scenes, one shared campfire with a choice for each of the 8 temperaments, one later choice per folk, and lines that remember. New games start at `originNodeId(race, temper)`; a skip choice leads straight to `intro_arrival`.
- Hero creation shows where the story will begin. Seven new backdrops in `src/art/scenes.ts`.

## Worn Gear, Armoury and Backgrounds (December 2026)

- `art/dress.ts` puts every worn piece on the figure and the portrait; looks for boots, hats, cloaks, charms and rings are in `art/worn.ts`. Heroes drawn with a shield start with a real one, and the weapon chosen in the creator is the one carried.
- 36 new items in `data/itemsArmory.ts` and seven new weapon kinds. All are sold, dropped, bartered or given by a quest.
- One free weapon or shield change per turn in battle (`useCombat.swapWeapon`). Ranged weapons send a shot across the field.
- Background stories: `data/storyBackgrounds.ts`, texts in `storyPasts1-3.ts`.
- Checked by `scripts/test_worn_gear.ts`.

## Phase 6 (DM + Choice Unification) — Verification & Closure Highlights

- **Unified Single Pipeline**:
  - Context generation via `DynamicDMEngine.buildContextFromGameState` inspects player stats, party roster, combat roles, inventory, quests, factions, corruption, and recent history.
  - Event filtering and selection via `DynamicDMEngine.selectDynamicEvent` applies hard prerequisite checks (level, quest, companion, faction) and adaptive weights (distress, danger, role composition).
  - Event choices seamlessly convert to standard `StageChoice` definitions with tags, icons, prerequisites, and D20 check specifications.
  - User choices are routed through `ChoiceResolutionEngine` with atomic state lock (`RESOLVING`) and idempotency ledger, preventing double-clicks and replayed requests.
  - Resolution executes via `DynamicDMEngine.executeDynamicChoice` / `executeDynamicDiceRollChoice`, applying real game state mutations (Gold, XP, Items, HP/MP, Status Effects, Faction Rep, Companion Relationships, Quests, World State Legacy Decisions).
- **Zero Duplicate Systems**:
  - Dynamic DM choices utilize existing `StageOutcome` structures and the shared `applyStageOutcome` pipeline.
  - Combat triggered by Dynamic Events seamlessly passes `StageCombatConfig` to the existing `initiateCombat` engine referencing existing `ENEMY_TEMPLATES` without creating parallel battle logic.
  - Skill checks seamlessly leverage the existing D20 tabletop modal and `RacialAbilityEngine` environmental darkness rules.
- **Deterministic Reproducibility & Bounded Memory**:
  - Event selection and dice checks derive from Mulberry32 PRNG seeded deterministically by Campaign Seed and state hash.
  - Recent Dynamic Event history is capped at 10 entries with strict anti-repetition cooldowns (100% suppression for immediately preceding event, gradual decay for entries 2-3).
- **Save / Load Persistence**:
  - Recent event history, consumed choices, and world decisions survive full JSON serialization and deserialization cycles without data leakage.
- **Verification Evidence**:
  - `scripts/test_unified_dm_choice.ts`: **16/16 PASSED (100%)**
  - `scripts/test_phase6_combat_roles.ts`: **29/29 PASSED (100%)**
  - `scripts/test_phase6_dynamic_dm.ts`: **13/13 PASSED (100%)**
  - `scripts/test_phase6_hardening.ts`: **ALL PASSED (100%)**
  - `scripts/test_phase6_step3_gameplay_regression.ts`: **24/24 PASSED (100%)**
  - `scripts/verify_phase4_closure.ts`: **68/68 PASSED (100%)**
  - `scripts/verify_phase5.ts`: **29/29 PASSED (100%)**
  - `scripts/test_targeted_repair.ts`: **47/47 PASSED (100%)** (Co-op cooldowns, story/stage/DM continuity, v3 migration)
  - `scripts/test_targeted_gameplay_verification.ts`: **79/79 PASSED (100%)** (Full multi-turn cooldown pacing, legacy->stage->DM pipeline, v1/v2->v3 idempotent migration)
  - `scripts/test_critical_defects_closure.ts`: **66/66 PASSED (100%)** (Death/Restart loop elimination, tracked timeout cancellation, essential status cleansing, recovery items, and integrated pipeline)

---

## Critical Gameplay Defects Closure Before Phase 7

- **1. DEATH-RESTART-LOOP**: **PASS**
  - **Root Cause**:
    1. Combat action timers (`setTimeout` for companion and enemy attacks) were untracked and uncancelled when entering Game Over or leaving combat, firing in the background and executing attacks on dead characters or triggering secondary wipes.
    2. In `executeEnemyMobTurn`, the player turn start hook treated `reason === 'downed'` as an auto-advancing skip that automatically scheduled companion/enemy mob turns every 800ms, creating an uncontrollable rapid death loop.
    3. `GameOverModal`'s restart button only transitioned the UI mode to `'title'` without cancelling combat timeouts, clearing combat mob state (`currentEnemies`, `currentEnemy`), or sanitizing in-memory state.
  - **Fixes Applied**:
    - Implemented `combatTimeoutsRef` with `scheduleCombatTimeout` and `clearCombatTimeouts` across all combat sequences in `src/App.tsx`.
    - Party wipe immediately invokes `clearCombatTimeouts()` and `resetCombatWatchdog()`, halting all further scheduled actions.
    - Downed turn start hook halts auto-advance and yields control to the player for tactical recovery (Death Saving Throw or Pass Turn).
    - `GameOverModal` enhanced with clear actions: `Retry Encounter Battle` (restores hero/party/enemies to full health for clean retry), `Load Last Checkpoint`, and `Restart Adventure / Main Menu` (purges combat state, sanitizes player/party in-memory state).
    - `SaveSystem.saveGame` guards against saving in downed/dead states, preventing corrupt save loops.

- **2. ESSENTIAL-ITEMS**: **PASS**
  - **Root Cause**:
    1. Debuff cleansing in `CombatEngine.executeUseItem` matched against `item.curesStatus === 'all'`, which failed to match specific debuff strings (`s.type !== 'all'`), making full cleanses ineffective.
    2. Items lacked validation checks for invalid targets, allowing potions to be consumed on full HP/MP targets or regular potions to revive downed targets.
    3. Catalog lacked dedicated universal debuff cleanse salve.
  - **Fixes Applied**:
    - Added `purifying_salve` to `GAME_ITEMS` and `POTION_SHOP_CATALOG` (cleanses all 10 debuffs: poison, burning, bleeding, corrosion, slowed, frozen, stunned, cursed, feared, shocked).
    - Updated `CombatEngine.executeUseItem` with strict target validation:
      - Revival items (`revivesDowned`) strictly rejected on conscious allies without item loss.
      - Standard potions strictly cannot revive downed allies without item loss.
      - Unusable items on full HP/MP and no affliction are not consumed.
      - Full debuff cleansing correctly removes all negative status effects.

- **3. COMBINED GAMEPLAY INTEGRATION**: **PASS**
  - Verified end-to-end integration scenario: Affliction -> Item Cleanse -> Save/Load persistence -> Combat defeat -> Clean Retry/Restart -> Narrative Story continuity without corrupted state.

- **Status Registry**:
  - `DEATH-RESTART-LOOP`: **PASS**
  - `ESSENTIAL-ITEMS`: **PASS**
  - `SAVE-LOAD-REGRESSION`: **PASS**
  - `NARRATIVE-INTEGRATION`: **PASS**
  - `MP-ROOM-JOIN-01`: **OPEN / BLOCKED** (Phase 12 scope)
  - `PHASE-7`: **CLOSED (PASS)**
  - `PHASE-8-READINESS`: **READY**

---

## Phase 7 (Living World, Exploration & Social) — Verification & Closure Highlights

- **1. Living World Simulation**:
  - **Dynamic Town & NPC Ecosystem**: Town statuses (`threatened`, `saved`, `prospering`, `festival`, `evacuated`, `corrupted`) reflect quest outcomes and corruption levels. NPCs change status (`alive`, `rescued`, `missing`, `fallen`, `hostile`, `allied`), location (e.g., Tomas relocates to Tavern upon rescue), and opinions.
  - **Faction Politics & Diplomacy**: Real continental diplomacy for 4 factions (Villagers, Guild, Syndicate, Cult) tracking standing, territorial control, border tension (0-100), power balance, and treaties. Reputations dynamically grant merchant discounts, training price drops, black market access, or ambush risks.
  - **Multi-Stage World Event Chains**: Cascading event chains (e.g. *The Creeping Cerulean Blight*, *Black Hollow Shadow War*) advance across stages with escalating severity (`low`, `medium`, `high`, `crisis`) impacting regional threat.
  - **Area Danger & Continental Pressure**: Real-time `getAreaDanger` calculating base threat, active events modifier, corruption modifier, threat surge, enemy damage multipliers, and DC check adjustments. Continental World Pressure (0-100%) tracking continent-wide stress.

- **2. Exploration, Discovery & Environmental Storytelling**:
  - **Fog of War System**: Every sub-location tracks precise fog state (`hidden` -> `rumored` -> `explored`).
  - **Cartography & Progress**: Regional exploration progress percentage (0-100%) displayed on interactive World Map.
  - **Secret Locations & Shortcuts**: Hidden smuggler's coves, ancient dwarven vaults, and forgotten shrines discoverable via tavern rumors and environmental clues.
  - **POI Inspection**: Environmental points of interest inspectable during exploration.

- **3. Social, Rumors & Investigation Notebook**:
  - **Tavern Rumor Gathering**: Interactive gossip and leads purchase in Hearthfire Tavern, unlocking real map locations, secret shortcuts, and investigation clues.
  - **Investigation & Clue Journal**: Dedicated notebook tracking gathered clues (documents, physical evidence, testimonies, environmental) and mysteries (e.g., *The Poisoned Well of Eldermoor*, *The Syndicate Informant in Town*, *The Lost Titan Vault of Astralis*).
  - **Multi-Solution Deductions**: Synthesizing required clues unlocks deductions (e.g., Purifying spring vs hunting saboteur; decoy sting vs double agent), awarding XP, gold, faction standing, story flags, and stamping permanent player legacy decisions.

- **4. Verification Evidence**:
  - `scripts/test_phase7_living_world.ts`: **53/53 PASSED (100%)**
  - `scripts/test_critical_defects_closure.ts`: **66/66 PASSED (100%)**
  - `npm run lint`: **CLEAN (0 errors)**
  - `npm run build`: **SUCCESSFUL (compiled cleanly)**

---

## Phase 12 (Multiplayer Full Repair) — Blocker & Status Registry

- **Status**: **LOCKED / PLANNED** (Work deferred from previous phases; remaining blocker tracked transparently)
- **Current Technical State**:
  - Room Code Normalization: Standardized to case-insensitive, dash-tolerant, whitespace-trimmed, and invite-URL extractable format.
  - Server-Authoritative Roster: Server maintains single source of truth for player membership and host delegation.
  - Atomic File Persistence: Implemented on `/tmp/aetheria_active_rooms.json` using atomic rename to guard against concurrent write corruption.
  - Automated Integration Tests: `scripts/verify_multiplayer_robustness.ts` passes **15/15 tests (100%)**.
- **Tracked Blocker (Why Phase 12 is NOT Marked Closed)**:
  - **Live Dual-Client Physical Device Testing**: The single-process headless CI/sandbox execution environment cannot execute true live cross-device or independent physical browser peer-to-peer networking.
  - **Durable Persistence Scope**: Storage in `/tmp` is ephemeral and does not support multi-instance cluster environments without a shared persistent database.
  - In accordance with the engineering mandate, multiplayer room join cannot be reported as fully closed until verified on 2 separate physical devices or independent browser environments under real network conditions.
