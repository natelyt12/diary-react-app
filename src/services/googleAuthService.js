const DRIVE_SCOPE =
  "https://www.googleapis.com/auth/drive.appdata https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email";

export function reqGoogleAccessToken() {
  return new Promise((resolve, reject) => {
    if (!window.google?.accounts?.oauth2) {
      reject(new Error("Google Identity Services chưa sẵn sàng."));
      return;
    }
    const clientID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientID) {
      reject(new Error("client id not available"));
      return;
    }
    const tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: clientID,
      scope: DRIVE_SCOPE,
      callback: (response) => {
        // Nếu có response.error -> reject(...)
        // Ngược lại -> resolve(response.access_token)
        if (response.error) {
          reject(new Error("Không biết lỗi là gì"));
          return;
        } else {
          resolve(response.access_token);
        }
      },
      error_callback: (error) => {
        // Xử lý khi user tắt popup hoặc trình duyệt chặn popup -> reject(...)
        reject(
          new Error(
            error?.message || error?.type || "Không thể đăng nhập Google",
          ),
        );
      },
    });
    tokenClient.requestAccessToken();
  });
}
