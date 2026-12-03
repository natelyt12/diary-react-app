# Danh sách tính năng cần làm (TODO)

## 1. Dữ liệu & Lưu trữ (IndexedDB + DexieJS)

- [x] Thiết kế schema bảng nhật ký trong DexieJS (`id, mood, content, plainText, createdAt, updatedAt`)
- [x] Viết các hàm CRUD: thêm, lấy danh sách, lọc theo khoảng ngày, sửa, xóa nhật ký (`diaryService.js`)
- [ ] **IN PROGRESS** Đọc/lưu cài đặt cá nhân hóa (đã có `SettingContext` lưu `theme`, `showSecond`, `googleAuth` qua `localStorage` và `db.settings` lưu `bg_wallpaper`; còn thiếu tên người dùng cục bộ, font chữ...)

## 2. Trang Viết / Sửa nhật ký (`/write`)

- [x] Hoàn thiện Tiptap Editor (`StarterKit`, `Image`, `Toolbar`, `Placeholder`, CSS `.tiptap`)
- [x] Thanh chọn cảm xúc (`MOOD_LEVELS` dùng chung + list button có hiệu ứng morph & hover theo màu)
- [x] Lấy output JSON từ Tiptap khi bấm **"Đăng nhật ký"** và lưu vào DB
- [x] Validate: yêu cầu có nội dung (chữ hoặc ảnh) trước khi lưu, hiển thị `Popup` cảnh báo
- [x] Hỗ trợ chế độ sửa nhật ký (`/write?id=...`, nạp lại nội dung & cảm xúc cũ vào Tiptap và cập nhật DB)

## 3. Dashboard & Timeline (`/`)

- [x] Khung layout Dashboard + Timeline + điều hướng sang `/write`, `/summary`, `/settings`
- [x] Hiển thị danh sách nhật ký từ DB theo dòng thời gian (nhóm theo tháng có sticky header, ngày giờ, nhãn + màu cảm xúc, phân trang `"Xem thêm"`)
- [x] Render nội dung nhật ký (`DiaryViewer` read-only Tiptap) kèm ảnh đính kèm và `DiarySheet` xem toàn bộ
- [x] Nút Sửa và Xóa trên từng thẻ nhật ký (kèm `Popup` xác nhận khi xóa)
- [x] Thanh tìm kiếm nhật ký theo nội dung (`SearchModal` kiểu Spotlight `Ctrl + K`, lọc theo từ khóa, năm, tháng, cảm xúc)

## 4. Sidebar

- [x] Thẻ chào người dùng (avatar placeholder, `"Chào buổi sáng/chiều/tối, User"`)
- [x] Thanh tiến độ Năm (hiển thị `%` năm hiện tại đã trôi qua)
- [x] Thanh tiến độ 3 Tháng trong quý hiện tại
- [x] Thanh tiến độ Ngày (Sáng `0h-12h`, Chiều `12h-18h`, Tối `18h-24h` + đồng hồ thời gian thực)
- [x] Biểu đồ cảm xúc kiểu GitHub (3 tháng trong quý, hover hiện nhãn cảm xúc, bấm vào xem nhật ký ngày đó)
- [ ] Câu quote truyền cảm hứng ngẫu nhiên (hiện đang hiển thị 1 câu tĩnh)

## 5. Trang Tóm tắt AI (`/summary`)

- [x] Giao diện trang `/summary` theo ngôn ngữ thiết kế của ứng dụng
- [x] Lọc nhật ký trong DB theo khoảng thời gian (`Từ ngày` - `Đến ngày`)
- [x] Ghép các nhật ký + cảm xúc thành chuỗi văn bản chuẩn để người dùng copy sang ChatGPT/Gemini
- [x] Nút **"Sao chép"** và **"Tải xuống (.txt)"** chuỗi trích xuất

## 6. Trang Cài đặt (`/settings`)

- [x] Đổi theme Sáng / Tối (`SettingContext` + `Toggle` + hỗ trợ `dark:` toàn app)
- [ ] **IN PROGRESS** Giao diện trang `/settings` (đã có Giao diện tối, Hiển thị giây, Hình nền, Sao lưu & Khôi phục Google Drive; cần bổ sung các mục cài đặt khác)
- [ ] Đổi tên người dùng & avatar hiển thị ở Sidebar (hiện lấy từ tài khoản Google khi đăng nhập, chưa có mục tự nhập thủ công)
- [ ] Đổi font chữ cho nội dung nhật ký
- [x] Đổi hình nền của ứng dụng (`WallpaperBackground` + lưu ảnh vào IndexedDB `db.settings`)
- [ ] Xuất dữ liệu (`Export JSON`) và Nhập dữ liệu (`Import JSON`) để sao lưu (đã có sao lưu/khôi phục qua Google Drive, chưa có tải/nhập file JSON trực tiếp)
- [ ] _(Cân nhắc)_ Đặt mật khẩu khóa ứng dụng trước khi xem/viết nhật ký

## 7. Hoàn thiện chung

- [ ] **IN PROGRESS** Responsive cho màn hình điện thoại (`Dashboard`, `Write`, `Summary`, `Settings` — đã có layout cơ bản, cần rà soát kỹ trên mobile)
