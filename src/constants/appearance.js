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

export const WALLPAPER_OPTIONS = [
  {
    id: "none",
    label: "Mặc định",
    background: "",
  },
  {
    id: "mist",
    label: "Sương sớm",
    background: "linear-gradient(135deg, #f3f6f4 0%, #dbe7e4 100%)",
  },
  {
    id: "sage",
    label: "Xanh lá dịu",
    background: "linear-gradient(135deg, #eef5ef 0%, #cde0d2 100%)",
  },
  {
    id: "sunset",
    label: "Hoàng hôn",
    background: "linear-gradient(135deg, #fdf2e9 0%, #f5d0c5 100%)",
  },
  {
    id: "night",
    label: "Đêm tĩnh",
    background: "linear-gradient(135deg, #1f242d 0%, #2d3748 100%)",
  },
];

export function getThemeById(id) {
  return THEME_OPTIONS.find((item) => item.id === id) || THEME_OPTIONS[0];
}

export function getWallpaperById(id) {
  return (
    WALLPAPER_OPTIONS.find((item) => item.id === id) || WALLPAPER_OPTIONS[0]
  );
}
