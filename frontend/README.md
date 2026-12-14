# Flashcards Maker — Frontend

React 19 SPA клієнт для **Flashcards Maker**.

## Стек

- **UI / Routing:** React 19, React Router v7 (Data Mode — `createBrowserRouter`, `RouterProvider`, `React.lazy` + `Suspense`)
- **Server State:** TanStack Query v5 + Axios (доменні API-модулі в `src/api/`, централізований `queryKeys.js`)
- **Client UI State:** Zustand (`persist` у `localStorage`) + React Context (`AuthProvider`)
- **Forms & Validation:** React Hook Form + Zod
- **Styling:** SCSS Modules (`*.module.scss`) + 2-рівневі Design Tokens (`src/styles/tokens.css`)
- **Testing & Quality:** Vitest, React Testing Library, MSW, `axe-core` (WCAG 2.2 AA), ESLint, Prettier, GitHub Actions CI

---

## Архітектура: провайдери, стор і дерево компонентів

### 1. Глобальний стан (без prop drilling)

```mermaid
flowchart LR
  subgraph Global["Джерела глобального стану"]
    Auth["AuthProvider<br/>useAuth(): isAuth, user"]
    Zustand["useAppStore (Zustand + persist)<br/>isTheOnlyUserMode"]
    TQ["TanStack Query Cache<br/>sets, flashcards, categories, practice"]
  end

  subgraph Consumers["Споживачі"]
    Guards["GuestOnlyLayout / ProtectedLayout<br/>NotFoundPage / NotAllowedPage"]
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

### 2. Дерево компонентів та передача пропсів

```mermaid
flowchart TD
  App["App<br/>(QueryClientProvider + Toaster + AuthProvider)"] --> Router["RouterProvider (routes.js)"]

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

## Розподіл стану

| Тип стану           | Інструмент                                 | Приклади в проєкті                                                                                            |
| ------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| **Server state**    | TanStack Query (`src/api/`)                | Профіль користувача (`user`, `user.isPublic`), сети, картки, контексти, категорії, прогрес практики           |
| **Auth context**    | React Context (`AuthProvider` / `useAuth`) | Глобальний доступ до `{ isAuth, user }` без prop drilling у guards, `Header`, `MyProfilePage`, `SettingsPage` |
| **Client UI state** | Zustand + `persist` (`useAppStore`)        | `isTheOnlyUserMode` (режим єдиного користувача — зберігається лише на клієнті в `localStorage`)               |
| **URL state**       | React Router (`useSearchParams`)           | Пагінація деталей сету (`page`, `pageSize`), режим практики (`mode`, `isReversed`), `returnUrl`               |
| **Local state**     | `useState` / `useForm`                     | Відкриття модалок, поля форм, активне меню, стан завдань у тренажері                                          |

---

## Оптимізація продуктивності та доступність (WCAG 2.2)

- **Профілювання (Chrome Performance Trace «до» та React DevTools Profiler «після»):**
  - **Сценарій:** набір пошукового запиту в полі пошуку на сторінці списку сетів (`SetsPageLayout`, ~20 карток).
  - **Причини «до»:** чернетка `searchText` зберігалась у `useSetsListWithFilters` (рівень сторінки), а об'єкт `pagination`, `extraCard` і порожні масиви `[]` створювались заново на кожен рендер, інвалідуючи `React.memo(SetsGrid)`.

| Метрика                            | До (Chrome Trace)          | Після (React Profiler)                          |
| ---------------------------------- | -------------------------- | ----------------------------------------------- |
| `SetsGrid` (набір тексту в пошуку) | 10 рендерів (**982.7 ms**) | **0 рендерів (0 ms)**                           |
| `SetCard` (набір тексту в пошуку)  | 20+ карток (**103.9 ms**)  | **0 рендерів (0 ms)**                           |
| `SetsPageLayout` / фільтри (пошук) | На кожен символ            | **0 рендерів** (тільки `SetsSearchBar`)         |
| Час коміту на 1 символ (dev-режим) | до **262 ms**              | **2.9–6.0 ms** (сумарно 40.4 ms / 8 символів)   |
| `FlashcardsGrid` (деталі сету)     | 3 рендери (**153.9 ms**)   | **0 рендерів (0 ms)** при модалках і категоріях |
| `FlashcardTile` (деталі сету)      | 8 рендерів (**97.1 ms**)   | **0 рендерів (0 ms)** при модалках і категоріях |

- **Точкові оптимізації:**
  - **Локалізація стану (state colocation):** чернетка пошуку перенесена в `SetsSearchBar`, форма профілю відокремлена від `StatsGrid` у `ProfileForm`, підписки `useWatch` ізольовані в `DefinitionHintButton`, `SetLanguageFields` та `SetAiPromptField`, незалежні ШІ-контроли винесені в `AiFileControl` / `AiLimitControl`, стани модалок перенесені в тригери (`CreateSetCard`, `AddFlashcardTrigger`, `AddCategoryTrigger`, `ResetProgressTrigger`, `AddContextTrigger`, `ContextActions`, секції `SettingsPage`), скрол-клас у `useHeaderState` перемикається через `ref` з `{ passive: true }`.
  - **`React.memo` для важких списків:** `SetsGrid`, `SetCard`, `FlashcardsGrid`, `FlashcardTile`, `PaginationFooter`.
  - **Стабільні посилання:** спільні `EMPTY_ARRAY` (`src/constants/empty.js`) та `usePaginationMeta` (`src/hooks/usePaginationMeta.js`), мемоїзований `createSetCard` у `MySetsPage`, стабільний `deleteMutation.mutate` у `FlashcardsGrid`.
  - **Code splitting** маршрутів через `React.lazy` + `Suspense` у `routes.js` та `ProtectedLayout`.
- **Доступність:** фокус-пастки (`useFocusTrap`) у `Modal` / `ConfirmModal`, `prefers-reduced-motion` (`@mixin motion-safe` + `scrollToTop`), skip-link, клавіатурне керування тренажером і формами, автоматичні `axe-core` перевірки (`src/__tests__/axe.js`) у тестах компонентів і сторінок.

---

## Команди

Виконувати в теці `frontend/`:

- `npm run dev` — локальний dev-сервер (http://localhost:5173)
- `npm run lint` — перевірка ESLint
- `npm run format` / `npm run format:check` — форматування Prettier
- `npm test -- --run` — одноразовий запуск тестів Vitest
- `npm run build` — production-збірка в `dist/`
