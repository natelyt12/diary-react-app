import { useNavigate } from "react-router-dom";
import Button from "../components/interface/Button";
import Toggle from "../components/interface/Toggle";
import { X } from "@phosphor-icons/react";
import { useSettings } from "../context/SettingContext";
const Settings = () => {
  const navigate = useNavigate();
  const { theme, setTheme } = useSettings();
  return (
    <div className="min-h-dvh flex flex-col bg-neutral-50 dark:bg-zinc-950 text-neutral-900 dark:text-white">
      <header className="bg-white dark:bg-zinc-900 border-b border-neutral-200 dark:border-zinc-800">
        <div className="max-w-3xl w-full mx-auto flex items-center justify-between px-6 h-16">
          <h1 className="text-base font-semibold text-neutral-900 dark:text-white">
            Cài đặt ứng dụng
          </h1>
          <Button
            variant="ghost"
            icon={<X size={20} />}
            onClick={() => navigate("/")}
            aria-label="Đóng"
          />
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-4 py-4 flex flex-col md:flex-row gap-4">
        <section className="flex-1 min-h-105">
          <div className="shadow-card px-4 py-3.5 bg-white dark:bg-zinc-900 rounded-xl flex items-center justify-between gap-4">
            <div>
              <label
                htmlFor="theme_switcher"
                className="text-sm font-medium text-neutral-900 dark:text-white cursor-pointer"
              >
                Giao diện tối
              </label>
              <p className="text-xs text-neutral-500 dark:text-zinc-400 mt-0.5">
                Giảm độ chói khi sử dụng vào ban đêm
              </p>
            </div>
            <Toggle
              id="theme_switcher"
              checked={theme === "dark"}
              onChange={(e) => setTheme(e.target.checked ? "dark" : "light")}
            />
          </div>
        </section>
      </main>
    </div>
  );
};

export default Settings;
