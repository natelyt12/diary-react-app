import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { X, Copy, Check, DownloadSimple } from "@phosphor-icons/react";
import Button from "../components/interface/Button";
import { MOOD_LEVELS } from "../constants/moodLevels";
import {
  extractPlainText,
  getDiariesByDateRange,
} from "../services/diaryService";
import { formatDiaryDate, getTodayKey } from "../utils/date";

const MOOD_MAP = Object.fromEntries(MOOD_LEVELS.map((m) => [m.value, m]));

const Summary = () => {
  const navigate = useNavigate();
  const today = getTodayKey();
  const [startDate, setStartDate] = useState(`${today.slice(0, 8)}01`);
  const [endDate, setEndDate] = useState(today);
  const [report, setReport] = useState("");
  const [isEmptyResult, setIsEmptyResult] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleExtract = async () => {
    if (!startDate || !endDate) {
      alert("Vui lòng chọn đầy đủ ngày bắt đầu và ngày kết thúc!");
      return;
    }

    if (startDate > endDate) {
      alert("Ngày bắt đầu không thể lớn hơn ngày kết thúc!");
      return;
    }

    const diaries = await getDiariesByDateRange(startDate, endDate);

    if (diaries.length === 0) {
      setReport("");
      setIsEmptyResult(true);
      setCopied(false);
      return;
    }

    const formatted = diaries
      .map((diary) => {
        const dateLabel = formatDiaryDate(diary.createdAt);
        const moodLabel = MOOD_MAP[diary.mood]?.label ?? "Không có";
        const text =
          diary.plainText ||
          extractPlainText(diary.content) ||
          "(Nhật ký chỉ có hình ảnh)";

        return `[${dateLabel}] - Cảm xúc: ${moodLabel}\n${text}`;
      })
      .join("\n\n----------------------------------------\n\n");

    const formatInputDate = (dateStr) => dateStr.split("-").reverse().join("/");
    const header = `Đây là toàn bộ nhật ký từ ${formatInputDate(startDate)} đến ${formatInputDate(endDate)} của tôi:\n\n`;

    setReport(header + formatted);
    setIsEmptyResult(false);
    setCopied(false);
  };

  const handleCopy = async () => {
    if (!report) return;

    try {
      await navigator.clipboard.writeText(report);
      setCopied(true);
    } catch {
      alert("Không thể sao chép nội dung.");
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
    <div className="min-h-dvh flex flex-col bg-neutral-50">
      <header className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl w-full mx-auto flex items-center justify-between px-6 h-16">
          <h1 className="text-base font-semibold text-neutral-900">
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
          <div className="bg-white rounded-xl p-5 shadow-card">
            <h2 className="text-sm font-semibold text-neutral-900 mb-2">
              Tính năng này để làm gì?
            </h2>
            <p className="text-xs text-neutral-600 leading-relaxed">
              Gom toàn bộ nhật ký trong khoảng thời gian bạn chọn thành một đoạn
              văn bản gọn gàng kèm ngày tháng và cảm xúc. Bạn có thể dùng để
              nhìn lại chặng đường đã qua, sao lưu nhanh, hoặc dán vào AI
              (ChatGPT, Gemini...) để nhờ tóm tắt và phân tích tâm trạng.
            </p>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-card">
            <h2 className="text-sm font-semibold text-neutral-900 mb-3">
              Phạm vi thời gian
            </h2>

            <div className="flex flex-col gap-3 mb-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-neutral-500">
                  Từ ngày
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm text-neutral-700 outline-none focus:border-neutral-400 transition-colors"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-neutral-500">
                  Đến ngày
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm text-neutral-700 outline-none focus:border-neutral-400 transition-colors"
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

        <section className="flex-1 bg-white rounded-xl p-5 shadow-card min-h-105 flex flex-col">
          <h2 className="text-sm font-semibold text-neutral-900 mb-4">
            Nội dung trích xuất
          </h2>

          <div className="flex-1 bg-neutral-50 rounded-xl p-3 max-h-[calc(100dvh-13rem)] min-h-80 overflow-y-auto">
            {report ? (
              <pre className="whitespace-pre-wrap font-mono text-sm text-neutral-700 leading-6">
                {report}
              </pre>
            ) : (
              <div className="h-full min-h-80 flex items-center justify-center text-center">
                <p className="text-neutral-400 text-sm">
                  {isEmptyResult ? (
                    "Không có nhật ký nào trong khoảng thời gian đã chọn."
                  ) : (
                    <>
                      Chọn khoảng thời gian và nhấn
                      <br />
                      &ldquo;Trích xuất&rdquo; để xem nội dung nhật ký.
                    </>
                  )}
                </p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};

export default Summary;
