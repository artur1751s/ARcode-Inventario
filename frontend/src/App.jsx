import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Auth from "./components/Auth.jsx";
import Main from "./components/Main.jsx";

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

    return isAuthPage ? (
        <Auth
            key={location.pathname}
            register={location.pathname === "/register"}
        />
    ) : (
        <Main />
    );
}