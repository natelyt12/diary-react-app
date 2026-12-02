import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import { MagnifyingGlass, PencilSimple, Trash, X } from "@phosphor-icons/react";
import Button from "../interface/Button";
import DiarySheet from "../interface/DiarySheet";
import Popup from "../interface/Popup";
import DiaryViewer from "../editor/DiaryViewer";
import { MOOD_LEVELS, getMoodByValue } from "../../constants/moodLevels";
import { deleteDiary, extractPlainText, getAllDiaries } from "../../services/diaryService";
import { formatDate, formatDiaryTime } from "../../utils/date";

const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

// Lọc danh sách nhật ký theo từ khóa nội dung, năm, tháng và cảm xúc
// Input:
// - diaries: Array<{ id, mood, content, plainText, createdAt }>
// - filters: { query: string, year: string, month: string, mood: string } ("" nghĩa là không lọc)
// Output: Array<diary> thỏa mãn tất cả điều kiện đang bật
function filterDiaries(diaries, { query, year, month, mood }) {
  const keyword = query.trim().toLowerCase();

  return diaries.filter((diary) => {
    const date = new Date(diary.createdAt);

    if (year && String(date.getFullYear()) !== year) {
      return false;
    }
    if (month && String(date.getMonth() + 1) !== month) {
      return false;
    }
    if (mood !== "" && String(diary.mood) !== mood) {
      return false;
    }
    if (keyword) {
      const text = (diary.plainText || extractPlainText(diary.content) || "").toLowerCase();
      if (!text.includes(keyword)) {
        return false;
      }
    }

    return true;
  });
}

