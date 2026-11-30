export const Button = ({
  variant = "primary",    // "primary" | "secondary" | "danger" | "ghost"
  icon = null,            // ReactNode: icon (Phosphor hoặc SVG)
  iconPosition = "left",  // "left" | "right": vị trí icon khi có cả icon và chữ
  children,               // ReactNode: nhãn / nội dung nút
  className = "",         // string: class Tailwind bổ sung
  disabled = false,       // boolean: vô hiệu hóa nút
  ...props                // các thuộc tính <button> khác (onClick, type, aria-label...)
}) => {
  // kiểu nút: Primary, Secondary, Danger, Ghost (không có background trong nút)
  const variantStyles = {
    primary:
      "bg-neutral-800 dark:bg-zinc-100 text-neutral-50 dark:text-zinc-900 hover:bg-neutral-600 dark:hover:bg-zinc-300 disabled:hover:bg-neutral-800 dark:disabled:hover:bg-zinc-100",
    secondary:
      "bg-neutral-100 dark:bg-zinc-800 text-neutral-950 dark:text-white hover:bg-neutral-200 dark:hover:bg-zinc-700 disabled:hover:bg-neutral-100 dark:disabled:hover:bg-zinc-800",
    danger:
      "bg-red-50 dark:bg-red-950/50 text-red-500 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-950 disabled:hover:bg-red-50 dark:disabled:hover:bg-red-950/50",
    ghost:
      "bg-transparent text-neutral-700 dark:text-zinc-300 hover:bg-neutral-100 dark:hover:bg-zinc-800 hover:text-neutral-950 dark:hover:text-white disabled:hover:bg-transparent",
  };

  // Check if it's icon-only (icon provided, no children/label)
  const isIconOnly = Boolean(icon && !children);

  // aspect-square on icon-only ensures a 1:1 perfect square ratio (h-9 w-9).
  const shapeStyle = isIconOnly ? "h-9 w-9 p-0 aspect-square" : "h-9 px-4 py-2";

  return (
    <button
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-normal text-sm transition-colors hover:duration-0 duration-200 cursor-pointer disabled:opacity-50 select-none shrink-0 ${variantStyles[variant] || variantStyles.primary} ${shapeStyle} ${className}`}
      {...props}
    >
      {icon && iconPosition === "left" && (
        <span className="flex items-center justify-center shrink-0">
          {icon}
        </span>
      )}
      {children && <span>{children}</span>}
      {icon && iconPosition === "right" && (
        <span className="flex items-center justify-center shrink-0">
          {icon}
        </span>
      )}
    </button>
  );
};

export default Button;
