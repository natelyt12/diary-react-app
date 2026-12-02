// Định dạng ngày thành chuỗi, mặc định thứ tự "dd-mm-yyyy" với dấu "/" (ghi cho người dùng)
// - format: "dd-mm-yyyy" (mặc định) | "yyyy-mm-dd" (dùng cho data / input date)
// - separator: "/" | "-" (mặc định "/" cho dd-mm-yyyy, "-" cho yyyy-mm-dd)
// - Nhận timestamp (ms hoặc Date), hoặc day/month/year rời (thiếu trường nào bỏ qua trường đó)
export function formatDate({
  timestamp,
  day,
  month,
  year,
  format = "dd-mm-yyyy",
  separator,
} = {}) {
  const hasExplicitParts =
    day !== undefined || month !== undefined || year !== undefined;

  const date =
    timestamp instanceof Date
      ? timestamp
      : timestamp !== undefined
        ? new Date(timestamp)
        : !hasExplicitParts
          ? new Date()
          : null;

  const d = day ?? (date ? date.getDate() : undefined);
  const m = month ?? (date ? date.getMonth() + 1 : undefined);
  const y = year ?? (date ? date.getFullYear() : undefined);

  const pad = (n) => String(n).padStart(2, "0");
  const isDmy = format !== "yyyy-mm-dd";
  const sep = separator ?? (isDmy ? "/" : "-");

  const parts = isDmy
    ? [
        d !== undefined && pad(d),
        m !== undefined && pad(m),
        y !== undefined && String(y),
      ]
    : [
        y !== undefined && String(y),
        m !== undefined && pad(m),
        d !== undefined && pad(d),
      ];

  return parts.filter(Boolean).join(sep);
}

// Định dạng timestamp (ms) thành chuỗi giờ HH:mm
export function formatDiaryTime(timestamp) {
  const date = new Date(timestamp);
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}
