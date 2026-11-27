/**
 * Toggle switch UI sử dụng checkbox ẩn để giữ đầy đủ khả năng truy cập (accessibility).
 *
 * @param {object} props
 * @param {string} [props.id]
 * @param {boolean} props.checked
 * @param {(e: import("react").ChangeEvent<HTMLInputElement>) => void} props.onChange
 * @param {boolean} [props.disabled=false]
 */
const Toggle = ({ id, checked, onChange, disabled = false, ...props }) => {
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
