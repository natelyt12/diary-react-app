import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import {
  GearIcon,
  PencilSimple,
  SparkleIcon,
  Trash,
  User,
  CaretLeftIcon,
  CaretRightIcon,
  CaretDoubleRightIcon,
} from "@phosphor-icons/react";
import Button from "../interface/Button";
import DiarySheet from "../interface/DiarySheet";
import Popup from "../interface/Popup";
import DiaryViewer from "../editor/DiaryViewer";
import { getMoodByValue } from "../../constants/moodLevels";
import { useSettings } from "../../context/SettingContext";
import { deleteDiary, getDiariesByDateRange } from "../../services/diaryService";
import { formatDate } from "../../utils/date";

const DAY_PERIODS = [
  { label: "Sáng", startMin: 0, endMin: 12 * 60 },
  { label: "Chiều", startMin: 12 * 60, endMin: 18 * 60 },
  { label: "Tối", startMin: 18 * 60, endMin: 24 * 60 },
];

const WEEK_DAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

function calcPercent(current, start, end) {
  if (current <= start) return 0;
  if (current >= end) return 100;
  return Math.round(((current - start) / (end - start)) * 100);
} // hàm tính phần trăm

function getTimeInfo(now) {
  // now là một Date() object
  const year = now.getFullYear();
  const month = now.getMonth();
  const day = String(now.getDate()).padStart(2, "0");
  const monthStr = String(month + 1).padStart(2, "0");
  const hours = now.getHours();
  const minutes = now.getMinutes();

  const yearPercent = calcPercent(now.getTime(), new Date(year, 0, 1).getTime(), new Date(year + 1, 0, 1).getTime());

  // Chọn tháng đầu của quý hiện tại (0=Tháng 1, 3=Tháng 4, 6=Tháng 7, 9=Tháng 10)
  // Trả về 3 obj của các quý
  let quarterStart = 0;
  if (month >= 9) quarterStart = 9;
  else if (month >= 6) quarterStart = 6;
  else if (month >= 3) quarterStart = 3;
  const monthProgress = [0, 1, 2].map((offset) => {
    const m = quarterStart + offset;
    return {
      label: `Tháng ${m + 1}`,
      percent: calcPercent(now.getTime(), new Date(year, m, 1).getTime(), new Date(year, m + 1, 1).getTime()),
    };
  });

  const currentMinutes = hours * 60 + minutes;
  const dayProgress = DAY_PERIODS.map((period) => ({
    label: period.label,
    percent: calcPercent(currentMinutes, period.startMin, period.endMin),
  }));

  let periodLabel = "Tối";
  let greeting = "Chào buổi tối";
  if (hours >= 5 && hours < 12) {
    periodLabel = "Sáng";
    greeting = "Chào buổi sáng";
  } else if (hours >= 12 && hours < 18) {
    periodLabel = "Chiều";
    greeting = "Chào buổi chiều";
  } else if (hours < 5) {
    periodLabel = "Sáng";
  }

  return {
    year,
    quarterStart,
    yearPercent,
    monthProgress,
    dateStr: `${day}/${monthStr}/${year}`,
    hourStr: String(hours).padStart(2, "0"),
    minuteStr: String(minutes).padStart(2, "0"),
    secondStr: String(now.getSeconds()).padStart(2, "0"),
    periodLabel,
    dayProgress,
    greeting,
  };
}

function getQuarterCenterDate(date) {
  const quarterIndex = Math.floor(date.getMonth() / 3); // 0, 1, 2, 3
  const centerMonth = quarterIndex * 3 + 1; // 1 (T2), 4 (T5), 7 (T8), 10 (T11)
  return new Date(date.getFullYear(), centerMonth, 1);
}

