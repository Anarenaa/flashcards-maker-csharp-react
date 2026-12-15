# Flashcards Maker — Frontend

React 19 + TypeScript SPA client for **Flashcards Maker**.

## Tech Stack

- **Language / Typing:** TypeScript (`strict: true`, zero `any`, `@typescript-eslint/no-explicit-any: "error"`, shared domain types in `src/types/models.ts`)
- **UI / Routing:** React 19, React Router v7 (Data Mode — `createBrowserRouter`, `RouterProvider`, `ErrorBoundary`, `React.lazy` + `Suspense`)
- **Server State:** TanStack Query v5 + Axios (domain API modules in `src/api/`, centralized `queryKeys.ts`)
- **Client UI State:** Zustand (`persist` in `localStorage`) + React Context (`AuthProvider`)
- **Forms & Validation:** React Hook Form + Zod
- **Styling:** SCSS Modules (`*.module.scss`) + 2-tier Design Tokens (`src/styles/tokens.css`)
- **Testing & Quality:** Vitest, React Testing Library, `user-event`, MSW, `axe-core` (WCAG 2.2 AA), ESLint, Prettier, GitHub Actions CI

---

## Architecture: Providers, Store & Component Tree

### 1. Global State (No Prop Drilling)

```mermaid
flowchart LR
  subgraph Global["Global State Sources"]
    Auth["AuthProvider<br/>useAuth(): isAuth, user"]
    Zustand["useAppStore (Zustand + persist)<br/>isTheOnlyUserMode"]
    TQ["TanStack Query Cache<br/>sets, flashcards, categories, practice"]
  end

  subgraph Consumers["Consumers"]
    Guards["GuestOnlyLayout / ProtectedLayout<br/>NotFoundPage / NotAllowedPage / RouteErrorPage"]
    Header["Header"]
    Profile["MyProfilePage"]
    SettingsPub["PublicitySettingRow"]
    SettingsSolo["SingleUserModeSettingRow"]
    MySets["MySetsPage"]
    DataLayouts["SetsPageLayout / SetDetailsLayout<br/>PracticeMapPage / PracticeTestPage"]
  end

  Auth -->|"isAuth"| Guards
  Auth -->|"user"| Header
  Auth -->|"user"| Profile
  Auth -->|"user.isPublic"| SettingsPub

  Zustand -->|"isTheOnlyUserMode"| Header
  Zustand -->|"isTheOnlyUserMode"| MySets
  Zustand -->|"isTheOnlyUserMode, setTheOnlyUserMode"| SettingsSolo

  TQ -->|"useQuery / useMutation"| DataLayouts
```

### 2. Component Tree & Data Flow

```mermaid
flowchart TD
  App["App<br/>(QueryClientProvider + Toaster + AuthProvider)"] --> Router["RouterProvider (routes.ts + RouteErrorPage)"]

  Router --> Guest["GuestOnlyLayout"]
  Router --> Protected["ProtectedLayout (Suspense + lazy)"]
  Router --> Fallback["NotFoundPage (404) / NotAllowedPage (403)"]

  Guest --> AuthPages["HomePage / LoginPage / RegisterPage / ResetPassword"]
  AuthPages -->|"returnUrl"| GoogleBtn["GoogleLoginButton"]

  Protected --> Layout["AppLayout"]
  Protected --> Details["SetDetailsPage / MySetDetailsPage"]
  Protected --> PracticeMap["PracticeMapPage"]
  Protected --> PracticeTest["PracticeTestPage"]
  Protected --> UserPub["UserProfilePage / UserSetsPage"]

  Layout --> Header["Header"]
  Layout --> Explore["ExploreSetsPage"]
  Layout --> MySets["MySetsPage"]
  Layout --> MyProfile["MyProfilePage"]
  Layout --> Settings["SettingsPage"]

  Explore -->|"endpoint, isMine=false"| SetsLayout["SetsPageLayout"]
  MySets -->|"endpoint, isMine=true, extraCard"| SetsLayout
  MySets -->|"isTheOnlyUserMode"| CreateCard["CreateSetCard"]
  CreateCard --> SetForm["SetForm"]
  SetForm --> SetLang["SetLanguageFields"]
  SetForm --> SetAiPrompt["SetAiPromptField"]
  SetForm --> SetAiCtrl["SetAiControls"]
  SetAiCtrl --> AiFile["AiFileControl"]
  SetAiCtrl --> AiLimit["AiLimitControl"]

  SetsLayout -->|"filters, categories, types, onChange"| FilterPanel["SetsFilterPanel"]
  FilterPanel --> Tabs["SetsProgressTabs"]
  FilterPanel --> SearchBar["SetsSearchBar"]
  FilterPanel --> Filters["SetsFilters"]
  SetsLayout -->|"sets, isMine, withTop"| SetsGrid["SetsGrid"]
  SetsLayout -->|"pagination, onPageChange"| Pagination["PaginationFooter"]
  SetsGrid -->|"set, isMine, withTop"| SetCard["SetCard"]

  MyProfile -->|"currentUser"| ProfileForm["ProfileForm"]
  ProfileForm --> AvatarSec["ProfileAvatarSection"]
  MyProfile -->|"setsCount, flashcardsCount, ..."| StatsGrid["StatsGrid"]

  Settings --> PubRow["PublicitySettingRow"]
  Settings --> SoloRow["SingleUserModeSettingRow"]
  Settings --> SupportBtn["ContactSupportTrigger"]
  Settings --> DelAcc["DeleteAccountSection"]

  Details -->|"endpoint, setId, isMine, onBack"| DetailsLayout["SetDetailsLayout"]
  DetailsLayout -->|"setInfo, isMine, ownerActions"| SetHeader["SetHeader"]
  SetHeader --> AddCardBtn["AddFlashcardTrigger"]
  AddCardBtn --> CardForm["FlashcardForm"]
  CardForm --> HintBtn["DefinitionHintButton"]
  SetHeader --> AddCatBtn["AddCategoryTrigger"]
  DetailsLayout -->|"pagination, options, onChange"| PageSize["PageSizeSelector"]
  DetailsLayout -->|"cards, setId, onPageChange"| CardsGrid["FlashcardsGrid"]
  CardsGrid -->|"card, setId, isMine, onDelete"| CardTile["FlashcardTile"]
  CardTile --> CtxModal["FlashcardContextsModal"]
  CtxModal --> AddCtx["AddContextTrigger"]
  CtxModal --> CtxAct["ContextActions"]

  PracticeMap --> PNodes["PracticeNode"]
  PracticeMap --> ResetBtn["ResetProgressTrigger"]
  PracticeTest --> PTask["PracticeTask"]
  PracticeTest --> PSummary["PracticeSummary"]
  PTask --> ReviewAct["ReviewActivity (PracticeReview)"]
  PTask --> PQuiz["PracticeQuiz"]
  PTask --> PMatch["PracticeMatching"]
  PTask --> PWrite["PracticeWriting"]
```

