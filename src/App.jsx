import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/dashboard";
import Write from "./pages/write";
import Summary from "./pages/summary";
import Settings from "./pages/settings";
import { SettingProvider } from "./context/SettingContext";

const App = () => {
  return (
    <SettingProvider>
      <BrowserRouter>
        <div className="bg-neutral-50 dark:bg-zinc-950 min-h-dvh">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/write" element={<Write />} />
            <Route path="/summary" element={<Summary />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </div>
      </BrowserRouter>
    </SettingProvider>
  );
};

export default App;
