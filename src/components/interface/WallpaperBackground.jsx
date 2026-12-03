import { useEffect, useMemo } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../../db";
import { useSettings } from "../../context/SettingContext";

// Hiển thị hình nền toàn màn hình đọc từ IndexedDB (bảng settings, key "bg_wallpaper")
const WallpaperBackground = () => {
  const { showWallpaper } = useSettings();
  const wallpaperRecord = useLiveQuery(() => (showWallpaper ? db.settings.get("bg_wallpaper") : null), [showWallpaper]);

  // Chuyển File/Blob thành blob URL tạm; dùng useMemo để không tạo URL mới mỗi lần re-render
  const wallpaperUrl = useMemo(() => {
    if (!wallpaperRecord?.value) return null;
    return URL.createObjectURL(wallpaperRecord.value);
  }, [wallpaperRecord]);

  useEffect(() => {
    if (!wallpaperUrl) return;
    return () => URL.revokeObjectURL(wallpaperUrl);
  }, [wallpaperUrl]);

  if (!showWallpaper || !wallpaperUrl) return null;

  return (
    <div
      className="fixed inset-0 z-0 bg-cover bg-center pointer-events-none"
      style={{ backgroundImage: `url(${wallpaperUrl})` }}
      aria-hidden="true"
    >
      <div className="absolute inset-0 bg-neutral-50/75 dark:bg-zinc-950/75" />
    </div>
  );
};

export default WallpaperBackground;
