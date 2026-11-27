import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { X } from "@phosphor-icons/react";
import Button from "./Button";

const PAPER_LAYERS = [
  { className: "bg-neutral-400 dark:bg-black -rotate-[3.5deg]", delay: 0 },
  { className: "bg-neutral-300 dark:bg-zinc-950 rotate-[2.8deg]", delay: 0.05 },
  { className: "bg-neutral-200 dark:bg-[#111114] -rotate-[1.8deg]", delay: 0.1 },
  { className: "bg-neutral-100 dark:bg-[#151518] rotate-[1deg]", delay: 0.15 },
];

/**
 * Popup toàn chiều cao màn hình dành riêng cho việc đọc trọn bộ nhật ký.
 * Trượt từ cạnh dưới lên theo đường cong Expo Out khi mở, mờ dần (fadeout) khi đóng.
 *
 * @param {object} props
 * @param {boolean} props.isOpen - Trạng thái đóng/mở.
 * @param {() => void} props.onClose - Hàm gọi khi bấm đóng, bấm nền tối hoặc nhấn Esc.
 * @param {string | import("react").ReactNode} [props.title] - Tiêu đề ở đầu khung.
 * @param {string} [props.maxWidth='max-w-2xl'] - Độ rộng tối đa của khung.
 * @param {import("react").ReactNode} [props.footer] - Khu vực nút bấm cố định ở đáy khung.
 * @param {import("react").ReactNode} props.children - Nội dung chính (tự cuộn khi dài).
 */
const DiarySheet = ({
  isOpen,
  onClose,
  title,
  maxWidth = "max-w-4xl",
  footer,
  children,
}) => {
  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="diary-sheet-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.4 } }}
            exit={{ opacity: 0, transition: { duration: 0.5 } }}
            className="fixed inset-0 z-50 bg-black/40 touch-none overscroll-contain"
            onClick={onClose}
          />

          <motion.div
            key="diary-sheet-container"
            exit={{ opacity: 0, transition: { duration: 0.3, ease: "easeOut" } }}
            className="fixed inset-0 z-50 flex justify-center pointer-events-none"
          >
            <div className="relative w-full max-w-5xl h-dvh flex justify-center overflow-hidden">
              {PAPER_LAYERS.map((layer, index) => (
                <motion.div
                  key={index}
                  initial={{ y: "100%" }}
                  animate={{
                    y: 0,
                    transition: {
                      duration: 0.8,
                      delay: layer.delay,
                      ease: [0.16, 1, 0.3, 1],
                    },
                  }}
                  className={`absolute inset-y-0 w-full ${maxWidth} shadow-card ${layer.className}`}
                  aria-hidden="true"
                />
              ))}

              <motion.div
                initial={{ y: "100%" }}
                animate={{
                  y: 0,
                  transition: {
                    duration: 0.8,
                    delay: 0.2,
                    ease: [0.16, 1, 0.3, 1],
                  },
                }}
                className={`relative pointer-events-auto w-full ${maxWidth} h-dvh bg-white dark:bg-zinc-900 shadow-card flex flex-col`}
              >
                <div className="flex items-center justify-between py-3 pr-3 pl-6 border-b border-neutral-200 dark:border-zinc-800 shrink-0">
                  <h3 className="text-base font-semibold text-neutral-900 dark:text-white">
                    {title}
                  </h3>
                  <Button
                    variant="ghost"
                    icon={<X size={18} />}
                    onClick={onClose}
                    aria-label="Đóng"
                  />
                </div>

                <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-5 text-neutral-900 dark:text-white">
                  {children}
                </div>

                {footer && (
                  <div className="px-6 py-4 border-t border-neutral-100 dark:border-zinc-800 flex justify-end gap-2 shrink-0">
                    {footer}
                  </div>
                )}
              </motion.div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default DiarySheet;
