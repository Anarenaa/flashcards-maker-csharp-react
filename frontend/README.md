# Flashcards Maker — Frontend

React 19 + TypeScript SPA client for **Flashcards Maker**.

- **Live Demo (Vercel):** [https://flashcards-maker-app.vercel.app](https://flashcards-maker-app.vercel.app)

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
    SetFormNode["SetForm"]
    DataLayouts["SetsPageLayout / SetDetailsLayout<br/>PracticeMapPage / PracticeTestPage"]
  end

  Auth -->|"isAuth"| Guards
  Auth -->|"user"| Header
  Auth -->|"user"| Profile
  Auth -->|"user.isPublic"| SettingsPub

  Zustand -->|"isTheOnlyUserMode"| Header
  Zustand -->|"isTheOnlyUserMode"| DataLayouts
  Zustand -->|"isTheOnlyUserMode"| SetFormNode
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
  Protected --> UserProfile["UserProfilePage"]
  Protected --> UserSets["UserSetsPage"]

  Layout --> Header["Header"]
  Layout --> Explore["ExploreSetsPage"]
  Layout --> MySets["MySetsPage"]
  Layout --> MyProfile["MyProfilePage"]
  Layout --> Settings["SettingsPage"]

  Explore -->|"endpoint, isMine=false, loadingText, emptyText"| SetsLayout["SetsPageLayout"]
  MySets -->|"endpoint, isMine=true, loadingText, extraCard"| SetsLayout
  MySets --> CreateCard["CreateSetCard"]
  CreateCard -->|"isOpen, onClose"| SetForm["SetForm<br/>(FormProvider)"]
  SetForm -->|"types, onSwapLanguages"| SetLang["SetLanguageFields"]
  SetForm --> SetAiPrompt["SetAiPromptField"]
  SetForm --> AiFile["AiFileControl"]
  SetForm --> AiLimit["AiLimitControl"]
  SetForm -->|"cards, onRemove"| GenPreview["GeneratedCardsPreview"]

  SetsLayout -->|"filters, categories, types, pagination, onChange, onSubmitSearch, onClearSearch, onResetFilters"| FilterPanel["SetsFilterPanel"]
  FilterPanel -->|"activeProgress, onChange"| Tabs["SetsProgressTabs"]
  FilterPanel -->|"startItem, endItem, totalItems, onSubmitSearch, onClearSearch"| SearchBar["SetsSearchBar"]
  FilterPanel -->|"categoryId, setType, fromLangCode, categories, types, onChange, hasResettableFilters, onResetFilters"| Filters["SetsFilters"]
  SetsLayout -->|"sets, withTop, isLoading, isFetching, isMine, loadingText, emptyText, extraCard"| SetsGrid["SetsGrid"]
  SetsLayout -->|"pagination, onPageChange"| Pagination["PaginationFooter"]
  SetsGrid -->|"set, isMine, withTop"| SetCard["SetCard"]
  SetCard -->|"isOpen, onClose, initialData"| SetForm

  MyProfile -->|"currentUser"| ProfileForm["ProfileForm"]
  ProfileForm -->|"avatarPreview, onImageChange, onRemoveAvatar"| AvatarSec["ProfileAvatarSection"]
  MyProfile -->|"setsCount, flashcardsCount, completedSets, masteredCards"| StatsGrid["StatsGrid"]
  UserProfile -->|"setsCount, flashcardsCount, completedSets, masteredCards, columnCount=4"| StatsGrid
  UserSets -->|"sets, withTop=false, isLoading, isFetching, emptyText"| SetsGrid
  UserSets -->|"pagination, onPageChange"| Pagination

  Settings --> PubRow["PublicitySettingRow"]
  Settings --> SoloRow["SingleUserModeSettingRow"]
  Settings --> SupportBtn["ContactSupportTrigger"]
  SupportBtn -->|"isOpen, onClose"| SupportForm["ContactSupportForm"]
  Settings --> DelAcc["DeleteAccountSection"]

  Details -->|"endpoint, setId, isMine, onBack, backLabel, onPracticeLink"| DetailsLayout["SetDetailsLayout<br/>(SetDetailsContext)"]
  DetailsLayout -->|"setInfo, onBack, backLabel, isMine, ownerActions, onPractice"| SetHeader["SetHeader"]
  DetailsLayout -->|"totalItems, pageSize, onPageChange"| AddCardBtn["AddFlashcardTrigger"]
  AddCardBtn -->|"isOpen, onClose, setId, onCardAdded"| CardForm["FlashcardForm"]
  CardForm -->|"control, setId, onApplyHint"| HintBtn["DefinitionHintButton"]
  DetailsLayout --> AddCatBtn["AddCategoryTrigger"]
  AddCatBtn -->|"isOpen, onClose, setId"| AddCatForm["AddCategoryForm"]
  DetailsLayout -->|"pagination, options, onChange"| PageSize["PageSizeSelector"]
  DetailsLayout -->|"cards, flashcardsCount, isLoading, emptyText, page, pagination, onPageChange"| CardsGrid["FlashcardsGrid"]
  DetailsLayout -->|"pagination, onPageChange"| Pagination
  CardsGrid -->|"card, onDelete"| CardTile["FlashcardTile"]
  CardTile -->|"isOpen, onClose, setId, initialData"| CardForm
  CardTile -->|"isOpen, onClose, card, isSetMine"| CtxModal["FlashcardContextsModal"]
  CtxModal -->|"card"| AddCtx["AddContextTrigger"]
  CtxModal -->|"card, context, isDeleting, onDelete"| CtxAct["ContextActions"]
  AddCtx -->|"isOpen, onClose, card"| CtxForm["FlashcardContextForm"]
  CtxAct -->|"isOpen, onClose, card, initialData"| CtxForm

  PracticeMap -->|"name, to, unlocked, nextWillBeUnlocked, isLast"| PNodes["PracticeNode"]
  PracticeMap -->|"onConfirmBatch, onConfirmAll"| ResetBtn["ResetProgressTrigger"]
  ResetBtn -->|"isOpen, onConfirmBatch, onConfirmAll, onClose"| ResetModal["ResetProgressModal"]
  PracticeTest -->|"task, currentIndex, shuffle, saveStep, markWrong, nextTask, goToPrev, isReversed"| PTask["PracticeTask"]
  PracticeTest -->|"wrongCount, canRetry, onRetry, onRestart, onExit, onNextSession, isLastMode, isLastPage, isFinalMixedRound"| PSummary["PracticeSummary"]
  PTask -->|"card, currentIndex, isReversed, saveStep, nextTask, goToPrev"| ReviewAct["ReviewActivity (PracticeReview)"]
  PTask -->|"card, onAnswer, isReversed"| PQuiz["PracticeQuiz"]
  PTask -->|"batch, shuffle, onComplete, onSaveStep"| PMatch["PracticeMatching"]
  PTask -->|"card, onComplete, isReversed"| PWrite["PracticeWriting"]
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
- **Accessibility (WCAG 2.2 AA & `axe-core` Results):**
  - Focus traps (`useFocusTrap`) in `Modal` / `ConfirmModal`, `prefers-reduced-motion` (`@mixin motion-safe` + `scrollToTop`), skip link, keyboard navigation for practice activities and forms, and automated `axe-core` checks (`src/__tests__/axe.ts`) across UI components, forms, modals, and pages.
  - **Audit result:** `0` accessibility violations across all automated `axe-core` test suites. Real issues caught and fixed during testing: `aria-dialog-name` in `ResetProgressModal` (wrapped heading in `Modal.Header`), `heading-order` in `FlashcardTile` (`<h3>` → `<h2>`), and `aria-allowed-role` in `RouteErrorPage` (moved `role="alert"` from `<main>` to the alert card `<section>`).

---

## Component Pattern Justification (Compound Components)

`Modal` (`Modal.Header`, `Modal.Body`, `Modal.Footer`) and `FormField` (`FormField.Label`, `FormField.Control`, `FormField.Error`) are implemented using the **Compound Components** pattern backed by React Context:

- **Why chosen:** Both primitives have varying internal layouts (e.g., `SetForm` puts a `ToggleSwitch` inside `Modal.Header`, `ResetProgressModal` centers its header, and `FormField` wraps `<input>`, `<textarea>`, `<Select>`, or custom password inputs). Passing every variation via flat props (`title`, `headerExtra`, `footer`, `inputType`, etc.) would cause prop explosion and rigid layouts.
- **Key benefit:** Shared accessibility wiring happens automatically through internal context — `Modal` connects `aria-labelledby` to `Modal.Header`, and `FormField` links `htmlFor`, `id`, `aria-invalid`, and `aria-describedby` between `Label`, `Control`, and `Error` without manual boilerplate at call sites.
- **Trade-off:** Slightly more verbose JSX at call sites compared to a single-tag component, which is well worth the layout flexibility and guaranteed ARIA consistency.

---

## Implementation Summary by Level (E → A)

| Level | Focus                                                                                                                             |
| ----- | --------------------------------------------------------------------------------------------------------------------------------- |
| **E** | Modular folder structure, component decomposition, React Router v7 Data Mode (`404`/`403` + `ErrorBoundary`), Mermaid diagrams    |
| **D** | 2-tier CSS Design Tokens (`tokens.css`) + SCSS Modules, custom hooks, domain API layer (`src/api/`), React Hook Form + Zod        |
| **C** | TanStack Query + `AuthProvider` + Zustand (`persist`), WCAG 2.2 AA accessibility (`useFocusTrap`, reduced motion, `axe-core`)     |
| **B** | Compound Components (`Modal`, `FormField`), comprehensive Vitest + RTL + `user-event` + MSW test suite (47 files, 240+ tests)     |
| **A** | Chrome Trace & React Profiler optimizations, `React.lazy` code splitting, strict TypeScript (`strict: true`, 0 `any`), CI, Vercel |

---

## AI Usage Note

AI tooling was used as a pair-programming assistant during refactoring (architecture review, SCSS Modules migration, accessibility audits, test modernization, and TypeScript migration). All architectural decisions, profiling measurements, manual browser verification, and pull request reviews were performed and verified by the author.

---

## Scripts

Run inside the `frontend/` directory:

- `npm run dev` — start local dev server (`http://localhost:5173`)
- `npm run typecheck` — run TypeScript type checking (`tsc --noEmit`)
- `npm run lint` — run ESLint checks
- `npm run format` / `npm run format:check` — format / verify code with Prettier
- `npm test -- --run` — run Vitest test suite once
- `npm run build` — run typecheck and build production bundle into `dist/`