// Modal tìm kiếm nhật ký kiểu Spotlight (Ctrl + K)
const SearchModal = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const inputRef = useRef(null);

  const diaries = useLiveQuery(() => getAllDiaries(), []);

  const [query, setQuery] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [selectedMood, setSelectedMood] = useState("");

  const [viewingDiary, setViewingDiary] = useState(null);
  const [deletingDiary, setDeletingDiary] = useState(null);

  // Tự động focus vào ô tìm kiếm duy nhất 1 lần khi mở modal
  useEffect(() => {
    if (!isOpen) return;
    const focusTimer = setTimeout(() => {
      inputRef.current?.focus();
    }, 0);
    return () => clearTimeout(focusTimer);
  }, [isOpen]);

  // Nhấn Esc để đóng modal tìm kiếm (khi không mở sheet xem/popup xóa)
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !viewingDiary && !deletingDiary) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, viewingDiary, deletingDiary]);

  // Lấy danh sách các năm thực sự có nhật ký, sắp xếp giảm dần
  // Input: diaries | Output: number[] (vd: [2026, 2025])
  const availableYears = useMemo(() => {
    if (!diaries) return [];
    const yearSet = new Set();
    for (const diary of diaries) {
      yearSet.add(new Date(diary.createdAt).getFullYear());
    }
    return Array.from(yearSet).sort((a, b) => b - a);
  }, [diaries]);

  const results = useMemo(() => {
    if (!diaries) return [];
    return filterDiaries(diaries, {
      query,
      year: selectedYear,
      month: selectedMonth,
      mood: selectedMood,
    });
  }, [diaries, query, selectedYear, selectedMonth, selectedMood]);

  const hasActiveFilter = Boolean(query.trim()) || selectedYear !== "" || selectedMonth !== "" || selectedMood !== "";

  const handleResetFilters = () => {
    setQuery("");
    setSelectedYear("");
    setSelectedMonth("");
    setSelectedMood("");
  };

  const handleConfirmDelete = async () => {
    if (!deletingDiary) return;
    await deleteDiary(deletingDiary.id);
    if (viewingDiary?.id === deletingDiary.id) {
      setViewingDiary(null);
    }
    setDeletingDiary(null);
  };

  if (!isOpen) return null;

  const viewingMood = viewingDiary ? getMoodByValue(viewingDiary.mood) : null;

  return createPortal(
    <>
      {/* Nền trong suốt có blur theo theme, cuộn tự nhiên theo h-dvh */}
      <div
        className="fixed inset-0 z-50 h-dvh overflow-y-auto [&::-webkit-scrollbar]:hidden scrollbar-none bg-neutral-50/65 dark:bg-zinc-950/75 backdrop-blur-md px-4 pt-[12vh] pb-12"
        onClick={onClose}
      >
        <div className="w-full max-w-2xl mx-auto flex flex-col items-center gap-4" onClick={(e) => e.stopPropagation()}>
          {/* Thanh tìm kiếm */}
          <div className="w-full flex items-center gap-3 px-4 py-3.5 bg-white dark:bg-zinc-900 rounded-full shadow-card border border-neutral-200/80 dark:border-zinc-800">
            <MagnifyingGlass size={18} className="text-neutral-400 dark:text-zinc-500 shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm kiếm theo nội dung nhật ký..."
              className="w-full bg-transparent text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-zinc-500 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Xóa từ khóa"
                className="p-1 rounded-md text-neutral-400 hover:text-neutral-700 dark:hover:text-zinc-200 cursor-pointer"
              >
                <X size={15} />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-zinc-800 text-neutral-500 dark:text-zinc-400 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
            >
              ESC
            </button>
          </div>

          {/* Toolbar: Năm -> Tháng -> Cảm xúc */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              aria-label="Lọc theo năm"
              className="px-3 py-1.5 rounded-xl text-xs font-medium bg-white/90 dark:bg-zinc-900/90 text-neutral-700 dark:text-zinc-200 border border-neutral-200/80 dark:border-zinc-800 shadow-xs focus:outline-none cursor-pointer"
            >
              <option value="">Tất cả năm</option>
              {availableYears.map((y) => (
                <option key={y} value={String(y)}>
                  Năm {y}
                </option>
              ))}
            </select>

            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              aria-label="Lọc theo tháng"
              className="px-3 py-1.5 rounded-xl text-xs font-medium bg-white/90 dark:bg-zinc-900/90 text-neutral-700 dark:text-zinc-200 border border-neutral-200/80 dark:border-zinc-800 shadow-xs focus:outline-none cursor-pointer"
            >
              <option value="">Tất cả tháng</option>
              {MONTHS.map((m) => (
                <option key={m} value={String(m)}>
                  Tháng {m}
                </option>
              ))}
            </select>

            <select
              value={selectedMood}
              onChange={(e) => setSelectedMood(e.target.value)}
              aria-label="Lọc theo cảm xúc"
              className="px-3 py-1.5 rounded-xl text-xs font-medium bg-white/90 dark:bg-zinc-900/90 text-neutral-700 dark:text-zinc-200 border border-neutral-200/80 dark:border-zinc-800 shadow-xs focus:outline-none cursor-pointer"
            >
              <option value="">Tất cả cảm xúc</option>
              {MOOD_LEVELS.map((m) => (
                <option key={m.value} value={String(m.value)}>
                  {m.label}
                </option>
              ))}
            </select>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-2.5 py-1.5 rounded-xl text-xs font-medium text-neutral-600 hover:text-neutral-900 dark:text-zinc-300 dark:hover:text-white bg-white/70 dark:bg-zinc-900/70 cursor-pointer"
              >
                Đặt lại
              </button>
            )}
          </div>

          {/* Danh sách kết quả kéo xuống tự nhiên trên nền trong suốt (chỉ hiện khi đã tìm kiếm/lọc) */}
          {hasActiveFilter && (
            <div className="w-full flex flex-col gap-3 mt-1">
              {!diaries ? null : results.length === 0 ? (
                <div className="py-12 text-center text-sm text-neutral-500 dark:text-zinc-400">Không tìm thấy nhật ký phù hợp.</div>
              ) : (
                results.map((diary) => {
                  const mood = getMoodByValue(diary.mood);
                  const previewText = diary.plainText || extractPlainText(diary.content) || "(Nhật ký chỉ có hình ảnh)";

                  return (
                    <button
                      key={diary.id}
                      type="button"
                      onClick={() => setViewingDiary(diary)}
                      className="w-full text-left bg-white dark:bg-zinc-900 hover:ring-1 hover:ring-neutral-300 dark:hover:ring-zinc-700 rounded-2xl p-4 shadow-card transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-2 text-xs text-neutral-600 dark:text-zinc-400 mb-1.5">
                        <time className="font-medium text-neutral-700 dark:text-zinc-300">
                          {formatDate({ timestamp: diary.createdAt })} - {formatDiaryTime(diary.createdAt)}
                        </time>
                        <span className="text-neutral-300 dark:text-zinc-600">•</span>
                        <span className="inline-flex items-center gap-1.5 font-medium text-neutral-700 dark:text-zinc-300">
                          <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: mood.hex }} />
                          {mood.label}
                        </span>
                      </div>

                      <p className="font-serif text-sm text-neutral-800 dark:text-zinc-200 line-clamp-2 leading-relaxed">{previewText}</p>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>

      {/* Xem chi tiết nhật ký từ kết quả tìm kiếm */}
      <DiarySheet
        isOpen={Boolean(viewingDiary)}
        onClose={() => setViewingDiary(null)}
        title={
          viewingDiary ? (
            <span className="inline-flex items-center gap-2 text-sm">
              <span>{formatDate({ timestamp: viewingDiary.createdAt })}</span>
              <span className="text-neutral-300 dark:text-zinc-600">•</span>
              <span className="inline-flex items-center gap-1.5 font-medium text-neutral-700 dark:text-zinc-200">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: viewingMood?.hex }} />
                {viewingMood?.label}
              </span>
            </span>
          ) : (
            ""
          )
        }
        footer={
          viewingDiary && (
            <>
              <Button variant="danger" icon={<Trash size={16} />} onClick={() => setDeletingDiary(viewingDiary)}>
                Xóa
              </Button>
              <Button
                variant="secondary"
                icon={<PencilSimple size={16} />}
                onClick={() => {
                  const id = viewingDiary.id;
                  setViewingDiary(null);
                  onClose();
                  navigate(`/write?id=${id}`);
                }}
              >
                Chỉnh sửa
              </Button>
              <Button onClick={() => setViewingDiary(null)}>Đóng</Button>
            </>
          )
        }
      >
        {viewingDiary && <DiaryViewer content={viewingDiary.content} />}
      </DiarySheet>

      <Popup
        isOpen={Boolean(deletingDiary)}
        onClose={() => setDeletingDiary(null)}
        title="Xóa nhật ký?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeletingDiary(null)}>
              Hủy
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete}>
              Xóa
            </Button>
          </>
        }
      >
        <p className="text-sm text-neutral-600 dark:text-zinc-400">
          Bạn có chắc muốn xóa nhật ký ngày{" "}
          <span className="font-medium text-neutral-900 dark:text-white">
            {deletingDiary ? formatDate({ timestamp: deletingDiary.createdAt }) : ""}
          </span>
          ? Hành động này không thể hoàn tác.
        </p>
      </Popup>
    </>,
    document.body,
  );
};

export default SearchModal;
