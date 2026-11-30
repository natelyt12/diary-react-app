import { useNavigate } from "react-router-dom";
import Button from "../components/interface/Button";
import Toggle from "../components/interface/Toggle";
import { X } from "@phosphor-icons/react";
import { useSettings } from "../context/SettingContext";
import Popup from "../components/interface/Popup";
import { useEffect, useState } from "react";
import { exportDiaries, importDiaries } from "../services/diaryService";
import {
  downloadBackup,
  findBackupFile,
  uploadBackup,
} from "../services/googleDriveServices";
import { formatDiaryDate, formatDiaryTime } from "../utils/date";
const Settings = () => {
  const navigate = useNavigate();
  const {
    theme,
    setTheme,
    googleToken,
    googleUser,
    handleLoginGoogle,
    handleLogoutGoogle,
  } = useSettings();
  const [message, setMessage] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);
  const [confirmRestoreDialog, setConfirmRestoreDialog] = useState(false);
  const [driveBackupInfo, setDriveBackupInfo] = useState(null);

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
      setMessage(
        `Đã sao lưu toàn bộ ${diaries.length} nhật ký của bạn lên Google Drive`,
      );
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
            <Button
              variant="secondary"
              onClick={() => setConfirmRestoreDialog(false)}
            >
              Hủy
            </Button>
            <Button variant="danger" onClick={handleRestore}>
              Khôi phục
            </Button>
          </>
        }
      >
        <p className="text-sm text-neutral-600 dark:text-zinc-400">
          Dữ liệu trên ứng dụng sẽ bị thay thế bằng bản sao lưu trên Google
          Drive của bạn. Bạn có chắc muốn tiếp tục?
        </p>
      </Popup>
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

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-4 py-4 flex flex-col gap-4">
        <section className="flex-1 flex flex-col gap-4 min-h-105">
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
          <div className="shadow-card px-4 py-3.5 bg-white dark:bg-zinc-900 rounded-xl flex flex-col gap-3">
            <p>Sao lưu & Khôi phục</p>
            <div className="flex flex-row justify-between items-center bg-zinc-100 dark:bg-zinc-800 py-2 pl-4 pr-2 rounded-xl">
              <span className="opacity-80">Tài khoản Google</span>
              {googleToken ? (
                <div className="flex gap-3 items-center">
                  <p>
                    <span className="pr-2 opacity-70">
                      ({googleUser?.name})
                    </span>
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
                      {formatDiaryTime(driveBackupInfo.time)} -{" "}
                      {formatDiaryDate(driveBackupInfo.time)}
                      {driveBackupInfo.count != null
                        ? ` (${driveBackupInfo.count} nhật ký)`
                        : ""}
                    </span>
                  ) : (
                    "Chưa có"
                  )}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    onClick={handleBackup}
                    disabled={isSyncing}
                  >
                    {isSyncing ? "Đợi một chút..." : "Sao lưu lên Google Drive"}
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => setConfirmRestoreDialog(true)}
                    disabled={isSyncing}
                  >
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
