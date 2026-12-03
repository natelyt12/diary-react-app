import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import { motion } from "motion/react";
import { DotsThree, PencilSimple, Trash, BookOpenText } from "@phosphor-icons/react";
import Button from "../interface/Button";
import DiarySheet from "../interface/DiarySheet";
import Popup from "../interface/Popup";
import DiaryViewer from "../editor/DiaryViewer";
import { getMoodByValue } from "../../constants/moodLevels";
import { deleteDiary, getAllDiaries } from "../../services/diaryService";
import { formatDate, formatDiaryTime } from "../../utils/date";

const PREVIEW_CHAR_LIMIT = 450;
const PAGE_SIZE = 10;
let hasPlayedEnterAnimation = false;

function groupDiariesByMonth(diaries) {
  const groups = [];
  diaries.forEach((diary, globalIdx) => {
    const date = new Date(diary.createdAt);
    const month = date.getMonth() + 1;
    const year = date.getFullYear();
    const key = `${year}-${month}`;

    const lastGroup = groups[groups.length - 1];
    if (lastGroup && lastGroup.key === key) {
      lastGroup.items.push({ diary, globalIdx });
    } else {
      groups.push({ key, month, year, items: [{ diary, globalIdx }] });
    }
  });
  return groups;
}

const DiaryCard = ({ diary, isMenuOpen, onView, onToggleMenu, onEdit, onRequestDelete }) => {
  const isLong = (diary.plainText?.length ?? 0) > PREVIEW_CHAR_LIMIT;

  return (
    <div
      onClick={onView}
      className="bg-white dark:bg-zinc-900 rounded-2xl p-5 shadow-card flex items-start gap-4 text-left transition-all hover:ring-1 hover:ring-neutral-300 dark:hover:ring-zinc-700 cursor-pointer"
    >
      <div className="flex-1 min-w-0">
        <div className={`relative ${isLong ? "max-h-72 overflow-hidden" : ""}`}>
          <DiaryViewer content={diary.content} />

          {isLong && (
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-linear-to-t from-white dark:from-zinc-900 to-transparent"
              aria-hidden="true"
            />
          )}
        </div>

        {isLong && (
          <span className="inline-block mt-4 w-full text-center text-sm font-medium text-neutral-400 dark:text-zinc-500">
            Nhấn để xem toàn bộ
          </span>
        )}
      </div>

      <div className="flex flex-col gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={onEdit}
          aria-label="Chỉnh sửa nhật ký"
          title="Chỉnh sửa"
          className="w-8 h-8 rounded-full bg-neutral-100 dark:bg-zinc-800 hover:bg-neutral-200 dark:hover:bg-zinc-700 text-neutral-600 dark:text-zinc-400 hover:text-neutral-900 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <PencilSimple size={15} />
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={onToggleMenu}
            aria-label="Tùy chọn"
            title="Tùy chọn"
            className="w-8 h-8 rounded-full bg-neutral-100 dark:bg-zinc-800 hover:bg-neutral-200 dark:hover:bg-zinc-700 text-neutral-600 dark:text-zinc-400 hover:text-neutral-900 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <DotsThree size={18} weight="bold" />
          </button>

          {isMenuOpen && (
            <div className="absolute right-0 mt-1.5 w-36 bg-white dark:bg-zinc-900 rounded-xl shadow-card border border-neutral-100 dark:border-zinc-800 z-20">
              <button
                type="button"
                onClick={onRequestDelete}
                className="w-full px-3 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 flex items-center gap-2 cursor-pointer"
              >
                <Trash size={15} />
                <span>Xóa nhật ký</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const Timeline = () => {
  const navigate = useNavigate();
  const diaries = useLiveQuery(() => getAllDiaries(), []);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [viewingDiary, setViewingDiary] = useState(null);
  const [deletingDiary, setDeletingDiary] = useState(null);
  const [shouldAnimate] = useState(() => !hasPlayedEnterAnimation);

  useEffect(() => {
    if (diaries?.length > 0) {
      hasPlayedEnterAnimation = true;
    }
  }, [diaries]);

  const visibleDiaries = diaries ? diaries.slice(0, visibleCount) : [];
  const hasMore = diaries ? visibleCount < diaries.length : false;

  const viewingMood = viewingDiary ? getMoodByValue(viewingDiary.mood) : null;

  const handleConfirmDelete = async () => {
    if (!deletingDiary) return;
    await deleteDiary(deletingDiary.id);
    if (viewingDiary?.id === deletingDiary.id) {
      setViewingDiary(null);
    }
    setDeletingDiary(null);
  };

  return (
    <div className="w-full md:flex-3 md:mb-6 min-w-0">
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
                Xóa nhật ký này
              </Button>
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
            </>
          )
        }
      >
        {viewingDiary && <DiaryViewer content={viewingDiary.content} />}
      </DiarySheet>

      <Popup
        isOpen={Boolean(deletingDiary)}
        onClose={() => setDeletingDiary(null)}
        title="Xóa nhật ký"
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

      {!diaries ? null : diaries.length === 0 ? (
        <div className="md:mt-6 bg-white dark:bg-zinc-900 p-10 shadow-card flex rounded-xl flex-col items-center justify-center text-center min-h-80">
          <div className="w-12 h-12 rounded-full bg-neutral-100 dark:bg-zinc-800 flex items-center justify-center text-neutral-400 dark:text-zinc-500 mb-3">
            <BookOpenText size={24} />
          </div>
          <h2 className="text-base font-semibold text-neutral-900 dark:text-white mb-1">Chưa có nhật ký nào</h2>
          <p className="text-sm text-neutral-500 dark:text-zinc-400 mb-5 max-w-xs">
            Hãy bắt đầu ghi lại cảm xúc và câu chuyện của bạn hôm nay.
          </p>
          <Button icon={<PencilSimple size={18} />} onClick={() => navigate("/write")}>
            Viết nhật ký đầu tiên
          </Button>
        </div>
      ) : (
        <div className="relative pl-6 space-y-2 before:content-[''] before:absolute before:left-1.5 before:-translate-x-1/2 before:top-5 md:before:top-7 before:bottom-2 before:w-px before:bg-neutral-300 dark:before:bg-zinc-700">
          {groupDiariesByMonth(visibleDiaries).map((group) => (
            <section key={group.key}>
              {/* Checkpoint lớn theo tháng */}
              <motion.div
                initial={shouldAnimate && group.items[0]?.globalIdx < PAGE_SIZE ? { opacity: 0 } : false}
                animate={{
                  opacity: 1,
                  transition: {
                    duration: 0.4,
                    delay: 1,
                  },
                }}
                className="sticky top-0 z-10 pt-2 md:pt-4 pb-3 pointer-events-none"
              >
                <div className="relative flex items-center">
                  <span
                    className="absolute -left-4.5 -translate-x-1/2 top-1/2 -translate-y-1/2 w-4 h-4 rotate-45 bg-white dark:bg-zinc-900 border-2 border-neutral-600 dark:border-zinc-400"
                    aria-hidden="true"
                  />
                  <div className="inline-flex items-baseline gap-2 px-4 py-1 rounded-full bg-white/90 dark:bg-zinc-900/90 shadow-xs">
                    <h2 className="text-base font-bold text-neutral-900 dark:text-white">Tháng {group.month}</h2>
                    <span className="text-xs font-medium text-neutral-500 dark:text-zinc-400">{group.year}</span>
                  </div>
                </div>
              </motion.div>

              <div className="space-y-6">
                {group.items.map(({ diary, globalIdx }) => {
                  const mood = getMoodByValue(diary.mood);
                  const isMenuOpen = openMenuId === diary.id;

                  return (
                    <motion.article
                      key={diary.id}
                      initial={shouldAnimate && globalIdx < PAGE_SIZE ? { y: "100dvh" } : false}
                      animate={{
                        y: 0,
                        transition: {
                          duration: 1,
                          delay: 0.5 + globalIdx * 0.1,
                          ease: [0.16, 1, 0.3, 1],
                        },
                      }}
                      className="relative"
                    >
                      {/* Dòng ngày tháng + cảm xúc + mốc hình thoi căn giữa trục dọc */}
                      <div className="relative flex items-center gap-2 text-xs text-neutral-600 dark:text-zinc-400 mb-2">
                        <span
                          className="absolute -left-4.5 -translate-x-1/2 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rotate-45 bg-white dark:bg-zinc-900 border-[1.5px] border-neutral-500 dark:border-zinc-400"
                          aria-hidden="true"
                        />
                        <time className="font-medium text-neutral-700 dark:text-zinc-300">
                          {formatDate({ timestamp: diary.createdAt })} - {formatDiaryTime(diary.createdAt)}
                        </time>
                        <span className="text-neutral-300 dark:text-zinc-600">•</span>
                        <span className="inline-flex items-center gap-1.5 font-medium text-neutral-700 dark:text-zinc-300">
                          <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: mood.hex }} />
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
                        onToggleMenu={() => setOpenMenuId(isMenuOpen ? null : diary.id)}
                        onEdit={() => navigate(`/write?id=${diary.id}`)}
                        onRequestDelete={() => {
                          setOpenMenuId(null);
                          setDeletingDiary(diary);
                        }}
                      />
                    </motion.article>
                  );
                })}
              </div>
            </section>
          ))}
          {hasMore && (
            <div className="pt-2 flex justify-center">
              <Button variant="secondary" className="rounded-full" onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}>
                Xem thêm nhật ký
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Timeline;
