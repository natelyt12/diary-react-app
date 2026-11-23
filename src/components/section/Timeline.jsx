import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import {
  DotsThree,
  PencilSimple,
  Trash,
  BookOpenText,
} from "@phosphor-icons/react";
import Button from "../interface/Button";
import Popup from "../interface/Popup";
import DiaryViewer from "../editor/DiaryViewer";
import { MOOD_LEVELS } from "../../constants/moodLevels";
import { deleteDiary, getAllDiaries } from "../../services/diaryService";
import { formatDiaryDate } from "../../utils/date";

const MOOD_MAP = Object.fromEntries(MOOD_LEVELS.map((m) => [m.value, m]));
const COLLAPSED_MAX_HEIGHT = 176; // 11rem (max-h-44), tương đương ~6-7 dòng

function groupDiariesByMonth(diaries) {
  const groups = [];
  for (const diary of diaries) {
    const date = new Date(diary.createdAt);
    const month = date.getMonth() + 1;
    const year = date.getFullYear();
    const key = `${year}-${month}`;

    const lastGroup = groups[groups.length - 1];
    if (lastGroup && lastGroup.key === key) {
      lastGroup.items.push(diary);
    } else {
      groups.push({ key, month, year, items: [diary] });
    }
  }
  return groups;
}

const DiaryCard = ({
  diary,
  isMenuOpen,
  onView,
  onToggleMenu,
  onEdit,
  onRequestDelete,
}) => {
  const contentRef = useRef(null);
  const [isOverflowing, setIsOverflowing] = useState(false);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    const checkOverflow = () => {
      setIsOverflowing(el.scrollHeight > COLLAPSED_MAX_HEIGHT);
    };

    checkOverflow();
    const observer = new ResizeObserver(checkOverflow);
    observer.observe(el);

    return () => observer.disconnect();
  }, [diary.content]);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onView}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onView();
        }
      }}
      className="relative bg-white rounded-2xl p-5 shadow-card cursor-pointer transition-all hover:ring-1 hover:ring-neutral-300 text-left"
    >
      <div
        ref={contentRef}
        className={`relative flow-root ${
          isOverflowing ? "max-h-44 overflow-hidden" : ""
        }`}
      >
        <div
          className="float-right ml-4 mb-1 flex items-center gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onEdit}
            aria-label="Chỉnh sửa nhật ký"
            title="Chỉnh sửa"
            className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-600 hover:text-neutral-900 flex items-center justify-center transition-colors cursor-pointer"
          >
            <PencilSimple size={15} />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={onToggleMenu}
              aria-label="Tùy chọn"
              title="Tùy chọn"
              className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-600 hover:text-neutral-900 flex items-center justify-center transition-colors cursor-pointer"
            >
              <DotsThree size={18} weight="bold" />
            </button>

            {isMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-36 bg-white rounded-xl shadow-card border border-neutral-100 py-1 z-20">
                <button
                  type="button"
                  onClick={onRequestDelete}
                  className="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 cursor-pointer"
                >
                  <Trash size={15} />
                  <span>Xóa nhật ký</span>
                </button>
              </div>
            )}
          </div>
        </div>

        <DiaryViewer content={diary.content} />

        {isOverflowing && (
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-white to-transparent"
            aria-hidden="true"
          />
        )}
      </div>

      {isOverflowing && (
        <p className="mt-2 text-xs font-medium text-neutral-400">
          Nhấn để xem toàn bộ
        </p>
      )}
    </div>
  );
};

