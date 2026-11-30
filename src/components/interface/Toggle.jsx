// Công tắc gạt dùng checkbox ẩn để giữ accessibility
const Toggle = ({
  id,               // string: id liên kết với <label>
  checked,          // boolean: trạng thái bật/tắt
  onChange,         // (e) => void: hàm xử lý khi đổi trạng thái
  disabled = false, // boolean: vô hiệu hóa công tắc
  ...props          // các thuộc tính <input type="checkbox"> khác
}) => {
  return (
    <label
      htmlFor={id}
      className={`relative inline-flex items-center shrink-0 ${
        disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
      }`}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        className="sr-only peer"
        {...props}
      />
      <span className="w-11 h-6 rounded-full bg-neutral-200 dark:bg-zinc-700 peer-checked:bg-neutral-900 dark:peer-checked:bg-zinc-100 transition-colors duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-neutral-400 dark:peer-focus-visible:ring-zinc-500" />
      <span className="absolute left-0.5 top-0.5 w-5 h-5 rounded-full bg-white dark:bg-zinc-900 shadow-sm transition-transform duration-200 peer-checked:translate-x-5" />
    </label>
  );
};

export default Toggle;
