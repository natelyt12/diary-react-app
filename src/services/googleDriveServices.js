const BACKUP_FILE_NAME = "diaries.json";
const BACKUP_FIELDS = "id, name, modifiedTime, appProperties";
const DRIVE_FILES_URL = "https://www.googleapis.com/drive/v3/files";
const DRIVE_UPLOAD_URL = "https://www.googleapis.com/upload/drive/v3/files";

export async function findBackupFile(token) {
  const query = new URLSearchParams({
    spaces: "appDataFolder",
    q: `name = '${BACKUP_FILE_NAME}' and trashed = false`,
    fields: `files(${BACKUP_FIELDS})`,
  });
  const response = await fetch(`${DRIVE_FILES_URL}?${query}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error("Không tìm được file trên Drive");
  const data = await response.json();
  return data.files?.[0] || null;
}

export async function uploadBackup(token, diaries) {
  const existing = await findBackupFile(token);
  const metadata = {
    name: BACKUP_FILE_NAME,
    appProperties: { diaryCount: String(diaries.length) },
    ...(existing ? {} : { parents: ["appDataFolder"] }),
  };

  const form = new FormData();
  form.append(
    "metadata",
    new Blob([JSON.stringify(metadata)], { type: "application/json" }),
  );
  form.append(
    "file",
    new Blob([JSON.stringify(diaries)], { type: "application/json" }),
  );

  const url = existing
    ? `${DRIVE_UPLOAD_URL}/${existing.id}?uploadType=multipart&fields=${encodeURIComponent(BACKUP_FIELDS)}`
    : `${DRIVE_UPLOAD_URL}?uploadType=multipart&fields=${encodeURIComponent(BACKUP_FIELDS)}`;

  const res = await fetch(url, {
    method: existing ? "PATCH" : "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });

  if (!res.ok) throw new Error("Xem lại cục wifi nhà bạn");
  return res.json();
}

export async function downloadBackup(token, fileId) {
  const res = await fetch(`${DRIVE_FILES_URL}/${fileId}?alt=media`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("Xem lại cục wifi nhà bạn");
  return res.json();
}