const Timeline = () => {
  const navigate = useNavigate();
  const diaries = useLiveQuery(() => getAllDiaries(), []);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [viewingDiary, setViewingDiary] = useState(null);
  const [deletingDiary, setDeletingDiary] = useState(null);

  if (!diaries) return null;

  const viewingMood = viewingDiary
    ? MOOD_MAP[viewingDiary.mood] || MOOD_MAP[0]
    : null;

  const handleConfirmDelete = async () => {
    if (!deletingDiary) return;
    await deleteDiary(deletingDiary.id);
    if (viewingDiary?.id === deletingDiary.id) {
      setViewingDiary(null);
    }
    setDeletingDiary(null);
  };

  return (
    <div className="w-full md:flex-3 md:my-6 min-w-0">
      <Popup
        isOpen={Boolean(viewingDiary)}
        onClose={() => setViewingDiary(null)}
        maxWidth="max-w-2xl"
        title={
          viewingDiary ? (
            <span className="inline-flex items-center gap-2 text-sm">
              <span>{formatDiaryDate(viewingDiary.createdAt)}</span>
              <span className="text-neutral-300">•</span>
              <span className="inline-flex items-center gap-1.5 font-medium text-neutral-700">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: viewingMood?.hex }}
                />
                {viewingMood?.label}
              </span>
            </span>
          ) : (
            ""
          )
        }
      >
        {viewingDiary && (
          <>
            <div className="max-h-[65dvh] overflow-y-auto pr-1">
              <DiaryViewer content={viewingDiary.content} />
            </div>
            <div className="flex justify-end gap-2 mt-5 pt-3 border-t border-neutral-100">
              <Button
                variant="secondary"
                icon={<PencilSimple size={16} />}
                onClick={() => {
                  const id = viewingDiary.id;
                  setViewingDiary(null);
                  navigate(`/write?id=${id}`);
                }}
              >
                Chỉnh sửa
              </Button>
              <Button onClick={() => setViewingDiary(null)}>Đóng</Button>
            </div>
          </>
        )}
      </Popup>

      <Popup
        isOpen={Boolean(deletingDiary)}
        onClose={() => setDeletingDiary(null)}
        title="Xóa nhật ký"
      >
        <p className="text-sm text-neutral-600">
          Bạn có chắc muốn xóa nhật ký ngày{" "}
          <span className="font-medium text-neutral-900">
            {deletingDiary ? formatDiaryDate(deletingDiary.createdAt) : ""}
          </span>
          ? Hành động này không thể hoàn tác.
        </p>
        <div className="flex justify-end gap-2 mt-6">
          <Button variant="secondary" onClick={() => setDeletingDiary(null)}>
            Hủy
          </Button>
          <Button variant="danger" onClick={handleConfirmDelete}>
            Xóa
          </Button>
        </div>
      </Popup>

      {diaries.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 shadow-card flex flex-col items-center justify-center text-center min-h-80">
          <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-400 mb-3">
            <BookOpenText size={24} />
          </div>
          <h2 className="text-base font-semibold text-neutral-900 mb-1">
            Chưa có nhật ký nào
          </h2>
          <p className="text-sm text-neutral-500 mb-5 max-w-xs">
            Hãy bắt đầu ghi lại cảm xúc và câu chuyện của bạn hôm nay.
          </p>
          <Button
            icon={<PencilSimple size={18} />}
            onClick={() => navigate("/write")}
          >
            Viết nhật ký đầu tiên
          </Button>
        </div>
      ) : (
        <div className="relative pl-6 space-y-8 before:content-[''] before:absolute before:left-[6px] before:-translate-x-1/2 before:top-2.5 before:bottom-2 before:w-px before:bg-neutral-300">
          {groupDiariesByMonth(diaries).map((group) => (
            <section key={group.key} className="space-y-6">
              {/* Checkpoint lớn theo tháng */}
              <div className="relative flex items-baseline gap-2">
                <span
                  className="absolute -left-[18px] -translate-x-1/2 top-1/2 -translate-y-1/2 w-4 h-4 rotate-45 bg-white border-2 border-neutral-600"
                  aria-hidden="true"
                />
                <h2 className="text-base font-bold text-neutral-900">
                  Tháng {group.month}
                </h2>
                <span className="text-xs font-medium text-neutral-400">
                  {group.year}
                </span>
              </div>

              <div className="space-y-6">
                {group.items.map((diary) => {
                  const mood = MOOD_MAP[diary.mood] || MOOD_MAP[0];
                  const isMenuOpen = openMenuId === diary.id;

                  return (
                    <article key={diary.id} className="relative">
                      {/* Dòng ngày tháng + cảm xúc + mốc hình thoi căn giữa trục dọc */}
                      <div className="relative flex items-center gap-2 text-xs text-neutral-600 mb-2">
                        <span
                          className="absolute -left-[18px] -translate-x-1/2 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rotate-45 bg-white border-[1.5px] border-neutral-500"
                          aria-hidden="true"
                        />
                        <time className="font-medium text-neutral-700">
                          {formatDiaryDate(diary.createdAt)}
                        </time>
                        <span className="text-neutral-300">•</span>
                        <span className="inline-flex items-center gap-1.5 font-medium text-neutral-700">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: mood.hex }}
                          />
                          {mood.label}
                        </span>
                      </div>

                      {/* Thẻ nội dung nhật ký */}
                      <DiaryCard
                        diary={diary}
                        isMenuOpen={isMenuOpen}
                        onView={() => {
                          setOpenMenuId(null);
                          setViewingDiary(diary);
                        }}
                        onToggleMenu={() =>
                          setOpenMenuId(isMenuOpen ? null : diary.id)
                        }
                        onEdit={() => navigate(`/write?id=${diary.id}`)}
                        onRequestDelete={() => {
                          setOpenMenuId(null);
                          setDeletingDiary(diary);
                        }}
                      />
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};

export default Timeline;
