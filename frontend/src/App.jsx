import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import AuthPage from "./pages/AuthPage.jsx";
import AppLayout from "./layout/AppLayout.jsx";

export default function App() {
  const location = useLocation();
  const isAuthPage = location.pathname === "/login" || location.pathname === "/register";

  useEffect(() => {
    document.title = location.pathname === "/login"
      ? "ARcode - Login"
      : location.pathname === "/register"
        ? "ARcode - Sign up"
        : "ARcode";
  }, [location.pathname]);

  return isAuthPage
    ? <AuthPage key={location.pathname} register={location.pathname === "/register"} />
    : <AppLayout />;
}
