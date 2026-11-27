import { createContext, useContext, useState, useEffect } from "react";
import { THEME_OPTIONS } from "../constants/appearance";

export const ThemeContext = createContext();

export function SettingProvider({ children }) {
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || THEME_OPTIONS[0].id,
  );
  useEffect(() => {
    localStorage.setItem("theme", theme);
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useSettings() {
  return useContext(ThemeContext);
}