function buildHeatmapMonths(year, quarterStart, diaries, todayKey) {
  // Gom nhật ký theo ngày dd-mm-yyyy (nếu 1 ngày nhiều bài sẽ lấy bài mới nhất)
  const diaryByDate = {};
  for (const diary of diaries) {
    const key = formatDate({ timestamp: diary.createdAt, format: "dd-mm-yyyy" }); // dd-mm-yyyy
    diaryByDate[key] = diary;
  }

  return [0, 1, 2].map((offset) => {
    const monthIndex = quarterStart + offset;
    const firstWeekday = new Date(year, monthIndex, 1).getDay();
    const startOffset = (firstWeekday + 6) % 7; // Đổi CN=0..T7=6 thành T2=0..CN=6
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

    const cells = Array(startOffset).fill(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj = new Date(year, monthIndex, d);
      const key = formatDate({ timestamp: dateObj, format: "dd-mm-yyyy" });
      const diary = diaryByDate[key] || null;
      const mood = diary ? getMoodByValue(diary.mood) : null;
      const isSunday = dateObj.getDay() === 0;

      cells.push({
        key,
        dateLabel: `${d}/${monthIndex + 1}/${year}`,
        isSunday,
        isToday: key === todayKey,
        diary,
        mood,
      });
    }
    // tránh ôm height ở bên dưới khi tháng không có các ngày cuối cùng bị hàng lẻ
    while (cells.length < 42) {
      cells.push(null);
    }

    return { monthIndex, cells };
  });
}

const ProgressBar = ({ label, percent }) => (
  <div className="flex flex-col gap-1">
    <span className="text-[11px] text-neutral-500 dark:text-zinc-400 text-center">{label}</span>
    <div className="h-1 w-full rounded-full bg-neutral-100 dark:bg-zinc-800 overflow-hidden">
      <div className="h-full rounded-full bg-neutral-900 dark:bg-zinc-100" style={{ width: `${percent}%` }} />
    </div>
  </div>
);

