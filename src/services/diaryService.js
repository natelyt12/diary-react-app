import { db } from "../db";

/**
 * Trích xuất văn bản thuần từ cấu trúc JSON của Tiptap để phục vụ tìm kiếm và tóm tắt AI.
 * @param {object|null|undefined} node - Node JSON gốc hoặc con của Tiptap.
 * @returns {string}
 */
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

/**
 * Chuẩn hóa mốc thời gian đầu/cuối ngày về timestamp (ms).
 * @param {string|number|Date} value
 * @param {"start"|"end"} boundary
 * @returns {number}
 */
function toTimestamp(value, boundary = "start") {
  if (typeof value === "number") return value;
  if (value instanceof Date) return value.getTime();
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const suffix = boundary === "end" ? "T23:59:59.999" : "T00:00:00.000";
    return new Date(`${value}${suffix}`).getTime();
  }
  return new Date(value).getTime();
}

/**
 * Lấy toàn bộ nhật ký, sắp xếp mới nhất trước.
 */
export async function getAllDiaries() {
  return db.diaries.orderBy("createdAt").reverse().toArray();
}

/**
 * Lấy một nhật ký theo id.
 * @param {string} id
 */
export async function getDiaryById(id) {
  return db.diaries.get(id);
}

/**
 * Lấy danh sách nhật ký trong khoảng thời gian [startDate, endDate], sắp xếp từ cũ đến mới.
 * @param {string|number|Date} startDate - Chuỗi YYYY-MM-DD, timestamp hoặc Date.
 * @param {string|number|Date} endDate - Chuỗi YYYY-MM-DD, timestamp hoặc Date.
 */
export async function getDiariesByDateRange(startDate, endDate) {
  const startMs = toTimestamp(startDate, "start");
  const endMs = toTimestamp(endDate, "end");

  return db.diaries
    .where("createdAt")
    .between(startMs, endMs, true, true)
    .sortBy("createdAt");
}

/**
 * Tạo một nhật ký mới.
 * @param {object} data
 * @param {number} data.mood - Giá trị cảm xúc (0-9 theo MOOD_LEVELS).
 * @param {object} data.content - Nội dung Tiptap JSON.
 * @returns {Promise<object>} Nhật ký vừa tạo.
 */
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

/**
 * Cập nhật một nhật ký đã có.
 * @param {string} id
 * @param {object} updates
 * @param {number} [updates.mood]
 * @param {object} [updates.content]
 * @returns {Promise<number>} Số bản ghi đã cập nhật (1 nếu thành công, 0 nếu không tìm thấy).
 */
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

/**
 * Xóa một nhật ký theo id.
 * @param {string} id
 */
export async function deleteDiary(id) {
  return db.diaries.delete(id);
}

/**
 * Xóa toàn bộ nhật ký trong DB.
 */
export async function clearAllDiaries() {
  return db.diaries.clear();
}

/**
 * Xuất toàn bộ nhật ký để sao lưu JSON.
 */
export async function exportDiaries() {
  return getAllDiaries();
}

/**
 * Nhập danh sách nhật ký từ dữ liệu sao lưu JSON.
 * @param {Array<object>} diaries
 * @param {object} [options]
 * @param {boolean} [options.replace=false] - Nếu true sẽ xóa dữ liệu cũ trước khi nhập.
 */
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
