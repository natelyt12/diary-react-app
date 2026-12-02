import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { X } from "@phosphor-icons/react";
import Button from "./Button";

// Hộp thoại nổi (modal) ở giữa màn hình
const Popup = ({
  isOpen, // boolean: trạng thái đóng/mở
  onClose, // () => void: gọi khi bấm nút đóng hoặc nền tối
  title, // string | ReactNode: tiêu đề đầu popup
  maxWidth = "max-w-md", // string: class Tailwind giới hạn độ rộng popup
  footer, // ReactNode: khu vực nút bấm ở đáy popup
  children, // ReactNode: nội dung bên trong popup
}) => {
  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{
            opacity: 1,
            transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] },
          }}
          exit={{
            opacity: 0,
            transition: { duration: 0.18, ease: [0.32, 0, 0.67, 0] },
          }}
          className="fixed inset-0 z-60 flex items-center justify-center bg-black/40 p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
              transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] },
            }}
            exit={{
              opacity: 0,
              scale: 0.96,
              y: 8,
              transition: { duration: 0.18, ease: [0.32, 0, 0.67, 0] },
            }}
            className={`w-full ${maxWidth} bg-white dark:bg-zinc-900 rounded-2xl shadow-card`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between py-2 pr-2 pl-5 border-b border-neutral-300 dark:border-zinc-700">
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

            <div className="px-5 py-3 text-neutral-700 dark:text-zinc-300">
              {children}
            </div>

            {footer && (
              <div className="p-2 dark:border-zinc-800 flex justify-end gap-2">
                {footer}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};

export default Popup;
