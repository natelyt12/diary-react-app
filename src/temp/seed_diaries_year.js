// Dán toàn bộ nội dung file này vào DevTools Console (F12) khi đang mở app
// để tạo dữ liệu nhật ký mẫu từ đầu năm ngoái đến hôm nay (phục vụ test Wrapped Tháng trước & Năm trước).
(async () => {
  // Nhóm nội dung theo sắc thái cảm xúc để dữ liệu trông tự nhiên khi AI phân tích
  const ENTRIES_BY_TONE = {
    positive: {
      moods: [9, 8, 7, 8, 7],
      titles: [
        "Một ngày thật nhẹ nhàng",
        "Khoảnh khắc đáng nhớ",
        "Năng lượng tích cực",
        "Cuối tuần trọn vẹn",
        "Điều nhỏ bé làm mình vui",
        "Hoàn thành mục tiêu",
      ],
      paragraphs: [
        "Sáng nay dậy sớm pha một ly cà phê, ngồi nghe vài bản nhạc không lời trước khi bắt đầu công việc. Cảm giác mọi thứ trôi chảy và rõ ràng hơn hẳn.",
        "Hôm nay hoàn thành xong phần việc đã ấp ủ suốt mấy tuần qua. Tự thưởng cho bản thân một bữa tối ngon và đi dạo hít thở không khí mát mẻ.",
        "Tối nay gặp lại mấy người bạn cũ, nói đủ thứ chuyện từ thời đi học tới những dự định sắp tới. Lâu rồi mới cười nhiều và thấy thoải mái đến vậy.",
        "Trời nắng nhẹ, gió mát. Mình dành buổi chiều đọc nốt cuốn sách còn dang dở và ghi lại vài ý tưởng hay ho cho dự án cá nhân.",
        "Nhận được một lời cảm ơn bất ngờ từ đồng nghiệp vì đã hỗ trợ kịp lúc. Đôi khi chỉ cần một câu nói chân thành cũng đủ làm cả ngày rực rỡ.",
      ],
    },
    calm: {
      moods: [6, 5, 6, 5, 6],
      titles: [
        "Ghi chú cuối ngày",
        "Một ngày bình thường",
        "Chiều mưa yên tĩnh",
        "Sắp xếp lại suy nghĩ",
        "Nhịp sống chậm lại",
      ],
      paragraphs: [
        "Không có biến cố gì đặc biệt hôm nay, chỉ là một ngày làm việc đều đặn, ăn uống đúng giờ và dành buổi tối dọn dẹp lại góc bàn học.",
        "Trời chiều đổ mưa lất phất, không khí dịu hẳn xuống. Ngồi bên cửa sổ nhìn phố xá ướt mưa tự nhiên thấy lòng bình yên lạ.",
        "Dạo này mình tập thói quen viết vài dòng trước khi ngủ để đầu óc không còn vướng bận chuyện công việc. Thấy giấc ngủ sâu hơn trước.",
        "Đôi khi không cần ngày nào cũng phải đạt thành tựu lớn lao. Giữ được nhịp sinh hoạt ổn định và tinh thần cân bằng đã là một thành công rồi.",
      ],
    },
    low: {
      moods: [4, 3, 2, 1, 3, 4],
      titles: [
        "Hơi quá tải một chút",
        "Cần nghỉ ngơi nhiều hơn",
        "Áp lực giữa tuần",
        "Tâm sự đêm muộn",
        "Một ngày chùng xuống",
      ],
      paragraphs: [
        "Công việc hôm nay phát sinh khá nhiều lỗi bất ngờ vào buổi trưa khiến mình hơi căng thẳng. Cuối ngày cũng xử lý tạm ổn nhưng đầu óc khá rã rời.",
        "Đêm qua ngủ không đủ giấc nên cả ngày hôm nay làm việc thiếu tập trung. Tự nhủ tối nay sẽ tắt màn hình sớm trước 11 giờ để hồi sức.",
        "Có những hôm tự dưng thấy chênh vênh không rõ lý do, nhìn danh sách việc cần làm dài dằng dặc mà chẳng muốn bắt đầu từ đâu.",
        "Hôm nay hơi bực mình vì kế hoạch bị thay đổi vào phút chót. Thôi thì hít thở sâu, tạm gác lại để ngày mai giải quyết với cái đầu tỉnh táo hơn.",
      ],
    },
  };

  const QUOTES = [
    "Không cần mỗi ngày đều trở nên phi thường. Chỉ cần đừng để bản thân ngừng khám phá những điều bình thường.",
    "Chậm lại một nhịp không phải là tụt lại, mà là để nhìn rõ hơn mình đang đi đâu.",
    "Mọi chuyện rồi cũng sẽ ổn theo cách riêng của nó, miễn là mình đừng bỏ cuộc giữa chừng.",
    "Lắng nghe chính mình cũng là một cách trưởng thành.",
    "Những ngày bình yên nhất thường đến sau khi ta học được cách buông bớt kỳ vọng không cần thiết.",
  ];

  const CHECKLISTS = [
    ["Hoàn thành công việc trọng tâm", "Đi bộ 30 phút buổi chiều", "Đọc thêm 20 trang sách"],
    ["Uống đủ 2 lít nước", "Ghi chú ý tưởng mới", "Dọn dẹp bàn làm việc"],
    ["Nấu một bữa tối đơn giản", "Gọi điện hỏi thăm gia đình", "Ngủ sớm trước 23h"],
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

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function buildRichDoc(toneGroup, index) {
    const title = pickRandom(toneGroup.titles);
    const p1 = pickRandom(toneGroup.paragraphs);
    const p2 = pickRandom(toneGroup.paragraphs);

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

    if (p2 !== p1 && index % 2 === 0) {
      blocks.push({
        type: "paragraph",
        content: [{ type: "text", text: p2 }],
      });
    }

    if (index % 4 === 0) {
      blocks.push({
        type: "blockquote",
        content: [
          {
            type: "paragraph",
            content: [{ type: "text", text: pickRandom(QUOTES) }],
          },
        ],
      });
    }

    if (index % 5 === 0) {
      blocks.push({
        type: "heading",
        attrs: { level: 3 },
        content: [{ type: "text", text: "Việc đã làm trong ngày" }],
      });
      blocks.push({
        type: "bulletList",
        content: pickRandom(CHECKLISTS).map((item) => ({
          type: "listItem",
          content: [
            {
              type: "paragraph",
              content: [{ type: "text", text: item }],
            },
          ],
        })),
      });
    }

    return { type: "doc", content: blocks };
  }

  const req = indexedDB.open("JournalDB");
  req.onerror = () => console.error("Không mở được JournalDB:", req.error);
  req.onsuccess = () => {
    const db = req.result;
    if (!db.objectStoreNames.contains("diaries")) {
      console.error("Chưa có bảng diaries. Hãy tải lại trang web trước rồi chạy lại script.");
      return;
    }

    const now = new Date();
    const startDate = new Date(now.getFullYear() - 1, 0, 1); // Từ 01/01 năm ngoái đến hôm nay
    const DAY_MS = 24 * 60 * 60 * 1000;

    const tx = db.transaction("diaries", "readwrite");
    const store = tx.objectStore("diaries");

    let count = 0;
    for (let t = startDate.getTime(); t <= now.getTime(); t += DAY_MS) {
      // Xác suất viết ~55% mỗi ngày để tạo nhịp viết & chuỗi ngày tự nhiên
      if (Math.random() > 0.55) continue;

      const roll = Math.random();
      const toneKey = roll < 0.45 ? "positive" : roll < 0.8 ? "calm" : "low";
      const toneGroup = ENTRIES_BY_TONE[toneKey];

      const d = new Date(t);
      // Giờ viết chủ yếu vào buổi tối (19h-23h) hoặc sáng/trưa
      const hour = Math.random() < 0.65 ? 19 + Math.floor(Math.random() * 5) : 7 + Math.floor(Math.random() * 12);
      const minute = Math.floor(Math.random() * 60);
      d.setHours(hour, minute, 0, 0);
      if (d.getTime() > now.getTime()) continue;

      const createdAt = d.getTime();
      const content = buildRichDoc(toneGroup, count);

      store.add({
        id: crypto.randomUUID(),
        mood: pickRandom(toneGroup.moods),
        content,
        plainText: extractText(content),
        createdAt,
        updatedAt: createdAt,
      });
      count++;
    }

    tx.oncomplete = () => {
      console.log(`✅ Đã thêm ${count} nhật ký mẫu từ 01/01/${now.getFullYear() - 1} đến hôm nay!`);
      db.close();
    };
    tx.onerror = () => console.error("Lỗi khi thêm dữ liệu:", tx.error);
  };
})();
