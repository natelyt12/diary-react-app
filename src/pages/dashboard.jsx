import Sidebar from "../components/section/Sidebar";
import Timeline from "../components/section/Timeline";
import WallpaperBackground from "../components/interface/WallpaperBackground";

const Dashboard = () => {
  return (
    <div className="relative min-h-dvh">
      <WallpaperBackground />
      <div className="dashboard_container relative z-10 max-w-7xl mx-auto px-4 py-4 md:py-0 flex flex-col md:flex-row gap-4 md:gap-6">
        <Sidebar />
        <Timeline />
      </div>
    </div>
  );
};

export default Dashboard;
