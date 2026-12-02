import { createContext, useContext, useState, useEffect } from "react";
import { THEME_OPTIONS } from "../constants/appearance";
import { reqGoogleAccessToken } from "../services/googleAuthService";

const GOOGLE_AUTH_STORAGE_KEY = "googleAuth";
const TOKEN_TTL_MS = 50 * 60 * 1000; // Token Google sống ~60 phút, lưu 50 phút để tránh hết hạn giữa chừng

function readSavedGoogleAuth() {
  try {
    const saved = JSON.parse(localStorage.getItem(GOOGLE_AUTH_STORAGE_KEY) || "null");
    if (!saved?.token || Date.now() >= saved.expiresAt) {
      localStorage.removeItem(GOOGLE_AUTH_STORAGE_KEY);
      return null;
    }
    return saved;
  } catch {
    return null;
  }
}

export const ThemeContext = createContext({});

export function SettingProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || THEME_OPTIONS[0].id);
  const [googleAuth, setGoogleAuth] = useState(readSavedGoogleAuth);
  const [showSecond, setShowSecond] = useState(() => {
    const saved = localStorage.getItem("showSecond");
    return saved === null ? true : saved === "true";
  });
  const googleToken = googleAuth?.token || null;
  const googleUser = googleAuth?.user || null;

  const handleLoginGoogle = async () => {
    const token = await reqGoogleAccessToken();
    let user = null;
    const res = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      user = {
        name: data.name,
        email: data.email,
        picture: data.picture,
      };
    }
    const nextAuth = { token, user, expiresAt: Date.now() + TOKEN_TTL_MS };
    localStorage.setItem(GOOGLE_AUTH_STORAGE_KEY, JSON.stringify(nextAuth));
    setGoogleAuth(nextAuth);
  };

  const handleLogoutGoogle = async () => {
    if (googleToken && window.google?.accounts?.oauth2) {
      window.google.accounts.oauth2.revoke(googleToken);
    }
    localStorage.removeItem(GOOGLE_AUTH_STORAGE_KEY);
    setGoogleAuth(null);
  };

  useEffect(() => {
    localStorage.setItem("theme", theme);
    localStorage.setItem("showSecond", showSecond);
    document.documentElement.dataset.theme = theme;
  }, [theme, showSecond]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        googleToken,
        googleUser,
        handleLoginGoogle,
        handleLogoutGoogle,
        showSecond,
        setShowSecond,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useSettings() {
  return useContext(ThemeContext);
}
