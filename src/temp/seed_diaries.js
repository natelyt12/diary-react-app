// Dán toàn bộ nội dung file này vào DevTools Console (F12) khi đang mở app để thêm 100 nhật ký mẫu trong 3 tháng gần nhất.
(async () => {
  const TITLES = [
    "Một ngày chậm lại",
    "Ghi chú cuối ngày",
    "Chuyện công việc & học tập",
    "Buổi chiều mưa nhẹ",
    "Những điều nhỏ bé đáng nhớ",
    "Cuối tuần tự thưởng",
    "Tâm sự đêm muộn",
    "Nạp lại năng lượng",
  ];

  const PARAGRAPHS = [
    "Sáng nay dậy sớm pha một ly cà phê đen, ngồi nghe vài bản nhạc không lời trước khi bắt đầu ngày mới. Đầu óc cảm thấy nhẹ nhàng hơn hẳn so với mấy hôm trước.",
    "Công việc hôm nay có chút áp lực vào buổi trưa vì phát sinh lỗi bất ngờ, nhưng sau khi bình tĩnh rà lại từng bước thì mọi thứ cũng dần vào guồng.",
    "Trời chiều đổ mưa nhẹ, không khí mát mẻ hẳn. Mình tranh thủ dọn lại bàn làm việc, sắp xếp lại vài cuốn sổ tay và đọc nốt chương sách còn dang dở.",
    "Tối nay gặp lại mấy người bạn cũ, nói đủ thứ chuyện từ thời đi học tới dự định sắp tới. Lâu rồi mới có một buổi tối cười nhiều và thoải mái đến vậy.",
    "Đôi khi mình nhận ra không cần ngày nào cũng phải đạt được thành tựu gì lớn lao. Chỉ cần hoàn thành tốt việc cần làm và giữ tinh thần ổn định đã là rất tốt rồi.",
    "Hôm nay hơi thiếu ngủ nên hiệu suất không cao lắm. Tự nhủ tối nay sẽ tắt màn hình sớm, đi ngủ trước 11 giờ để ngày mai tỉnh táo hơn.",
  ];

  const QUOTES = [
    "Không cần mỗi ngày đều trở nên phi thường. Chỉ cần đừng để bản thân ngừng khám phá những điều bình thường.",
    "Chậm lại một nhịp không phải là tụt lại, mà là để nhìn rõ hơn mình đang đi đâu.",
    "Mọi chuyện rồi cũng sẽ ổn theo cách riêng của nó, miễn là mình đừng bỏ cuộc giữa chừng.",
  ];

  const LIST_ITEMS = [
    [
      "Hoàn thành phần giao diện chính",
      "Đi bộ 30 phút buổi chiều",
      "Đọc thêm 20 trang sách trước khi ngủ",
    ],
    [
      "Uống đủ 2 lít nước",
      "Ghi chú lại các ý tưởng mới cho tuần sau",
      "Dọn dẹp góc làm việc gọn gàng",
    ],
    [
      "Nấu một bữa tối đơn giản tại nhà",
      "Gọi điện hỏi thăm gia đình",
      "Ngủ sớm để hồi phục sức khỏe",
    ],
  ];

  function extractText(node) {
    if (!node || typeof node !== "object") return "";
    if (typeof node.text === "string") return node.text;
    if (!Array.isArray(node.content)) return "";
    const isBlock =
      node.type === "doc" ||
      node.type === "paragraph" ||
      node.type?.startsWith("heading") ||
      node.type === "blockquote" ||
      node.type === "listItem";
    return node.content
      .map(extractText)
      .filter(Boolean)
      .join(isBlock ? "\n" : "")
      .trim();
  }

  function buildRichDoc(index) {
    const title = TITLES[index % TITLES.length];
    const p1 = PARAGRAPHS[index % PARAGRAPHS.length];
    const p2 = PARAGRAPHS[(index + 2) % PARAGRAPHS.length];
    const p3 = PARAGRAPHS[(index + 4) % PARAGRAPHS.length];
    const quote = QUOTES[index % QUOTES.length];
    const items = LIST_ITEMS[index % LIST_ITEMS.length];

    const blocks = [
      {
        type: "heading",
        attrs: { level: 2 },
        content: [{ type: "text", text: title }],
      },
      {
        type: "paragraph",
        content: [{ type: "text", text: p1 }],
      },
    ];

    if (index % 2 === 0) {
      blocks.push({
        type: "paragraph",
        content: [{ type: "text", text: p2 }],
      });
    }

    if (index % 3 === 0) {
      blocks.push({
        type: "blockquote",
        content: [
          {
            type: "paragraph",
            content: [{ type: "text", text: quote }],
          },
        ],
      });
    }

    if (index % 4 === 0) {
      blocks.push({
        type: "heading",
        attrs: { level: 3 },
        content: [{ type: "text", text: "Việc đã làm trong ngày" }],
      });
      blocks.push({
        type: "bulletList",
        content: items.map((item) => ({
          type: "listItem",
          content: [
            {
              type: "paragraph",
              content: [{ type: "text", text: item }],
            },
          ],
        })),
      });
      blocks.push({
        type: "paragraph",
        content: [{ type: "text", text: p3 }],
      });
    }

    return { type: "doc", content: blocks };
  }

  const req = indexedDB.open("JournalDB");
  req.onerror = () => console.error("Không mở được JournalDB:", req.error);
  req.onsuccess = () => {
    const db = req.result;
    if (!db.objectStoreNames.contains("diaries")) {
      console.error(
        "Chưa có bảng diaries. Hãy tải lại trang web trước rồi chạy lại script."
      );
      return;
    }

    const tx = db.transaction("diaries", "readwrite");
    const store = tx.objectStore("diaries");
    const now = Date.now();
    const DAY_MS = 24 * 60 * 60 * 1000;

    for (let i = 0; i < 100; i++) {
      const daysAgo = Math.floor((i / 100) * 90);
      const randomHourMs = Math.floor(Math.random() * 16 + 6) * 3600 * 1000;
      const d = new Date(now - daysAgo * DAY_MS);
      d.setHours(0, 0, 0, 0);
      const createdAt = d.getTime() + randomHourMs;

      const content = buildRichDoc(i);
      store.add({
        id: crypto.randomUUID(),
        mood: Math.floor(Math.random() * 9) + 1,
        content,
        plainText: extractText(content),
        createdAt,
        updatedAt: createdAt,
      });
    }

    tx.oncomplete = () => {
      console.log("✅ Đã thêm 100 nhật ký mẫu (có heading, quote, list)!");
      db.close();
    };
    tx.onerror = () => console.error("Lỗi khi thêm dữ liệu:", tx.error);
  };
})();
