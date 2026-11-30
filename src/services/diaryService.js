import { db } from "../db";

// Trích xuất văn bản thuần từ cấu trúc JSON của Tiptap
export function extractPlainText(node) {
  if (!node || typeof node !== "object") return "";
  if (typeof node.text === "string") return node.text;
  if (!Array.isArray(node.content)) return "";

  const isBlock =
    node.type === "doc" ||
    node.type === "paragraph" ||
    node.type?.startsWith("heading") ||
    node.type === "blockquote" ||
    node.type === "listItem";
  const separator = isBlock ? "\n" : "";

  return node.content
    .map(extractPlainText)
    .filter(Boolean)
    .join(separator)
    .trim();
}

// Chuẩn hóa mốc thời gian đầu/cuối ngày ("start" | "end") về timestamp (ms)
function toTimestamp(value, boundary = "start") {
  if (typeof value === "number") return value;
  if (value instanceof Date) return value.getTime();
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const suffix = boundary === "end" ? "T23:59:59.999" : "T00:00:00.000";
    return new Date(`${value}${suffix}`).getTime();
  }
  return new Date(value).getTime();
}

// Lấy toàn bộ nhật ký, sắp xếp mới nhất trước
export async function getAllDiaries() {
  return db.diaries.orderBy("createdAt").reverse().toArray();
}

// Lấy một nhật ký theo id
export async function getDiaryById(id) {
  return db.diaries.get(id);
}

// Lấy danh sách nhật ký trong khoảng [startDate, endDate] (YYYY-MM-DD | ms | Date), sắp xếp cũ → mới
export async function getDiariesByDateRange(startDate, endDate) {
  const startMs = toTimestamp(startDate, "start");
  const endMs = toTimestamp(endDate, "end");

  return db.diaries
    .where("createdAt")
    .between(startMs, endMs, true, true)
    .sortBy("createdAt");
}

// Tạo nhật ký mới (mood: 0-9 theo MOOD_LEVELS, content: Tiptap JSON)
export async function createDiary({ mood, content }) {
  const now = Date.now();
  const diary = {
    id: crypto.randomUUID(),
    mood: mood ?? 0,
    content: content ?? null,
    plainText: extractPlainText(content),
    createdAt: now,
    updatedAt: now,
  };

  await db.diaries.add(diary);
  return diary;
}

// Cập nhật nhật ký đã có; trả về 1 nếu thành công, 0 nếu không tìm thấy
export async function updateDiary(id, { mood, content }) {
  const changes = { updatedAt: Date.now() };

  if (mood !== undefined) {
    changes.mood = mood;
  }
  if (content !== undefined) {
    changes.content = content;
    changes.plainText = extractPlainText(content);
  }

  return db.diaries.update(id, changes);
}

// Xóa một nhật ký theo id
export async function deleteDiary(id) {
  return db.diaries.delete(id);
}

// Xóa toàn bộ nhật ký trong DB
export async function clearAllDiaries() {
  return db.diaries.clear();
}

// Xuất toàn bộ nhật ký để sao lưu JSON
export async function exportDiaries() {
  return getAllDiaries();
}

// Nhập danh sách nhật ký từ JSON (replace = true sẽ xóa dữ liệu cũ trước khi nhập)
export async function importDiaries(diaries, { replace = false } = {}) {
  if (!Array.isArray(diaries)) {
    throw new Error("Dữ liệu nhập vào phải là một mảng nhật ký.");
  }

  const normalized = diaries.map((item) => {
    const now = Date.now();
    return {
      id: item.id || crypto.randomUUID(),
      mood: typeof item.mood === "number" ? item.mood : 0,
      content: item.content ?? null,
      plainText: item.plainText ?? extractPlainText(item.content),
      createdAt: item.createdAt ?? now,
      updatedAt: item.updatedAt ?? item.createdAt ?? now,
    };
  });

  return db.transaction("rw", db.diaries, async () => {
    if (replace) {
      await db.diaries.clear();
    }
    await db.diaries.bulkPut(normalized);
  });
}
