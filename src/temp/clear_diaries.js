// Dán vào DevTools Console (F12) khi đang mở app để xóa toàn bộ nhật ký trong IndexedDB.
(() => {
  const req = indexedDB.open("JournalDB");
  req.onerror = () => console.error("Không mở được JournalDB:", req.error);
  req.onsuccess = () => {
    const db = req.result;
    if (!db.objectStoreNames.contains("diaries")) {
      console.warn("Không tìm thấy bảng diaries.");
      return;
    }

    const tx = db.transaction("diaries", "readwrite");
    tx.objectStore("diaries").clear();

    tx.oncomplete = () => {
      console.log("🗑️ Đã xóa toàn bộ nhật ký trong JournalDB!");
      db.close();
    };
    tx.onerror = () => console.error("Lỗi khi xóa dữ liệu:", tx.error);
  };
})();
