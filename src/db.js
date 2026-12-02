import Dexie from "dexie";

export const db = new Dexie("JournalDB");

db.version(3).stores({
  diaries: "id, mood, createdAt, updatedAt",
  settings: "key",
});