---

## State Management Breakdown

| State Type          | Tool                                       | Examples in Project                                                                                           |
| ------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| **Server state**    | TanStack Query (`src/api/`)                | User profile (`user`, `user.isPublic`), sets, flashcards, contexts, categories, practice progress & limits    |
| **Auth context**    | React Context (`AuthProvider` / `useAuth`) | Global `{ isAuth, user }` access without prop drilling in route guards, `Header`, `MyProfilePage`, `Settings` |
| **Client UI state** | Zustand + `persist` (`useAppStore`)        | `isTheOnlyUserMode` (single-user mode persisted locally in `localStorage`)                                    |
| **URL state**       | React Router (`useSearchParams`)           | Set details pagination (`page`, `pageSize`), practice mode (`mode`, `isReversed`), `returnUrl`                |
| **Local state**     | `useState` / `useForm`                     | Modal open flags, form fields, active dropdown menus, practice activity state                                 |

---

## Performance Optimization & Accessibility (WCAG 2.2)

- **Profiling (Chrome Performance Trace "before" vs. React DevTools Profiler "after"):**
  - **Scenario:** typing a search query in the sets filter bar (`SetsPageLayout`, ~20 cards).
  - **Root causes "before":** the `searchText` draft lived in `useSetsListWithFilters` (page level), while `pagination`, `extraCard`, and fallback `[]` arrays were recreated on every render, invalidating `React.memo(SetsGrid)`.

| Metric                               | Before (Chrome Trace)     | After (React Profiler)                         |
| ------------------------------------ | ------------------------- | ---------------------------------------------- |
| `SetsGrid` (typing in search)        | 10 renders (**982.7 ms**) | **0 renders (0 ms)**                           |
| `SetCard` (typing in search)         | 20+ cards (**103.9 ms**)  | **0 renders (0 ms)**                           |
| `SetsPageLayout` / filters (search)  | Every keystroke           | **0 renders** (`SetsSearchBar` only)           |
| Commit time per keystroke (dev mode) | up to **262 ms**          | **2.9–6.0 ms** (40.4 ms total / 8 keystrokes)  |
| `FlashcardsGrid` (set details)       | 3 renders (**153.9 ms**)  | **0 renders (0 ms)** on modal/category actions |
| `FlashcardTile` (set details)        | 8 renders (**97.1 ms**)   | **0 renders (0 ms)** on modal/category actions |

- **Targeted Optimizations:**
  - **State colocation:** search draft moved into `SetsSearchBar`; profile form separated from `StatsGrid` into `ProfileForm`; `useWatch` subscriptions isolated in `DefinitionHintButton`, `SetLanguageFields`, and `SetAiPromptField`; independent AI controls split into `AiFileControl` / `AiLimitControl`; modal states moved into dedicated triggers (`CreateSetCard`, `AddFlashcardTrigger`, `AddCategoryTrigger`, `ResetProgressTrigger`, `AddContextTrigger`, `ContextActions`, `SettingsPage` sections); scroll class in `useHeaderState` toggled via `ref` with `{ passive: true }`.
  - **`React.memo` on heavy lists:** `SetsGrid`, `SetCard`, `FlashcardsGrid`, `FlashcardTile`, `PaginationFooter`.
  - **Stable references:** shared `EMPTY_ARRAY` (`src/constants/empty.ts`) and `usePaginationMeta` (`src/hooks/usePaginationMeta.ts`), memoized `createSetCard` in `MySetsPage`, stable `deleteMutation.mutate` in `FlashcardsGrid`.
  - **Route code splitting** via `React.lazy` + `Suspense` in `routes.ts` and `ProtectedLayout`.
- **Accessibility:** focus traps (`useFocusTrap`) in `Modal` / `ConfirmModal`, `prefers-reduced-motion` (`@mixin motion-safe` + `scrollToTop`), skip link, keyboard navigation for practice activities and forms, and automated `axe-core` checks (`src/__tests__/axe.ts`) across component and page tests.

---

## Scripts

Run inside the `frontend/` directory:

- `npm run dev` — start local dev server (`http://localhost:5173`)
- `npm run typecheck` — run TypeScript type checking (`tsc --noEmit`)
- `npm run lint` — run ESLint checks
- `npm run format` / `npm run format:check` — format / verify code with Prettier
- `npm test -- --run` — run Vitest test suite once
- `npm run build` — run typecheck and build production bundle into `dist/`
