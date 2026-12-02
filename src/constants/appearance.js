export const THEME_OPTIONS = [
  {
    id: "light",
    label: "Sáng",
    description: "Giao diện sáng, gọn gàng mặc định",
    preview: {
      bg: "#fafafa",
      card: "#ffffff",
      text: "#171717",
    },
  },
  {
    id: "dark",
    label: "Tối",
    description: "Giảm chói mắt vào buổi tối",
    preview: {
      bg: "#171717",
      card: "#262626",
      text: "#f5f5f5",
    },
  },
];

export function getThemeById(id) {
  return THEME_OPTIONS.find((item) => item.id === id) || THEME_OPTIONS[0];
}
