export const MOOD_LEVELS = [
  {
    value: 9,
    key: "thriving",
    label: "Tuyệt vời",
    hex: "#559887",
  },
  {
    value: 8,
    key: "cheerful",
    label: "Vui vẻ",
    hex: "#73AE96",
  },
  {
    value: 7,
    key: "optimistic",
    label: "Tích cực",
    hex: "#94BD98",
  },
  {
    value: 6,
    key: "calm",
    label: "Thư thái",
    hex: "#B8C99A",
  },
  {
    value: 5,
    key: "neutral",
    label: "Bình thường",
    hex: "#D9C98D",
  },
  {
    value: 4,
    key: "unsettled",
    label: "Chênh vênh",
    hex: "#E8B77F",
  },
  {
    value: 3,
    key: "anxious",
    label: "Lo lắng",
    hex: "#E69A78",
  },
  {
    value: 2,
    key: "frustrated",
    label: "Bực bội",
    hex: "#DE806D",
  },
  {
    value: 1,
    key: "exhausted",
    label: "Kiệt quệ",
    hex: "#D66B73",
  },
  {
    value: 0,
    key: "none",
    label: "Không có",
    hex: "#A3A3A3",
  },
];

export function getMoodByValue(value) {
  return (
    MOOD_LEVELS.find((m) => m.value === value) ||
    MOOD_LEVELS.find((m) => m.value === 0)
  );
}

export default MOOD_LEVELS;
