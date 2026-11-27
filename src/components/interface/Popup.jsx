import { AnimatePresence, motion } from "motion/react";
import { X } from "@phosphor-icons/react";
import Button from "./Button";

/**
 * Component hiển thị hộp thoại nổi (modal/popup) ở giữa màn hình.
 *
 * @param {object} props
 * @param {boolean} props.isOpen - Trạng thái đóng/mở của popup.
 * @param {() => void} props.onClose - Hàm được gọi khi bấm nút đóng hoặc bấm ra ngoài nền tối.
 * @param {string | import("react").ReactNode} [props.title] - Tiêu đề hiển thị ở đầu popup.
 * @param {string} [props.maxWidth='max-w-md'] - Class độ rộng tối đa của popup.
 * @param {import("react").ReactNode} props.children - Nội dung bên trong popup.
 */
const Popup = ({ isOpen, onClose, title, maxWidth = "max-w-md", children }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } }}
          exit={{ opacity: 0, transition: { duration: 0.18, ease: [0.32, 0, 0.67, 0] } }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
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
            <div className="flex items-center justify-between mb-4 py-2 pr-2 pl-5 border-b border-neutral-300 dark:border-zinc-700">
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

            <div className="px-5 pb-5 text-neutral-700 dark:text-zinc-300">
              {children}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Popup;
