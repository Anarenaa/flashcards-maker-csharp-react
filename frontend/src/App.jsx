import { useState, useEffect } from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router";
import { Toaster } from "react-hot-toast";
import { useQuery } from "@tanstack/react-query";
import { authApi } from "./api/authApi";
import { usersApi } from "./api/usersApi";
import { queryKeys } from "./api/queryKeys";
import Loader from "./components/ui/Loader";
import AppLayout from "./components/layouts/AppLayout";
import HomePage from "./pages/HomePage";
import RegisterPage from "./pages/auth/RegisterPage";
import LoginPage from "./pages/auth/LoginPage";
import ExploreSetsPage from "./pages/user/ExploreSetsPage";
import MySetsPage from "./pages/user/MySetsPage";
import MyProfilePage from "./pages/user/MyProfilePage";
import SettingsPage from "./pages/SettingsPage";
import VerifyEmailPage from "./pages/auth/reset-password/VerifyEmailPage";
import EmailSentPage from "./pages/auth/reset-password/EmailSentPage";
import ChangePasswordPage from "./pages/auth/reset-password/ChangePasswordPage";
import SetDetailsPage from "./pages/user/sets/SetDetailsPage";
import MySetDetailsPage from "./pages/user/sets/MySetDetailsPage";
import PracticeMapPage from "./pages/user/practice/PracticeMapPage";
import PracticeTestPage from "./pages/user/practice/PracticeTestPage";
import UserProfilePage from "./pages/user/profile/UserProfilePage";
import UserSetsPage from "./pages/user/profile/UserSetsPage";

function App() {
  const [isTheOnlyUserMode, setIsTheOnlyUserMode] = useState(() => {
    const saved = localStorage.getItem("isTheOnlyUserMode");
    if (saved === null) {
      localStorage.setItem("isTheOnlyUserMode", "false");
      return false;
    }
    return saved === "true";
  });
  const navigate = useNavigate();
  const location = useLocation();

  const handleToggleTheOnlyUserMode = (newValue) => {
    setIsTheOnlyUserMode(newValue);
    localStorage.setItem("isTheOnlyUserMode", newValue ? "true" : "false");
  };

  const { data: authData, isLoading: isAuthLoading } = useQuery({
    queryKey: queryKeys.auth.me,
    queryFn: async () => {
      try {
        return await authApi.checkAuth();
      } catch {
        return false;
      }
    },
    staleTime: Infinity,
    retry: false,
  });

  const isAuth = Boolean(authData);

  const { data: user, isLoading: isUserLoading } = useQuery({
    queryKey: queryKeys.users.me,
    queryFn: usersApi.getMyProfile,
    staleTime: Infinity,
    enabled: isAuth,
  });

  useEffect(() => {
    if (isAuth && location.pathname === "/") {
      navigate("/main", { replace: true });
    }
  }, [isAuth, location.pathname, navigate]);

  if (isAuthLoading || (isAuth && isUserLoading)) {
    return (
      <Loader
        loadingText="Завантаження додатка..."
        scale={1.2}
        fullHeight={true}
      />
    );
  }

  return (
    <>
      <Toaster position="top-right" reverseOrder={false} />
      <Routes>
        <Route path="/" element={isAuth ? <ExploreSetsPage /> : <HomePage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="verify-email" element={<VerifyEmailPage />} />
        <Route path="email-sent" element={<EmailSentPage />} />
        <Route path="change-password" element={<ChangePasswordPage />} />

        <Route
          element={
            <AppLayout
              currentUser={user}
              isTheOnlyUserMode={isTheOnlyUserMode}
            />
          }
        >
          <Route path="main" element={<ExploreSetsPage />} />
          <Route
            path="my-sets"
            element={<MySetsPage isTheOnlyUserMode={isTheOnlyUserMode} />}
          />
          {
            //<Route path="my-collections" element={<MyCollectionsPage />} />
          }
          <Route
            path="my-profile"
            element={<MyProfilePage currentUser={user} />}
          />
          <Route
            path="settings"
            element={
              <SettingsPage
                isPublic={user?.isPublic}
                isTheOnlyUserMode={isTheOnlyUserMode}
                onToggleTheOnlyUserMode={handleToggleTheOnlyUserMode}
              />
            }
          />
        </Route>

        <Route path="sets/:id">
          <Route index element={<SetDetailsPage />} />
          <Route path="practice">
            <Route index element={<PracticeMapPage />} />
            <Route path="test" element={<PracticeTestPage />} />
          </Route>
        </Route>

        <Route path="my-sets/:id">
          <Route index element={<MySetDetailsPage />} />
          <Route path="practice">
            <Route index element={<PracticeMapPage />} />
            <Route path="test" element={<PracticeTestPage />} />
          </Route>
        </Route>

        <Route path="users">
          <Route path=":id" element={<UserProfilePage />} />
          <Route path=":id/sets" element={<UserSetsPage />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
