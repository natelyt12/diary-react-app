import { useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";

/**
 * Component hiển thị nội dung Tiptap JSON ở chế độ chỉ đọc (read-only).
 * @param {object} props
 * @param {object|null} props.content - Nội dung Tiptap JSON cần hiển thị.
 */
const DiaryViewer = ({ content }) => {
  const editor = useEditor({
    extensions: [StarterKit, Image],
    content: content || "",
    editable: false,
    editorProps: {
      attributes: {
        class: "tiptap focus:outline-none",
      },
    },
  });

  useEffect(() => {
    if (!editor || !content) return;
    editor.commands.setContent(content);
  }, [editor, content]);

  if (!editor) return null;

  return <EditorContent className="font-serif text-neutral-800 dark:text-zinc-100" editor={editor} />;
};

export default DiaryViewer;
