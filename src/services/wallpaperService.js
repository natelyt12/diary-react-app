import { db } from "../db";

const WALLPAPER_KEY = "bg_wallpaper";

export async function saveWallpaper(file) {
  await db.settings.put({ key: WALLPAPER_KEY, value: file });
}

export async function deleteWallpaper() {
  await db.settings.delete(WALLPAPER_KEY);
}
