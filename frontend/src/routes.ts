import { lazy } from "react";
import type { RouteObject } from "react-router";
import ProtectedLayout from "./components/layouts/ProtectedLayout";
import GuestOnlyLayout from "./components/layouts/GuestOnlyLayout";
import HomePage from "./pages/HomePage";
import RegisterPage from "./pages/auth/RegisterPage";
import LoginPage from "./pages/auth/LoginPage";
import VerifyEmailPage from "./pages/auth/reset-password/VerifyEmailPage";
import EmailSentPage from "./pages/auth/reset-password/EmailSentPage";
import ChangePasswordPage from "./pages/auth/reset-password/ChangePasswordPage";
import NotFoundPage from "./pages/NotFoundPage";
import NotAllowedPage from "./pages/NotAllowedPage";
import RouteErrorPage from "./pages/RouteErrorPage";

const AppLayout = lazy(() => import("./components/layouts/AppLayout"));
const ExploreSetsPage = lazy(() => import("./pages/user/ExploreSetsPage"));
const MySetsPage = lazy(() => import("./pages/user/MySetsPage"));
const SetDetailsPage = lazy(() => import("./pages/user/sets/SetDetailsPage"));
const MySetDetailsPage = lazy(
  () => import("./pages/user/sets/MySetDetailsPage"),
);
const MyProfilePage = lazy(() => import("./pages/user/MyProfilePage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const PracticeMapPage = lazy(
  () => import("./pages/user/practice/PracticeMapPage"),
);
const PracticeTestPage = lazy(
  () => import("./pages/user/practice/PracticeTestPage"),
);
const UserProfilePage = lazy(
  () => import("./pages/user/profile/UserProfilePage"),
);
const UserSetsPage = lazy(() => import("./pages/user/profile/UserSetsPage"));

export const routes: RouteObject[] = [
  {
    ErrorBoundary: RouteErrorPage,
    children: [
      {
        Component: GuestOnlyLayout,
        children: [
          { path: "/", Component: HomePage },
          { path: "register", Component: RegisterPage },
          { path: "login", Component: LoginPage },
          { path: "verify-email", Component: VerifyEmailPage },
          { path: "email-sent", Component: EmailSentPage },
          { path: "change-password", Component: ChangePasswordPage },
        ],
      },
      {
        Component: ProtectedLayout,
        children: [
          {
            Component: AppLayout,
            children: [
              { path: "main", Component: ExploreSetsPage },
              { path: "my-sets", Component: MySetsPage },
              { path: "my-profile", Component: MyProfilePage },
              { path: "settings", Component: SettingsPage },
            ],
          },
          { path: "sets/:id", Component: SetDetailsPage },
          { path: "sets/:id/practice", Component: PracticeMapPage },
          { path: "sets/:id/practice/test", Component: PracticeTestPage },
          { path: "my-sets/:id", Component: MySetDetailsPage },
          { path: "my-sets/:id/practice", Component: PracticeMapPage },
          { path: "my-sets/:id/practice/test", Component: PracticeTestPage },
          { path: "users/:id", Component: UserProfilePage },
          { path: "users/:id/sets", Component: UserSetsPage },
        ],
      },
      { path: "not-allowed", Component: NotAllowedPage },
      { path: "*", Component: NotFoundPage },
    ],
  },
];