const Sidebar = () => {
  const navigate = useNavigate();
  const { googleUser, showSecond, nickname } = useSettings();
  const [now, setNow] = useState(() => new Date());
  const [selectedDiary, setSelectedDiary] = useState(null);
  const [deletingDiary, setDeletingDiary] = useState(null);
  const [viewCenterDate, setViewCenterDate] = useState(() => getQuarterCenterDate(new Date()));
  const displayName = nickname.trim() || googleUser?.name;

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleConfirmDelete = async () => {
    if (!deletingDiary) return;
    await deleteDiary(deletingDiary.id);
    if (selectedDiary?.id === deletingDiary.id) {
      setSelectedDiary(null);
    }
    setDeletingDiary(null);
  };

  const timeInfo = getTimeInfo(now);

  const currentCenterDate = getQuarterCenterDate(now);
  const viewYear = viewCenterDate.getFullYear();
  const centerMonth = viewCenterDate.getMonth(); // 1, 4, 7, hoặc 10
  const viewQuarter = Math.floor(centerMonth / 3) + 1;
  const quarterMonths = [centerMonth - 1, centerMonth, centerMonth + 1];
  const canGoNext = viewCenterDate.getTime() < currentCenterDate.getTime();

  // Tính % năm và % 3 tháng theo năm/quý đang xem (năm trước sẽ tự ra 100%)
  const viewYearPercent = calcPercent(now.getTime(), new Date(viewYear, 0, 1).getTime(), new Date(viewYear + 1, 0, 1).getTime());

  const viewMonthProgress = quarterMonths.map((m) => ({
    label: `Tháng ${m + 1}`,
    percent: calcPercent(now.getTime(), new Date(viewYear, m, 1).getTime(), new Date(viewYear, m + 1, 1).getTime()),
  }));

  const quarterDiaries =
    useLiveQuery(
      () =>
        getDiariesByDateRange(
          new Date(viewYear, centerMonth - 1, 1).getTime(),
          new Date(viewYear, centerMonth + 2, 0, 23, 59, 59, 999).getTime(),
        ),
      [viewYear, centerMonth],
    ) || [];

  const heatmapMonths = buildHeatmapMonths(
    viewYear,
    quarterMonths[0],
    quarterDiaries,
    formatDate({ timestamp: now, format: "yyyy-mm-dd" }),
  );

  return (
    <aside className="w-full md:flex-1 md:min-w-75 md:my-6 md:sticky md:top-6 md:self-start md:z-10 flex flex-col gap-3">
      {/* Lời chào */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl px-4 py-3 shadow-card flex items-center gap-3.5">
        {googleUser?.picture ? (
          <img
            src={googleUser.picture}
            alt={googleUser.name}
            referrerPolicy="no-referrer"
            className="w-12 h-12 rounded-full object-cover shrink-0 bg-neutral-200 dark:bg-zinc-800"
          />
        ) : (
          <div className="w-12 h-12 rounded-full bg-neutral-200 dark:bg-zinc-800 text-neutral-500 dark:text-zinc-400 flex items-center justify-center shrink-0">
            <User size={22} />
          </div>
        )}
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-neutral-900 dark:text-white truncate">
            {googleUser?.name ? `${timeInfo.greeting}, ${displayName}` : timeInfo.greeting}
          </h2>
          <p className="text-xs text-neutral-500 dark:text-zinc-400">Hôm nay có điều gì mới mẻ không?</p>
        </div>
      </div>

      {/* Khung thống kê & biểu đồ cảm xúc */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 shadow-card flex flex-col gap-4">
        {/* Tiến độ năm */}
        <section className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setViewCenterDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 3, 1))}
                className="p-1 rounded-md text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                aria-label="Quý trước"
              >
                <CaretLeftIcon size={14} weight="bold" />
              </button>
              <span className="font-semibold text-neutral-900 dark:text-white">
                Năm {viewYear} <span className="font-normal text-neutral-500 dark:text-zinc-400">- Quý {viewQuarter}</span>
              </span>
              <button
                type="button"
                onClick={() =>
                  setViewCenterDate((prev) => {
                    const next = new Date(prev.getFullYear(), prev.getMonth() + 3, 1);
                    return next.getTime() > currentCenterDate.getTime() ? currentCenterDate : next;
                  })
                }
                disabled={!canGoNext}
                className="p-1 rounded-md text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-zinc-800 transition-colors disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                aria-label="Quý sau"
              >
                <CaretRightIcon size={14} weight="bold" />
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-neutral-500 dark:text-zinc-400">{viewYearPercent}%</span>
              <button
                type="button"
                onClick={() => setViewCenterDate(currentCenterDate)}
                disabled={!canGoNext}
                title="Quay về quý hiện tại"
                aria-label="Quay về quý hiện tại"
                className="p-1 rounded-md text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-zinc-800 transition-colors disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
              >
                <CaretDoubleRightIcon size={14} weight="bold" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {viewMonthProgress.map((item) => (
              <ProgressBar key={item.label} label={item.label} percent={item.percent} />
            ))}
          </div>
        </section>

        {/* Biểu đồ cảm xúc */}
        <section>
          <div className="grid grid-cols-3 gap-3">
            {heatmapMonths.map(({ monthIndex, cells }) => (
              <div key={monthIndex} className="flex flex-col gap-1">
                <div className="grid grid-cols-7 gap-0.5 text-[6.5px] leading-none tracking-tighter text-neutral-400 dark:text-zinc-500 text-center">
                  {WEEK_DAYS.map((day) => (
                    <span key={day}>{day}</span>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-0.5">
                  {cells.map((cell, cellIdx) => {
                    if (!cell) {
                      return <span key={cellIdx} className="aspect-square" />;
                    }
                    const fallbackBg = cell.isSunday ? "bg-neutral-300 dark:bg-zinc-700" : "bg-neutral-200 dark:bg-zinc-800";
                    const hasMoodColor = Boolean(cell.mood && cell.mood.value !== 0);
                    return (
                      <button
                        key={cell.key}
                        type="button"
                        onClick={() => cell.diary && setSelectedDiary(cell.diary)}
                        style={hasMoodColor ? { backgroundColor: cell.mood.hex } : undefined}
                        className={`relative group aspect-square rounded-xs ${hasMoodColor ? "" : fallbackBg} ${
                          cell.isToday ? "ring-1 ring-neutral-400 dark:ring-zinc-500" : ""
                        } ${cell.diary ? "cursor-pointer hover:ring-1 hover:ring-neutral-700 dark:hover:ring-zinc-300" : "cursor-default"}`}
                      >
                        <span className="hidden group-hover:flex items-center gap-1.5 absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 z-30 pointer-events-none whitespace-nowrap bg-neutral-900 text-white text-[10px] font-medium px-2 py-1 rounded-md shadow-md">
                          <span>{cell.dateLabel}</span>
                          {cell.mood && (
                            <>
                              <span className="text-neutral-400">•</span>
                              {hasMoodColor && (
                                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: cell.mood.hex }} />
                              )}
                              <span>{cell.mood.label}</span>
                            </>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Tiến độ ngày */}
        <section className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-neutral-900 dark:text-white">{timeInfo.dateStr}</span>
            <span className="font-semibold text-neutral-900 dark:text-white tabular-nums">
              {timeInfo.hourStr}:{timeInfo.minuteStr} {showSecond ? <span className="opacity-50">{timeInfo.secondStr}</span> : ""}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {timeInfo.dayProgress.map((item) => (
              <ProgressBar key={item.label} label={item.label} percent={item.percent} />
            ))}
          </div>
        </section>

        {/* Trích dẫn */}
        <p className="text-[11px] italic text-neutral-500 dark:text-zinc-400 text-center leading-relaxed px-2">
          Có những ngày không cần rực rỡ, chỉ cần đủ bình yên để lắng nghe chính mình.
        </p>
      </div>

      {/* Nhóm nút thao tác */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 shadow-card flex flex-col gap-2">
        <Button icon={<PencilSimple size={16} />} onClick={() => navigate("/write")} className="w-full">
          Viết nhật ký mới
        </Button>
        <Button icon={<SparkleIcon size={16} />} onClick={() => navigate("/summary")} className="w-full" variant="secondary">
          Trích xuất nhật ký
        </Button>
        <Button icon={<GearIcon size={16} />} onClick={() => navigate("/settings")} className="w-full" variant="secondary">
          Cài đặt
        </Button>
      </div>

      <DiarySheet
        isOpen={Boolean(selectedDiary)}
        onClose={() => setSelectedDiary(null)}
        title={
          selectedDiary ? (
            <span className="inline-flex items-center gap-2 text-sm">
              <span>{formatDate({ timestamp: selectedDiary.createdAt })}</span>
              <span className="text-neutral-300 dark:text-zinc-600">•</span>
              <span className="inline-flex items-center gap-1.5 font-medium text-neutral-700 dark:text-zinc-200">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{
                    backgroundColor: getMoodByValue(selectedDiary.mood).hex,
                  }}
                />
                {getMoodByValue(selectedDiary.mood).label}
              </span>
            </span>
          ) : (
            ""
          )
        }
        footer={
          selectedDiary && (
            <>
              <Button variant="danger" icon={<Trash size={16} />} onClick={() => setDeletingDiary(selectedDiary)}>
                Xóa nhật ký
              </Button>
              <Button
                variant="secondary"
                icon={<PencilSimple size={16} />}
                onClick={() => {
                  const id = selectedDiary.id;
                  setSelectedDiary(null);
                  navigate(`/write?id=${id}`);
                }}
              >
                Chỉnh sửa
              </Button>
              <Button onClick={() => setSelectedDiary(null)}>Đóng</Button>
            </>
          )
        }
      >
        {selectedDiary && <DiaryViewer content={selectedDiary.content} />}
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
    </aside>
  );
};

export default Sidebar;
