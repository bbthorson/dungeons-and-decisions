# Tech Stack: Dollars & Decisions (D&D)

## 1. Frontend Framework
*   **Next.js (React):** Primary framework for building a responsive, high-performance web application.
*   **TypeScript:** For type safety and better developer experience, especially handling complex financial and RPG state logic.

## 2. Styling & Animation
*   **Tailwind CSS:** For rapid, utility-first styling to create the "Adventurer's Map" UI.
*   **Framer Motion:** To power the "Magical" layer of the UI with animations for Spells, Level-ups, and transition effects.
*   **Icons:** Lucide React (for functional icons) + Custom SVG iconography (for RPG flavor).

## 3. Backend & Infrastructure (The Firebase Ecosystem)
*   **Firebase Authentication:** Handles user sign-up, login, and "Party" merging (linking accounts).
*   **Cloud Firestore:** Real-time NoSQL database for storing user "Inventory," Quest progress, and Party state.
*   **Cloud Functions for Firebase:** For server-side logic such as "Spell" execution, complex reward calculations, and daily state updates.
*   **Firebase Hosting:** For deploying and serving the application.
*   **Firebase Storage:** If needed for storing user-uploaded "Scrolls" (statement PDFs) in future versions.

## 4. State Management
*   **Zustand:** A lightweight, fast state management library ideal for handling the "Character" and "Party" state across the app.

## 5. Development Tools
*   **ESLint & Prettier:** For code quality and consistent formatting.
*   **Testing:** Vitest + React Testing Library for unit and component testing.
