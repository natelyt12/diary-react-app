import { useEffect, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Toolbar from "./Toolbar";
import { Placeholder } from "@tiptap/extension-placeholder";

const BODY_PLACEHOLDERS = [
  "Viết nhật ký tại đây...",
  "Hôm nay có điều gì khiến bạn mỉm cười?",
  "Điều gì đang chiếm nhiều suy nghĩ của bạn nhất lúc này?",
  "Một điều nhỏ bé bạn thấy biết ơn hôm nay là gì?",
  "Nếu tóm gọn ngày hôm nay trong vài dòng, bạn sẽ kể gì?",
  "Có chuyện gì hôm nay làm bạn bận tâm hoặc muốn buông bỏ không?",
  "Hôm nay bạn đã đối xử tốt với bản thân chưa?",
  "Khoảnh khắc nào trong ngày khiến bạn thấy bình yên nhất?",
];

const DiaryEditor = ({ onchange, initialContent = null }) => {
  const [bodyPlaceholder] = useState(
    () =>
      BODY_PLACEHOLDERS[Math.floor(Math.random() * BODY_PLACEHOLDERS.length)],
  );

  const editor = useEditor({
    extensions: [
      StarterKit,
      Image,
      Placeholder.configure({
        placeholder: ({ node }) =>
          node.type.name === "heading"
            ? "Tiêu đề nhật ký..."
            : bodyPlaceholder,
      }),
    ],
    content: initialContent || "",
    editorProps: {
      attributes: {
        class: "tiptap focus:outline-none min-h-[380px]",
      },
    },
    onUpdate: ({ editor }) => {
      onchange?.(editor.getJSON());
    },
  });

  useEffect(() => {
    if (!editor || !initialContent) return;
    editor.commands.setContent(initialContent);
  }, [editor, initialContent]);

  if (!editor) return null;

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <Toolbar editor={editor} />
      <EditorContent
        className="flex-1 min-h-0 overflow-y-auto px-2 font-serif text-neutral-900 dark:text-zinc-100"
        editor={editor}
      />
    </div>
  );
};

export default DiaryEditor;
