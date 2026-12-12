# Flashcards Maker — Frontend

React 19 SPA клієнт для **Flashcards Maker**.

## Стек

- **UI / Routing:** React 19, React Router v7 (Data Mode — `createBrowserRouter`, `RouterProvider`, `React.lazy` + `Suspense`)
- **Server State:** TanStack Query v5 + Axios (доменні API-модулі в `src/api/`, централізований `queryKeys.js`)
- **Client UI State:** Zustand (`persist` у `localStorage`) + React Context (`AuthProvider`)
- **Forms & Validation:** React Hook Form + Zod
- **Styling:** SCSS Modules (`*.module.scss`) + 2-рівневі Design Tokens (`src/styles/tokens.css`)
- **Testing & Quality:** Vitest, React Testing Library, MSW, ESLint, Prettier, GitHub Actions CI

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
    Settings["SettingsPage"]
    MySets["MySetsPage"]
    DataLayouts["SetsPageLayout / SetDetailsLayout<br/>PracticeMapPage / PracticeTestPage"]
  end

  Auth -->|"isAuth"| Guards
  Auth -->|"user"| Header
  Auth -->|"user"| Profile
  Auth -->|"user.isPublic"| Settings

  Zustand -->|"isTheOnlyUserMode"| Header
  Zustand -->|"isTheOnlyUserMode"| MySets
  Zustand -->|"isTheOnlyUserMode, setTheOnlyUserMode"| Settings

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
  Protected --> Practice["PracticeMapPage / PracticeTestPage"]
  Protected --> UserPub["UserProfilePage / UserSetsPage"]

  Layout --> Header["Header"]
  Layout --> Explore["ExploreSetsPage"]
  Layout --> MySets["MySetsPage"]
  Layout --> MyProfile["MyProfilePage"]
  Layout --> Settings["SettingsPage"]

  Explore -->|"endpoint, isMine=false"| SetsLayout["SetsPageLayout"]
  MySets -->|"endpoint, isMine=true, extraCard"| SetsLayout
  SetsLayout -->|"filters, categories, types, onChange"| FilterPanel["SetsFilterPanel"]
  SetsLayout -->|"sets, isMine, withTop"| SetsGrid["SetsGrid"]
  SetsLayout -->|"pagination, onPageChange"| Pagination["PaginationFooter"]
  SetsGrid -->|"set, isMine, withTop"| SetCard["SetCard"]

  Details -->|"endpoint, setId, isMine, onBack"| DetailsLayout["SetDetailsLayout"]
  DetailsLayout -->|"setInfo, isMine, onAddCard"| SetHeader["SetHeader"]
  DetailsLayout -->|"pagination, options, onChange"| PageSize["PageSizeSelector"]
  DetailsLayout -->|"cards, setId, onPageChange"| CardsGrid["FlashcardsGrid"]
  CardsGrid -->|"card, setId, isMine, onDelete"| CardTile["FlashcardTile"]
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

## Команди

Виконувати в теці `frontend/`:

- `npm run dev` — локальний dev-сервер (http://localhost:5173)
- `npm run lint` — перевірка ESLint
- `npm run format` / `npm run format:check` — форматування Prettier
- `npm test -- --run` — одноразовий запуск тестів Vitest
- `npm run build` — production-збірка в `dist/`
