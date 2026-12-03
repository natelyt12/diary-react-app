import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { X, Copy, Check, DownloadSimple } from "@phosphor-icons/react";
import Button from "../components/interface/Button";
import Popup from "../components/interface/Popup";
import { getMoodByValue } from "../constants/moodLevels";
import {
  extractPlainText,
  getDiariesByDateRange,
} from "../services/diaryService";
import { formatDate } from "../utils/date";

const Summary = () => {
  const navigate = useNavigate();
  const today = formatDate({ format: "yyyy-mm-dd" }); // yyyy-mm-dd
  const [startDate, setStartDate] = useState(`${today.slice(0, 8)}01`); // 2026-11-28 -> 2026-11-01
  const [endDate, setEndDate] = useState(today);
  const [report, setReport] = useState("");
  const [isEmptyResult, setIsEmptyResult] = useState(false);
  const [copied, setCopied] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");

  const handleExtract = async () => {
    if (!startDate || !endDate) {
      setAlertMessage("Vui lòng chọn đầy đủ ngày bắt đầu và ngày kết thúc!");
      return;
    }

    if (startDate > endDate) {
      setAlertMessage("Ngày bắt đầu không thể lớn hơn ngày kết thúc!");
      return;
    }

    const diaries = await getDiariesByDateRange(startDate, endDate);

    if (diaries.length === 0) {
      setReport(""); // đặt nội dung về rỗng
      setIsEmptyResult(true); // bật empty placeholder
      setCopied(false); // trạng thái copy "chưa copy"
      return;
    }

    const formatted = diaries
      .map((diary) => {
        const dateLabel = formatDate({ timestamp: diary.createdAt });
        const mood = getMoodByValue(diary.mood);
        const moodPart = mood.value !== 0 ? `|${mood.label}` : "";
        const rawText =
          diary.plainText || extractPlainText(diary.content) || "[ảnh]";
        // Gom khoảng trắng & dòng trống thừa để giảm token đầu vào cho AI
        const compactText = rawText
          .replace(/[ \t]+/g, " ")
          .replace(/\n{2,}/g, "\n")
          .trim();

        return `[${dateLabel}${moodPart}] ${compactText}`;
      })
      .join("\n");

    const formatInputDate = (dateStr) => dateStr.split("-").reverse().join("/"); // yyyy-mm-dd => dd/mm/yyyy
    const header = `Nhật ký ${formatInputDate(startDate)}-${formatInputDate(endDate)} (${diaries.length}):\n`;

    setReport(header + formatted);
    setIsEmptyResult(false);
    setCopied(false);
  };

  const handleCopy = async () => {
    if (!report) return;

    try {
      await navigator.clipboard.writeText(report);
      setCopied(true); // đã copy label
    } catch {
      setAlertMessage("Không thể sao chép nội dung.");
    }
  };

  const handleDownloadTxt = () => {
    if (!report) return;

    const blob = new Blob([report], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `nhat-ky_${startDate}_${endDate}.txt`;
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-dvh flex flex-col bg-neutral-50 dark:bg-zinc-950 text-neutral-900 dark:text-white">
      <header className="bg-white dark:bg-zinc-900 border-b border-neutral-200 dark:border-zinc-800">
        <div className="max-w-7xl w-full mx-auto flex items-center justify-between px-6 h-16">
          <h1 className="text-base font-semibold text-neutral-900 dark:text-white">
            Trích xuất nhật ký
          </h1>
          <Button
            variant="ghost"
            icon={<X size={20} />}
            onClick={() => navigate("/")}
            aria-label="Đóng"
          />
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-4 flex flex-col md:flex-row gap-4">
        <aside className="w-full md:w-72 shrink-0 flex flex-col gap-4">
          <div className="bg-white dark:bg-zinc-900 rounded-xl p-5 shadow-card">
            <h2 className="text-sm font-semibold text-neutral-900 dark:text-white mb-2">
              Tính năng này để làm gì?
            </h2>
            <p className="text-xs text-neutral-600 dark:text-zinc-400 leading-relaxed">
              Gom toàn bộ nhật ký trong khoảng thời gian bạn chọn thành một đoạn
              văn bản gọn gàng kèm ngày tháng và cảm xúc. Bạn có thể dùng để
              nhìn lại chặng đường đã qua, sao lưu nhanh, hoặc dán vào AI
              (ChatGPT, Gemini...) để nhờ tóm tắt và phân tích tâm trạng.
            </p>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-xl p-5 shadow-card">
            <h2 className="text-sm font-semibold text-neutral-900 dark:text-white mb-3">
              Phạm vi thời gian
            </h2>

            <div className="flex flex-col gap-3 mb-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-neutral-500 dark:text-zinc-400">
                  Từ ngày
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full border border-neutral-200 dark:border-zinc-800 bg-transparent rounded-lg px-3 py-2 text-sm text-neutral-700 dark:text-zinc-200 outline-none focus:border-neutral-400 dark:focus:border-zinc-600 transition-colors"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-neutral-500 dark:text-zinc-400">
                  Đến ngày
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full border border-neutral-200 dark:border-zinc-800 bg-transparent rounded-lg px-3 py-2 text-sm text-neutral-700 dark:text-zinc-200 outline-none focus:border-neutral-400 dark:focus:border-zinc-600 transition-colors"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Button className="w-full" onClick={handleExtract}>
                Trích xuất
              </Button>

              {report && (
                <>
                  <Button
                    variant="secondary"
                    className="w-full"
                    icon={copied ? <Check size={16} /> : <Copy size={16} />}
                    onClick={handleCopy}
                  >
                    {copied ? "Đã sao chép" : "Sao chép"}
                  </Button>

                  <Button
                    variant="secondary"
                    className="w-full"
                    icon={<DownloadSimple size={16} />}
                    onClick={handleDownloadTxt}
                  >
                    Tải về (.txt)
                  </Button>
                </>
              )}
            </div>
          </div>
        </aside>

        <section className="flex-1 bg-white dark:bg-zinc-900 rounded-xl p-5 shadow-card min-h-105 max-h-[calc(100dvh-8rem)] overflow-y-auto flex flex-col">
          {report ? (
            <pre className="whitespace-pre-wrap font-mono text-sm text-neutral-700 dark:text-zinc-300 leading-6">
              {report}
            </pre>
          ) : (
            <div className="flex-1 flex items-center justify-center text-center">
              <p className="text-neutral-400 dark:text-zinc-500 text-sm">
                {isEmptyResult ? (
                  "Không có nhật ký nào trong khoảng thời gian đã chọn."
                ) : (
                  <>
                    Chọn khoảng thời gian và nhấn
                    <br />
                    Trích xuất để xem nội dung nhật ký.
                  </>
                )}
              </p>
            </div>
          )}
        </section>
      </main>

      <Popup
        isOpen={Boolean(alertMessage)}
        onClose={() => setAlertMessage("")}
        title="Nhắc nhở"
        footer={<Button onClick={() => setAlertMessage("")}>Đóng</Button>}
      >
        <p className="text-sm text-neutral-600 dark:text-zinc-400">
          {alertMessage}
        </p>
      </Popup>
    </div>
  );
};

export default Summary;
