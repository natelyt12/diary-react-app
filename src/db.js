import Dexie from "dexie";

export const db = new Dexie("JournalDB");

db.version(1).stores({
  content: "id, title, desc",
});

db.version(2).stores({
  content: null,
  entries: "id, mood, createdAt, updatedAt",
  settings: "key",
});

db.version(3).stores({
  entries: null,
  diaries: "id, mood, createdAt, updatedAt",
  settings: "key",
});
