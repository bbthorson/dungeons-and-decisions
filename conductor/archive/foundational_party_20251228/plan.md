# Plan: Foundational Party Framework

This plan follows the project workflow: Test-Driven Development and incremental commits.

## Phase 1: Project Scaffolding & Character Foundation [checkpoint: 7fc385e]
*   [x] **Task: Initialize Next.js [~] **Task: Initialize Next.js & Firebase** Firebase** (b31e64c)
    *   [ ] Write Tests: Verify Firebase configuration and project initialization.
    *   [ ] Implement: `npx create-next-app` (using the tech-stack guidelines) and set up Firebase SDK.
*   [x] **Task: Define Character [~] **Task: Define Character & Party Schemas** Party Schemas** (0319588)
    *   [ ] Write Tests: Validate TypeScript interfaces for `Character`, `Party`, and `Card`.
    *   [ ] Implement: Create `types/index.ts` with the "Ludology of the Ledger" definitions.
*   [ ] **Task: Conductor - User Manual Verification 'Phase 1: Foundation' (Protocol in workflow.md)**

## Phase 2: The Ludological Assessment (Onboarding) [checkpoint: 3505caa]
*   [x] **Task: Implement Assessment UI Components** (6f67722)
    *   [ ] Write Tests: Verify the rendering and navigation of the multi-step assessment form.
    *   [ ] Implement: Build the `AssessmentForm` with Tailwind "Adventurer's Map" styling.
*   [x] **Task: Character Persistence Logic** (32033e0)
    *   [ ] Write Tests: Verify that assessment results are correctly saved to Firestore.
    *   [ ] Implement: Create `services/characterService.ts` to handle Firestore interactions.
*   [ ] **Task: Conductor - User Manual Verification 'Phase 2: Assessment' (Protocol in workflow.md)**

## Phase 3: Party Formation (Merging) [checkpoint: e9aa346]
*   [x] **Task: Implement "Summoning Scroll" Invitation** (6c78721)
    *   [ ] Write Tests: Verify generation of unique invite tokens and URL resolution.
    *   [ ] Implement: Build the `inviteLink` generation logic and the `PartyJoin` route.
*   [x] **Task: Party State Management** (26acbc2)
    *   [ ] Write Tests: Verify that merging two characters correctly updates the `Party` document in Firestore.
    *   [ ] Implement: Create `services/partyService.ts` to manage party composition and state.
*   [ ] **Task: Conductor - User Manual Verification 'Phase 3: Merging' (Protocol in workflow.md)**

## Phase 4: The Questing Dashboard [checkpoint: 1715af9]
*   [x] **Task: Build the "Contextual Map" UI** (168a81e)
    *   [ ] Write Tests: Verify that the dashboard correctly displays the mapping of categories to cards.
    *   [ ] Implement: Create the `QuestDashboard` and `LoadoutMap` components using Framer Motion for "Magical" accents.
*   [x] **Task: Manual Inventory Management** (6bda777)
    *   [ ] Write Tests: Verify that users can add/edit card names in their "Inventory."
    *   [ ] Implement: Build the inventory edit UI within the dashboard.
*   [ ] **Task: Conductor - User Manual Verification 'Phase 4: Dashboard' (Protocol in workflow.md)**
