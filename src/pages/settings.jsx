import { useNavigate } from "react-router-dom";
import Button from "../components/interface/Button";
import Toggle from "../components/interface/Toggle";
import { X } from "@phosphor-icons/react";
import { useSettings } from "../context/SettingContext";
import Popup from "../components/interface/Popup";
import { useEffect, useState } from "react";
import { exportDiaries, importDiaries } from "../services/diaryService";
import { downloadBackup, findBackupFile, uploadBackup } from "../services/googleDriveServices";
import { formatDate, formatDiaryTime } from "../utils/date";
import { useRef } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db";
import { deleteWallpaper, saveWallpaper } from "../services/wallpaperService";

const Settings = () => {
  const navigate = useNavigate();
  const {
    theme,
    setTheme,
    googleToken,
    googleUser,
    handleLoginGoogle,
    handleLogoutGoogle,
    showSecond,
    setShowSecond,
    showWallpaper,
    setShowWallpaper,
    nickname,
    setNickname,
  } = useSettings();
  const [message, setMessage] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);
  const [confirmRestoreDialog, setConfirmRestoreDialog] = useState(false);
  const [driveBackupInfo, setDriveBackupInfo] = useState(null);

  const bgInputRef = useRef(null);
  const wallpaperImage = useLiveQuery(() => db.settings.get("bg_wallpaper"), []);

  const handleUploadWallpaper = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setMessage("Ảnh bạn chọn quá lớn, tối đa 5MB");
      return;
    }
    await saveWallpaper(file);
    setShowWallpaper(true);
    e.target.value = "";
  };

  useEffect(() => {
    if (!googleToken) {
      setDriveBackupInfo(null);
      return;
    }
    let cancelled = false;
    findBackupFile(googleToken)
      .then((file) => {
        if (cancelled) return;
        setDriveBackupInfo(
          file
            ? {
                time: file.modifiedTime,
                count: file.appProperties?.diaryCount,
              }
            : null,
        );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [googleToken]);

  const handleBackup = async () => {
    setIsSyncing(true);
    try {
      const diaries = await exportDiaries();
      const uploaded = await uploadBackup(googleToken, diaries);
      setDriveBackupInfo({
        time: uploaded.modifiedTime,
        count: uploaded.appProperties?.diaryCount ?? diaries.length,
      });
      setMessage(`Đã sao lưu toàn bộ ${diaries.length} nhật ký của bạn lên Google Drive`);
    } catch (err) {
      setMessage(err.message || "Sao lưu thất bại");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleRestore = async () => {
    setConfirmRestoreDialog(false);
    setIsSyncing(true);
    try {
      const file = await findBackupFile(googleToken);
      if (!file) {
        setMessage("Chưa có bản sao lưu nào trên Google Drive.");
        return;
      }
      const diaries = await downloadBackup(googleToken, file.id);
      await importDiaries(diaries, { replace: true });
      setMessage(`Đã khôi phục ${diaries.length} nhật ký từ Google Drive!`);
    } catch (err) {
      setMessage(err.message || "Khôi phục thất bại.");
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col bg-neutral-50 dark:bg-zinc-950 text-neutral-900 dark:text-white">
      <Popup
        isOpen={Boolean(message)}
        onClose={() => setMessage("")}
        title="Thông báo"
        footer={<Button onClick={() => setMessage("")}>OK</Button>}
      >
        <p className="text-sm text-neutral-600 dark:text-zinc-400">{message}</p>
      </Popup>
      <Popup
        isOpen={confirmRestoreDialog}
        onClose={() => setConfirmRestoreDialog(false)}
        title="Khôi phục nhật ký"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmRestoreDialog(false)}>
              Hủy
            </Button>
            <Button variant="danger" onClick={handleRestore}>
              Khôi phục
            </Button>
          </>
        }
      >
        <p className="text-sm text-neutral-600 dark:text-zinc-400">
          Dữ liệu trên ứng dụng sẽ bị thay thế bằng bản sao lưu trên Google Drive của bạn. Bạn có chắc muốn tiếp tục?
        </p>
      </Popup>
      <header className="bg-white dark:bg-zinc-900 border-b border-neutral-200 dark:border-zinc-800">
        <div className="max-w-3xl w-full mx-auto flex items-center justify-between px-6 h-16">
          <h1 className="text-base font-semibold text-neutral-900 dark:text-white">Cài đặt ứng dụng</h1>
          <Button variant="ghost" icon={<X size={20} />} onClick={() => navigate("/")} aria-label="Đóng" />
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-4 py-4 flex flex-col gap-4">
        <section className="flex-1 flex flex-col gap-4 min-h-105">
          <div className="shadow-card px-4 py-3.5 bg-white dark:bg-zinc-900 rounded-xl flex flex-col gap-4">
            <p className="opacity-70">Cài đặt chung</p>
            {/* theme switcher */}
            <div className="flex items-center justify-between">
              <div>
                <label htmlFor="theme_switcher" className="text-sm font-medium text-neutral-900 dark:text-white cursor-pointer">
                  Giao diện tối
                </label>
                <p className="text-xs text-neutral-500 dark:text-zinc-400 mt-0.5">Giảm độ chói khi sử dụng vào ban đêm</p>
              </div>
              <Toggle id="theme_switcher" checked={theme === "dark"} onChange={(e) => setTheme(e.target.checked ? "dark" : "light")} />
            </div>
            {/* show second */}
            <div className="flex items-center justify-between">
              <div>
                <label htmlFor="second_toggle" className="text-sm font-medium text-neutral-900 dark:text-white cursor-pointer">
                  Hiển thị giây trên đồng hồ
                </label>
              </div>
              <Toggle id="second_toggle" checked={showSecond === true} onChange={(e) => setShowSecond(e.target.checked ? true : false)} />
            </div>
            {googleToken && (
              <div className="flex items-center justify-between">
                <div>
                  <label htmlFor="nickname_input" className="text-sm font-medium text-neutral-900 dark:text-white cursor-pointer">
                    Tên gợi nhớ
                  </label>
                </div>
                <input
                  id="nickname_input"
                  className="w-full sm:w-56 px-3 py-1.5 text-sm rounded-lg border border-neutral-200 dark:border-zinc-700 bg-neutral-50 dark:bg-zinc-800 text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-neutral-400 dark:focus:ring-zinc-600"
                  type="text"
                  maxLength={30}
                  placeholder={googleUser?.name || "Điền tên gợi nhớ của bạn"}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                />
              </div>
            )}
          </div>
          {/* Wallpaper */}

          <div className="shadow-card px-4 py-3.5 bg-white dark:bg-zinc-900 rounded-xl flex flex-col gap-4">
            <p className="opacity-70">Hình nền</p>
            <div className="flex items-center justify-between">
              <div>
                <label htmlFor="wallpaper_toggle" className="text-sm font-medium text-neutral-900 dark:text-white cursor-pointer">
                  Hiển thị hình nền
                </label>
                <p className="text-xs text-neutral-500 dark:text-zinc-400 mt-0.5">Tạm ẩn hình nền mà không cần xóa ảnh đã chọn</p>
              </div>
              <Toggle id="wallpaper_toggle" checked={showWallpaper} onChange={(e) => setShowWallpaper(e.target.checked)} />
            </div>
            <div className="flex items-center gap-2 justify-between">
              <p className="text-sm text-neutral-500 dark:text-zinc-400 mt-0.5">
                {wallpaperImage?.value ? `Đang chọn: ${wallpaperImage.value.name}` : "Chưa đặt hình nền"}
              </p>
              <input ref={bgInputRef} type="file" accept="image/*" className="hidden" onChange={handleUploadWallpaper} />
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => bgInputRef.current?.click()}>
                  Chọn ảnh
                </Button>
                {wallpaperImage?.value && (
                  <Button variant="danger" onClick={deleteWallpaper}>
                    Xóa
                  </Button>
                )}
              </div>
            </div>
          </div>
          {/* Google Account */}
          <div className="shadow-card px-4 py-3.5 bg-white dark:bg-zinc-900 rounded-xl flex flex-col gap-3">
            <p className="opacity-70">Sao lưu & Khôi phục</p>
            <div className="flex flex-row justify-between items-center bg-zinc-100 dark:bg-zinc-800 py-2 pl-4 pr-2 rounded-xl">
              <span className="opacity-80 line-clamp-none">Tài khoản Google</span>
              {googleToken ? (
                <div className="flex gap-3 items-center">
                  <p>
                    <span className="pr-2 opacity-70">({googleUser?.name})</span>
                    {googleUser?.email}
                  </p>
                  <Button
                    variant="danger"
                    onClick={() => {
                      handleLogoutGoogle();
                      setMessage("Đã đăng xuất thành công");
                    }}
                  >
                    Đăng xuất
                  </Button>
                </div>
              ) : (
                <Button
                  onClick={() => {
                    handleLoginGoogle();
                  }}
                >
                  Đăng nhập Tài khoản Google
                </Button>
              )}
            </div>
            {googleToken && (
              <>
                <p className="text-xs text-neutral-500 dark:text-zinc-400">
                  Lần sao lưu gần nhất trên Drive:{" "}
                  {driveBackupInfo ? (
                    <span className="font-medium text-neutral-700 dark:text-zinc-200">
                      {formatDiaryTime(driveBackupInfo.time)} - {formatDate({ timestamp: driveBackupInfo.time })}
                      {driveBackupInfo.count != null ? ` (${driveBackupInfo.count} nhật ký)` : ""}
                    </span>
                  ) : (
                    "Chưa có"
                  )}
                </p>
                <div className="flex gap-2">
                  <Button variant="secondary" onClick={handleBackup} disabled={isSyncing}>
                    {isSyncing ? "Đợi một chút..." : "Sao lưu lên Google Drive"}
                  </Button>
                  <Button variant="secondary" onClick={() => setConfirmRestoreDialog(true)} disabled={isSyncing}>
                    Khôi phục từ Google Drive
                  </Button>
                </div>
              </>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};

export default Settings;
