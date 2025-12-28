# Specification: Foundational Party Framework

## 1. Overview
This track implements the core "Dungeons & Decisions" user journey: assessing individual financial DNA, merging partners into a "Questing Party," and providing a grounded, thematic dashboard for spending decisions.

## 2. User Stories
*   As a new user, I want to take a "Ludological Assessment" so that my financial "Race" and "Class" are determined.
*   As a partner, I want to send a "Summoning Scroll" (invite link) so that I can merge my financial life with my partner's.
*   As a member of a Party, I want to see a "Contextual Map" of my cards so that I know exactly which "Weapon" to use for common spending categories.

## 3. Technical Requirements
*   **Next.js + Firebase:** Use Firebase Auth for identity (RPG persona only) and Firestore for character/party data.
*   **Zustand State:** Manage the local `character` and `party` state.
*   **Thematic UI:** Implement the "Adventurer's Map" styling using Tailwind CSS.

## 4. Key Components
*   `AssessmentFlow`: A multi-step form to determine Class (Wizard, Monk, etc.) and Race (Ancient, Nomad, etc.).
*   `PartyLink`: Logic to generate and resolve unique invite URLs.
*   `QuestDashboard`: The primary view containing the `LoadoutMap`.
*   `LoadoutMap`: A visual grid or list mapping categories (Dining, Groceries, etc.) to user-provided card names.

## 5. Security & Privacy
*   No real names or bank account numbers stored in the MVP.
*   Users identified by their RPG persona and a unique Firebase UID.
