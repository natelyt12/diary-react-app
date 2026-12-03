import { createContext, useContext, useState, useEffect } from "react";
import { THEME_OPTIONS } from "../constants/appearance";
import { reqGoogleAccessToken } from "../services/googleAuthService";

const APP_SETTINGS_STORAGE_KEY = "appSettings";
const GOOGLE_AUTH_STORAGE_KEY = "googleAuth";
const TOKEN_TTL_MS = 50 * 60 * 1000; // Token Google sống ~60 phút, lưu 50 phút để tránh hết hạn giữa chừng

const DEFAULT_SETTINGS = {
  theme: THEME_OPTIONS[0].id,
  showSecond: true,
  showWallpaper: false,
  nickname: "",
};

function readSavedSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(APP_SETTINGS_STORAGE_KEY) || "null");
    return saved && typeof saved === "object" ? { ...DEFAULT_SETTINGS, ...saved } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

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
  const [settings, setSettings] = useState(readSavedSettings);
  const [googleAuth, setGoogleAuth] = useState(readSavedGoogleAuth);
  const googleToken = googleAuth?.token || null;
  const googleUser = googleAuth?.user || null;

  const updateSetting = (key, value) => {
    setSettings((prev) => ({
      ...prev,
      [key]: typeof value === "function" ? value(prev[key]) : value,
    }));
  };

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
    localStorage.setItem(APP_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    document.documentElement.dataset.theme = settings.theme;
  }, [settings]);

  return (
    <ThemeContext.Provider
      value={{
        theme: settings.theme,
        setTheme: (value) => updateSetting("theme", value),
        googleToken,
        googleUser,
        handleLoginGoogle,
        handleLogoutGoogle,
        showSecond: settings.showSecond,
        setShowSecond: (value) => updateSetting("showSecond", value),
        showWallpaper: settings.showWallpaper,
        setShowWallpaper: (value) => updateSetting("showWallpaper", value),
        nickname: settings.nickname,
        setNickname: (value) => updateSetting("nickname", value),
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useSettings() {
  return useContext(ThemeContext);
}
