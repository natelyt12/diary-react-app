import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { X } from "@phosphor-icons/react";
import Button from "../components/interface/Button";
import DiaryEditor from "../components/editor/DiaryEditor";
import { MOOD_LEVELS } from "../constants/moodLevels";
import Popup from "../components/interface/Popup";
import {
  createDiary,
  extractPlainText,
  getDiaryById,
  updateDiary,
} from "../services/diaryService";

function hasImageNode(node) {
  if (!node || typeof node !== "object") return false;
  if (node.type === "image") return true;
  if (!Array.isArray(node.content)) return false;
  return node.content.some(hasImageNode);
}

const WEEKDAY_NAMES = [
  "Chủ nhật",
  "Thứ hai",
  "Thứ ba",
  "Thứ tư",
  "Thứ năm",
  "Thứ sáu",
  "Thứ bảy",
];

function getWriteDateInfo(timestamp) {
  const d = new Date(timestamp);
  const hours = d.getHours();
  let period = "Buổi tối";
  if (hours >= 5 && hours < 12) period = "Buổi sáng";
  else if (hours >= 12 && hours < 18) period = "Buổi chiều";

  return {
    day: String(d.getDate()).padStart(2, "0"),
    monthYear: `Tháng ${d.getMonth() + 1}, ${d.getFullYear()}`,
    weekday: WEEKDAY_NAMES[d.getDay()],
    period,
    timeStr: `${String(hours).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`,
  };
}

const Write = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get("id");

  const [selectedMood, setSelectedMood] = useState(0);
  const [hoveredMood, setHoveredMood] = useState(null);
  const [warningMessage, setWarningMessage] = useState("");
  const [content, setContent] = useState(null);
  const [initialContent, setInitialContent] = useState(null);
  const [diaryTimestamp, setDiaryTimestamp] = useState(() => Date.now());

  useEffect(() => {
    if (!editId) return;
    getDiaryById(editId).then((diary) => {
      if (!diary) return;
      setSelectedMood(diary.mood ?? 0);
      setContent(diary.content ?? null);
      setInitialContent(diary.content ?? null);
      if (diary.createdAt) setDiaryTimestamp(diary.createdAt);
    });
  }, [editId]);

  const dateInfo = getWriteDateInfo(diaryTimestamp);

  const handleUploadDiary = async () => {
    const hasText = Boolean(extractPlainText(content));
    const hasImage = hasImageNode(content);
    if (!hasText && !hasImage) {
      setWarningMessage("Bạn chưa viết nội dung cho nhật ký của mình.");
      return;
    }

    if (editId) {
      await updateDiary(editId, { mood: selectedMood, content });
    } else {
      await createDiary({ mood: selectedMood, content });
    }
    navigate("/");
  };

  return (
    <div className="min-h-dvh md:h-dvh md:overflow-hidden flex flex-col bg-neutral-50 dark:bg-zinc-950 text-neutral-900 dark:text-white">
      <Popup
        isOpen={Boolean(warningMessage)}
        onClose={() => setWarningMessage("")}
        title="Lưu ý"
        footer={<Button onClick={() => setWarningMessage("")}>OK</Button>}
      >
        <p className="text-sm text-neutral-600 dark:text-zinc-400">
          {warningMessage}
        </p>
      </Popup>

      <header className="bg-white dark:bg-zinc-900 border-b border-neutral-200 dark:border-zinc-800">
        <div className="max-w-7xl w-full mx-auto flex items-center justify-between px-6 h-16">
          <h1 className="text-base font-semibold text-neutral-900 dark:text-white">
            {editId ? "Chỉnh sửa nhật ký" : "Viết nhật ký mới"}
          </h1>
          <Button
            variant="ghost"
            icon={<X size={20} />}
            onClick={() => navigate("/")}
            aria-label="Đóng"
          />
        </div>
      </header>

      <main className="flex-1 min-h-0 max-w-7xl w-full mx-auto px-4 sm:px-4 py-4 flex flex-col md:flex-row gap-4">
        <aside className="w-full md:w-72 shrink-0 flex flex-col gap-4 md:overflow-y-auto">
          <div className="bg-white dark:bg-zinc-900 rounded-xl p-4 shadow-card">
            <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-400 dark:text-zinc-500">
              {editId ? "Đang chỉnh sửa nhật ký" : "Đang viết nhật ký cho"}
            </p>
            <div className="mt-2 flex items-center gap-2.5">
              <span className="text-4xl font-bold text-neutral-900 dark:text-white leading-none">
                {dateInfo.day}
              </span>
              <div className="flex flex-col justify-center leading-tight">
                <span className="text-sm font-semibold text-neutral-800 dark:text-zinc-200">
                  {dateInfo.monthYear}
                </span>
                <span className="text-xs font-light text-neutral-500 dark:text-zinc-400 mt-0.5">
                  {dateInfo.weekday} • {dateInfo.period} ({dateInfo.timeStr})
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-xl p-4 shadow-card">
            <h2 className="text-sm font-semibold text-neutral-900 dark:text-white mb-3">
              Cảm xúc của bạn hiện tại
            </h2>

            <div className="flex flex-col gap-2">
              {MOOD_LEVELS.map((mood) => {
                // nếu như selectedMood hoặc isHovered = mood.value đang xét trong map thì isActive là true
                const isSelected = selectedMood === mood.value;
                const isHovered = hoveredMood === mood.value;
                const isActive = isSelected || isHovered;

                return (
                  <button
                    key={mood.key}
                    type="button"
                    onClick={() => setSelectedMood(mood.value)}
                    onMouseEnter={() => setHoveredMood(mood.value)}
                    onMouseLeave={() => setHoveredMood(null)}
                    style={{
                      borderColor: isActive ? mood.hex : undefined,
                      backgroundColor: isActive ? `${mood.hex}20` : undefined,
                      color: isSelected ? mood.hex : undefined,
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg border border-neutral-200 dark:border-zinc-800 text-left text-sm font-medium text-neutral-700 dark:text-zinc-200 transition-colors hover:duration-0 cursor-pointer"
                  >
                    <span
                      className={`shrink-0 rounded-sm transition-all duration-200 ${
                        isActive ? "w-3 h-3" : "w-3 h-0.5"
                      }`}
                      style={{ backgroundColor: mood.hex }}
                    />
                    <span>{mood.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-xl p-4 shadow-card flex gap-2 flex-col">
            <Button className="w-full" onClick={handleUploadDiary}>
              {editId ? "Lưu thay đổi" : "Đăng nhật ký"}
            </Button>
          </div>
        </aside>

        <section className="flex-1 bg-white dark:bg-zinc-900 rounded-xl px-4 py-3 shadow-card min-h-105 md:min-h-0 flex flex-col">
          <DiaryEditor onchange={setContent} initialContent={initialContent} />
        </section>
      </main>
    </div>
  );
};

export default Write;
